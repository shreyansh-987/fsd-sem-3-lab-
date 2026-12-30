const taskPlanner = require('./taskPlanner');
const executionEngine = require('./executionEngine');
const analyticsService = require('./analytics.service');
const logger = require('../utils/logger');

// In-memory task repository for Module 2
const tasksMap = new Map();

class TaskService {
  /**
   * Create a new task and generate its plan
   * @param {string} userRequest
   * @param {object} context
   */
  async createTask(userRequest, context = {}) {
    if (!userRequest || typeof userRequest !== 'string' || !userRequest.trim()) {
      throw new Error('userRequest is required.');
    }

    const trimmedRequest = userRequest.trim();
    const taskId = `task_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;

    // Generate initial structured plan
    const plan = await taskPlanner.plan(trimmedRequest, context);

    const task = {
      id: taskId,
      userRequest: trimmedRequest,
      status: 'planning', // 'pending' | 'planning' | 'running' | 'completed' | 'failed'
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      plan,
      currentStep: null,
      results: {},
      logs: [
        {
          timestamp: new Date().toISOString(),
          message: `Task initialized: "${trimmedRequest}"`,
          level: 'info'
        },
        {
          timestamp: new Date().toISOString(),
          message: `Generated 5-stage plan with ${plan.steps.length} sequential tool operations`,
          level: 'info'
        }
      ],
      finalResponse: null,
      error: null
    };

    tasksMap.set(taskId, task);

    // Record activity in dashboard stream
    analyticsService.addActivity({
      type: 'task',
      title: 'Task Created',
      description: trimmedRequest.length > 40 ? `${trimmedRequest.substring(0, 40)}...` : trimmedRequest,
      status: 'completed'
    });

    logger.info(`Task created: ${task.id} (${task.status})`);
    return task;
  }

  /**
   * Retrieve task by ID
   * @param {string} id
   */
  getTaskById(id) {
    return tasksMap.get(id) || null;
  }

  /**
   * Retrieve all recent tasks
   */
  getAllTasks() {
    return Array.from(tasksMap.values()).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  /**
   * Execute an existing task
   * @param {string} id
   */
  async executeTask(id, context = {}) {
    const task = this.getTaskById(id);
    if (!task) {
      const err = new Error(`Task with ID "${id}" not found.`);
      err.statusCode = 404;
      err.code = 'TASK_NOT_FOUND';
      throw err;
    }

    // If task lacks a plan for any reason, generate one
    if (!task.plan || !task.plan.steps) {
      task.plan = await taskPlanner.plan(task.userRequest, context);
    }

    const executedTask = await executionEngine.execute(task, context);

    // Update activity entry if completed or failed
    analyticsService.addActivity({
      type: 'task',
      title: `Task ${executedTask.status === 'completed' ? 'Completed' : 'Failed'}`,
      description: executedTask.userRequest.length > 40 ? `${executedTask.userRequest.substring(0, 40)}...` : executedTask.userRequest,
      status: executedTask.status === 'completed' ? 'completed' : 'failed'
    });

    return executedTask;
  }
}

module.exports = new TaskService();
