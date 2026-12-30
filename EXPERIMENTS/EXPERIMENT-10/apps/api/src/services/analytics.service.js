const fileService = require('./file.service');
const logger = require('../utils/logger');

// In-memory activities and reports
let activitiesIndex = [];
let reportsIndex = [];

class AnalyticsService {
  /**
   * Get activities list
   */
  getActivities() {
    return activitiesIndex;
  }

  /**
   * Record activity
   */
  addActivity({ type, title, description, status = 'completed' }) {
    const activity = {
      id: `act_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      type,
      title,
      description,
      timestamp: new Date().toISOString(),
      status // 'completed' | 'running' | 'failed'
    };
    activitiesIndex.unshift(activity);
    if (activitiesIndex.length > 50) activitiesIndex.pop();
    return activity;
  }

  /**
   * Get dashboard KPI metrics
   */
  getDashboardStats(tasks = []) {
    const fileStats = fileService.getStats();
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const generatedInsightsCount = tasks
      .filter(t => t.results && t.results.insight_generator && t.results.insight_generator.insightsCount)
      .reduce((acc, t) => acc + (t.results.insight_generator.insightsCount || 0), 0);

    return {
      filesAnalyzed: fileStats.filesCount,
      aiTasksCompleted: completedTasks,
      insightsGenerated: generatedInsightsCount,
      reportsCreated: reportsIndex.length
    };
  }

  /**
   * Get analytics overview
   */
  getAnalytics() {
    return {
      available: false,
      message: 'No analytics available yet.',
      charts: []
    };
  }

  /**
   * Get reports
   */
  getReports() {
    return reportsIndex;
  }

  /**
   * Create report placeholder
   */
  createReport({ title, datasetId, format = 'pdf' }) {
    const report = {
      id: `rep_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      title: title || `Analysis Report - ${new Date().toLocaleDateString()}`,
      datasetId: datasetId || null,
      format,
      createdAt: new Date().toISOString(),
      status: 'draft'
    };
    reportsIndex.unshift(report);

    this.addActivity({
      type: 'report',
      title: 'Report Draft Created',
      description: report.title,
      status: 'completed'
    });

    return report;
  }
}

module.exports = new AnalyticsService();
