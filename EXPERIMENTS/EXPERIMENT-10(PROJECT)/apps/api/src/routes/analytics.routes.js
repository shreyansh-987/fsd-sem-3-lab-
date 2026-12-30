const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analytics.controller');

// Global analytics
router.get('/analytics', analyticsController.getAnalytics);
router.get('/analytics/stats', analyticsController.getStats);
router.get('/analytics/activities', analyticsController.getActivities);

// Dataset specific visual analytics & charts
router.get('/analytics/:fileId', analyticsController.getDatasetAnalytics);
router.get('/analytics/:fileId/chart', analyticsController.getChartData);
router.get('/analytics/:fileId/insights', analyticsController.getDatasetInsights);

module.exports = router;
