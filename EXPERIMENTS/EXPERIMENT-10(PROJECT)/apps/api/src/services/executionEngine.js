const toolRegistry = require('./toolRegistry');
const resultSummarizer = require('./resultSummarizer');
const logger = require('../utils/logger');

/**
 * Autonomous Execution Engine
 * 
 * Executes sequential tool steps planned by the Task Planner,
 * capturing real execution metrics, logs, and outputs.
 */
class ExecutionEngine {
  /**
   * Executes a task against its plan
   * @param {object} task - Full task object
   * @param {object} context - Execution context (e.g. dataset hints)
   */
  async execute(task, context = {}) {
    if (!task || !task.plan || !Array.isArray(task.plan.steps)) {
      throw new Error('Invalid task or missing execution plan.');
    }

    task.status = 'running';
    task.updatedAt = new Date().toISOString();
    task.logs = task.logs || [];
    task.results = task.results || {};

    const addLog = (message, level = 'info') => {
      const logEntry = {
        timestamp: new Date().toISOString(),
        message,
        level
      };
      task.logs.push(logEntry);
      logger.info(`[Task ${task.id}] ${message}`);
    };

    addLog(`Execution started for goal: "${task.plan.goal || task.userRequest}"`);

    const executionContext = {
      ...context,
      userRequest: task.userRequest,
      previousResults: {}
    };

    for (let i = 0; i < task.plan.steps.length; i++) {
      const step = task.plan.steps[i];
      task.currentStep = step.id;
      step.status = 'running';
      task.updatedAt = new Date().toISOString();

      addLog(`Step ${step.id} (${step.title}): Starting tool "${step.tool}"`);

      const tool = toolRegistry.getTool(step.tool);

      if (!tool) {
        const errorMsg = `Tool not found in registry: "${step.tool}"`;
        step.status = 'failed';
        step.error = errorMsg;
        task.status = 'failed';
        task.error = errorMsg;
        task.updatedAt = new Date().toISOString();
        addLog(`Step ${step.id} failed: ${errorMsg}`, 'error');
        return task;
      }

      try {
        // Execute tool safely
        const toolResult = await tool.execute(executionContext);
        
        step.status = 'completed';
        step.completedAt = new Date().toISOString();
        
        task.results[step.tool] = toolResult;
        executionContext.previousResults[step.tool] = toolResult;

        addLog(`Step ${step.id} (${step.title}): Completed successfully`);
      } catch (err) {
        const errorMsg = err.message || `Error executing tool: ${step.tool}`;
        step.status = 'failed';
        step.error = errorMsg;
        task.status = 'failed';
        task.error = errorMsg;
        task.updatedAt = new Date().toISOString();
        addLog(`Step ${step.id} (${step.title}) failed: ${errorMsg}`, 'error');
        return task;
      }
    }

    // All steps succeeded
    task.status = 'completed';
    task.currentStep = null;
    task.updatedAt = new Date().toISOString();

    // Generate comprehensive final summary
    task.finalResponse = resultSummarizer.summarize(task.userRequest, task.results);

    addLog('Task execution completed successfully. Final synthesis compiled.');
    return task;
  }
}

module.exports = new ExecutionEngine();
