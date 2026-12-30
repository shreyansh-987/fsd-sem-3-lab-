const logger = require('../utils/logger');

/**
 * AIService Interface
 * 
 * Modular service interface designed for future AI LLM integrations
 * (e.g. OpenAI, Anthropic, Gemini, Local Ollama/vLLM) and agent orchestration tools.
 * 
 * IMPORTANT: No paid APIs are connected in Module 1. Clean service contracts are established.
 */
class AIService {
  constructor() {
    this.provider = process.env.AI_PROVIDER || 'mock';
    this.model = process.env.AI_MODEL || 'astram-core-v1';
    this.isConnected = false;
  }

  /**
   * Returns current status of AI services
   */
  getStatus() {
    return {
      status: 'online',
      provider: this.provider,
      model: this.model,
      connected: this.isConnected,
      readyForIntegration: true,
      supportedAgents: ['data-analyst', 'anomaly-detector', 'chart-generator', 'report-writer']
    };
  }

  /**
   * Plans and breaks down a user task into execution steps
   * @param {string} prompt - User request
   */
  async planTask(prompt) {
    logger.info(`Planning task: "${prompt}"`);
    return {
      taskId: `task_${Date.now()}`,
      prompt,
      steps: [
        { id: 1, step: 'Understand request', status: 'pending', description: 'Analyze prompt intent and identify parameters' },
        { id: 2, step: 'Inspect available files', status: 'pending', description: 'Verify datasets and schemas relevant to prompt' },
        { id: 3, step: 'Analyze data', status: 'pending', description: 'Run statistical and exploratory data computations' },
        { id: 4, step: 'Generate insights', status: 'pending', description: 'Detect anomalies, trends, and key drivers' },
        { id: 5, step: 'Prepare result', status: 'pending', description: 'Format tables, charts, and actionable takeaways' }
      ],
      aiStatus: 'service_ready_for_connection',
      message: 'AI service interface initialized. Waiting for AI provider credentials in upcoming module.'
    };
  }

  /**
   * Future agent execution hook
   */
  async executeTask(taskId, options = {}) {
    logger.info(`Executing task ID: ${taskId}`);
    return {
      taskId,
      status: 'completed',
      output: null,
      message: 'AI Provider integration scheduled for Module 2.'
    };
  }
}

module.exports = new AIService();
