const demoService = require('../services/demoService');
const logger = require('../utils/logger');

/**
 * Seed demo dataset
 * POST /api/demo/seed
 */
async function seedDemo(req, res) {
  try {
    const result = await demoService.seedDemoDataset();
    res.status(200).json({
      success: true,
      ...result
    });
  } catch (err) {
    logger.error(`Error seeding demo dataset: ${err.message}`, err);
    res.status(500).json({
      success: false,
      error: 'Failed to seed demo dataset.'
    });
  }
}

/**
 * Reset demo dataset
 * POST /api/demo/reset
 */
async function resetDemo(req, res) {
  try {
    const result = await demoService.resetDemoData();
    res.status(200).json({
      success: true,
      ...result
    });
  } catch (err) {
    logger.error(`Error resetting demo data: ${err.message}`);
    res.status(500).json({
      success: false,
      error: 'Failed to reset demo data.'
    });
  }
}

/**
 * Get demo status
 * GET /api/demo/status
 */
function getDemoStatus(req, res) {
  try {
    const status = demoService.getDemoStatus();
    res.status(200).json({
      success: true,
      ...status
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve demo status.'
    });
  }
}

module.exports = {
  seedDemo,
  resetDemo,
  getDemoStatus
};
