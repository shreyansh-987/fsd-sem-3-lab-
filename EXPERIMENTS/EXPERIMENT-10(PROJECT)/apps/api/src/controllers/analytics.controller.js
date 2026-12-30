const analyticsService = require('../services/analytics.service');
const taskService = require('../services/task.service');
const fileService = require('../services/file.service');
const insightEngine = require('../services/insightEngine');
const chartDataService = require('../services/chartDataService');

/**
 * GET /api/analytics
 * Global overview analytics
 */
const getAnalytics = (req, res) => {
  const tasks = taskService.getAllTasks();
  const stats = analyticsService.getDashboardStats(tasks);
  const analyticsData = analyticsService.getAnalytics();
  const activities = analyticsService.getActivities();

  res.status(200).json({
    success: true,
    data: {
      stats,
      activities,
      analytics: analyticsData
    }
  });
};

/**
 * GET /api/analytics/stats
 */
const getStats = (req, res) => {
  const tasks = taskService.getAllTasks();
  const stats = analyticsService.getDashboardStats(tasks);
  res.status(200).json({
    success: true,
    data: stats
  });
};

/**
 * GET /api/analytics/activities
 */
const getActivities = (req, res) => {
  const activities = analyticsService.getActivities();
  res.status(200).json({
    success: true,
    count: activities.length,
    data: activities
  });
};

/**
 * GET /api/analytics/:fileId
 * Comprehensive dataset analytics, metrics, insights, and chart structures
 */
const getDatasetAnalytics = async (req, res, next) => {
  try {
    const { fileId } = req.params;
    const profile = await fileService.getDatasetProfile(fileId);

    if (!profile) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'DATASET_NOT_FOUND',
          message: `Dataset not found with ID: ${fileId}`
        }
      });
    }

    const insights = insightEngine.generateInsights(profile);

    // Build initial default charts
    const numCols = profile.columns.filter(c => c.type === 'numeric').map(c => c.name);
    const catCols = profile.columns.filter(c => c.type === 'categorical').map(c => c.name);
    const dateCols = profile.columns.filter(c => c.type === 'date').map(c => c.name);

    res.status(200).json({
      success: true,
      dataset: profile.file,
      overview: profile.overview,
      columns: profile.columns,
      metrics: {
        rowCount: profile.overview.rowCount,
        columnCount: profile.overview.columnCount,
        numericColumns: numCols,
        categoricalColumns: catCols,
        dateColumns: dateCols,
        completeness: profile.dataQuality.completenessPercentage,
        missingCells: profile.dataQuality.missingCells,
        duplicateRows: profile.dataQuality.duplicateRowCount,
        outlierColumnsCount: profile.outliers?.length || 0
      },
      statistics: profile.statistics,
      categoricalSummary: profile.categoricalSummary,
      dateSummary: profile.dateSummary,
      correlations: profile.correlations,
      outliers: profile.outliers,
      dataQuality: profile.dataQuality,
      insights
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/analytics/:fileId/chart
 * Slices data specifically for an interactive chart
 */
const getChartData = async (req, res, next) => {
  try {
    const { fileId } = req.params;
    const chartPayload = await chartDataService.getChartData(fileId, req.query);

    res.status(200).json({
      success: true,
      chart: chartPayload
    });
  } catch (err) {
    if (err.statusCode === 404) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'DATASET_NOT_FOUND',
          message: err.message
        }
      });
    }
    next(err);
  }
};

/**
 * GET /api/analytics/:fileId/insights
 */
const getDatasetInsights = async (req, res, next) => {
  try {
    const { fileId } = req.params;
    const profile = await fileService.getDatasetProfile(fileId);

    if (!profile) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'DATASET_NOT_FOUND',
          message: `Dataset not found with ID: ${fileId}`
        }
      });
    }

    const insights = insightEngine.generateInsights(profile);

    res.status(200).json({
      success: true,
      insights
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAnalytics,
  getStats,
  getActivities,
  getDatasetAnalytics,
  getChartData,
  getDatasetInsights
};
