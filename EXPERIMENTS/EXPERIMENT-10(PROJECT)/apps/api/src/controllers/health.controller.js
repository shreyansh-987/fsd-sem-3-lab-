const aiService = require('../services/ai.service');

/**
 * Health check controller
 * GET /api/health
 */
const getHealth = (req, res) => {
  const aiStatus = aiService.getStatus();
  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'ASTRAM AI Autonomous Data Platform',
    aiStatus: aiStatus.status,
    version: '1.0.0',
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString()
  });
};

module.exports = {
  getHealth
};
