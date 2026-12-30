/**
 * AI Provider Abstract Interface & Factory
 * 
 * Defines standard contracts for Task Planning and Natural Language Summary generation.
 * Supports pluggable backends: Local (default), Ollama, OpenAI, Anthropic, IBM Granite.
 */

class BaseAIProvider {
  constructor(name = 'base') {
    this.name = name;
  }

  /**
   * Plan a task based on user request
   * @param {string} userRequest
   * @param {object} context
   * @returns {Promise<{ goal: string, steps: Array<{ id: number, title: string, description: string, tool: string, status: string }> }>}
   */
  async planTask(userRequest, context = {}) {
    throw new Error('planTask() must be implemented by provider');
  }

  /**
   * Generate final response from execution results
   * @param {string} userRequest
   * @param {Array} results
   * @param {object} context
   * @returns {Promise<string>}
   */
  async generateResponse(userRequest, results, context = {}) {
    throw new Error('generateResponse() must be implemented by provider');
  }
}

module.exports = {
  BaseAIProvider
};
