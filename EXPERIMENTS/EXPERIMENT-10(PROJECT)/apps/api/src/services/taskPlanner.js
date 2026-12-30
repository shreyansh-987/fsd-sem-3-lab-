const { LocalAIProvider } = require('./ai/localProvider');
const logger = require('../utils/logger');

// Provider instance
const defaultProvider = new LocalAIProvider();

/**
 * Task Planner Service
 * 
 * Takes a user's natural language request and generates a formal,
 * step-by-step tool execution plan.
 */
class TaskPlanner {
  constructor(provider = defaultProvider) {
    this.provider = provider;
  }

  /**
   * Plan a task
   * @param {string} userRequest
   * @param {object} context
   * @returns {Promise<{ goal: string, steps: Array<{ id: number, title: string, description: string, tool: string, status: string }> }>}
   */
  async plan(userRequest, context = {}) {
    if (!userRequest || typeof userRequest !== 'string' || !userRequest.trim()) {
      throw new Error('User request is required to generate a task plan.');
    }

    logger.info(`Generating execution plan for: "${userRequest}"`);
    const plan = await this.provider.planTask(userRequest.trim(), context);
    return plan;
  }
}

module.exports = new TaskPlanner();
