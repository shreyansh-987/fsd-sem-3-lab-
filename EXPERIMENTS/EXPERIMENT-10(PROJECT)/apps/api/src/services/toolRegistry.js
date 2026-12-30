const fs = require('fs');
const fileService = require('./file.service');
const logger = require('../utils/logger');

// Helper to find target dataset for task
function resolveDataset(context = {}) {
  const allFiles = fileService.getAllFiles();
  if (!allFiles || allFiles.length === 0) return null;

  // 1. If explicit datasetId or fileName passed in context
  if (context.datasetId) {
    const matched = allFiles.find(f => f.id === context.datasetId);
    if (matched) return matched;
  }
  if (context.fileName || context.userRequest) {
    const req = (context.fileName || context.userRequest || '').toLowerCase();
    const matched = allFiles.find(f => req.includes((f.originalName || f.name).toLowerCase()));
    if (matched) return matched;
  }

  // 2. Default to most recently uploaded file
  return allFiles[0];
}

/**
 * Tool 1: dataset_inspector (Backed by Data Engine)
 */
const datasetInspectorTool = {
  name: 'dataset_inspector',
  description: 'Inspects dataset structure, column definitions, and data types',
  async execute(context = {}) {
    const file = resolveDataset(context);
    if (!file) {
      return {
        available: false,
        message: 'No dataset is currently available. Please upload a CSV or Excel file.'
      };
    }

    try {
      const profile = await fileService.getDatasetProfile(file.id);
      return {
        available: true,
        fileId: file.id,
        filename: file.originalName || file.name,
        extension: file.extension,
        sizeFormatted: `${(file.size / 1024).toFixed(1)} KB`,
        rowCount: profile.overview.rowCount,
        columnCount: profile.overview.columnCount,
        columns: profile.columns.map(c => ({ name: c.name, type: c.type, nullCount: c.nullCount, uniqueCount: c.uniqueCount })),
        dataQuality: profile.dataQuality.summary,
        uploadedAt: file.uploadedAt
      };
    } catch (err) {
      logger.warn(`Dataset inspector error for ${file.id}: ${err.message}`);
      return {
        available: false,
        message: `Error inspecting dataset: ${err.message}`
      };
    }
  }
};

/**
 * Tool 2: data_analyzer (Backed by Data Engine)
 */
const dataAnalyzerTool = {
  name: 'data_analyzer',
  description: 'Calculates mathematical statistics (min, max, mean, median, std dev) for dataset attributes',
  async execute(context = {}) {
    const file = resolveDataset(context);
    if (!file) {
      return {
        available: false,
        message: 'No dataset is currently available.'
      };
    }

    try {
      const profile = await fileService.getDatasetProfile(file.id);
      return {
        available: true,
        filename: file.originalName || file.name,
        rowCount: profile.overview.rowCount,
        columnCount: profile.overview.columnCount,
        numericColumns: profile.overview.numericCount,
        categoricalColumns: profile.overview.categoricalCount,
        statistics: profile.statistics,
        categoricalSummary: profile.categoricalSummary,
        dateSummary: profile.dateSummary,
        correlations: profile.correlations.slice(0, 5)
      };
    } catch (err) {
      return {
        available: false,
        message: `Analysis error: ${err.message}`
      };
    }
  }
};

/**
 * Tool 3: anomaly_detector (Backed by Data Engine IQR)
 */
const anomalyDetectorTool = {
  name: 'anomaly_detector',
  description: 'Detects potential statistical outliers in numeric columns using IQR bounds',
  async execute(context = {}) {
    const file = resolveDataset(context);
    if (!file) {
      return {
        available: false,
        message: 'No dataset is currently available.'
      };
    }

    try {
      const profile = await fileService.getDatasetProfile(file.id);
      const outliers = profile.outliers || [];
      const totalOutliers = outliers.reduce((acc, o) => acc + o.outlierCount, 0);

      return {
        available: true,
        filename: file.originalName || file.name,
        methodUsed: 'Interquartile Range (IQR 1.5x)',
        totalAnomaliesDetected: totalOutliers,
        flaggedColumnsCount: outliers.length,
        anomalies: outliers.map(o => ({
          column: o.column,
          anomalyCount: o.outlierCount,
          percentage: o.outlierPercentage,
          bounds: {
            lowerBound: o.lowerBound,
            upperBound: o.upperBound,
            q1: o.q1,
            q3: o.q3
          },
          examples: o.sampleOutliers
        })),
        note: 'Outliers are statistical observations outside the IQR threshold and are not necessarily data errors.'
      };
    } catch (err) {
      return {
        available: false,
        message: `Anomaly detection error: ${err.message}`
      };
    }
  }
};

/**
 * Tool 4: insight_generator (Backed by Data Engine profile & Insight Engine)
 */
const insightEngine = require('./insightEngine');

const insightGeneratorTool = {
  name: 'insight_generator',
  description: 'Synthesizes mathematical findings into categorized, factual insights',
  async execute(context = {}) {
    const file = resolveDataset(context);
    const priorResults = context.previousResults || {};
    const inspection = priorResults.dataset_inspector;

    if (!file || !inspection || !inspection.available) {
      return {
        available: false,
        insights: [
          'No dataset was available during task execution. Ingest a CSV or XLSX file to generate data-backed insights.'
        ]
      };
    }

    try {
      const profile = await fileService.getDatasetProfile(file.id);
      const generatedInsights = insightEngine.generateInsights(profile);

      const insightsList = generatedInsights.map(i => `[${i.category}] ${i.title}: ${i.description}`);

      return {
        available: true,
        insightsCount: generatedInsights.length,
        insights: insightsList,
        structuredInsights: generatedInsights,
        actionableRecommendations: [
          'Open the Visual Analytics hub to interact with time-series trends and distributions.',
          'Review flagged potential outliers in the Outlier Matrix to verify operational validity.',
          'Explore multi-attribute relationships in the Pearson Correlation Matrix.'
        ]
      };
    } catch (err) {
      return {
        available: false,
        message: `Insight synthesis error: ${err.message}`
      };
    }
  }
};

const reportService = require('./reportService');

const reportGeneratorTool = {
  name: 'report_generator',
  description: 'Generates a complete structured report model and exports ready-to-download PDF/JSON reports',
  async execute(context = {}) {
    const file = resolveDataset(context);
    if (!file) {
      return {
        available: false,
        message: 'No dataset is currently available for report generation.'
      };
    }

    try {
      const reportModel = await reportService.buildReportModel(file.id, {
        title: `ASTRAM Analysis Report - ${file.originalName || file.name}`,
        subtitle: 'Comprehensive Automated Analytics & Statistical Report',
        author: 'ASTRAM AI Agent'
      });

      return {
        available: true,
        reportId: reportModel.id,
        title: reportModel.title,
        datasetName: reportModel.datasetOverview.filename,
        message: 'Your ASTRAM report has been generated.',
        viewReportUrl: `/reports?id=${reportModel.id}`,
        downloadPdfUrl: `/api/reports/${reportModel.id}/download?format=pdf`,
        downloadJsonUrl: `/api/reports/${reportModel.id}/download?format=json`,
        sectionsCount: Object.keys(reportModel.sectionsConfig).length
      };
    } catch (err) {
      return {
        available: false,
        message: `Report generation error: ${err.message}`
      };
    }
  }
};

/**
 * Tool Registry Service
 */
class ToolRegistry {
  constructor() {
    this.tools = new Map();

    // Register built-in data engine tools
    this.registerTool(datasetInspectorTool);
    this.registerTool(dataAnalyzerTool);
    this.registerTool(anomalyDetectorTool);
    this.registerTool(insightGeneratorTool);
    this.registerTool(reportGeneratorTool);
  }

  registerTool(tool) {
    if (!tool || !tool.name || typeof tool.execute !== 'function') {
      throw new Error('Tool must have a valid name and execute() method.');
    }
    this.tools.set(tool.name, tool);
    logger.info(`Tool registered: ${tool.name}`);
  }

  getTool(name) {
    return this.tools.get(name) || null;
  }

  getAvailableTools() {
    return Array.from(this.tools.values()).map(t => ({
      name: t.name,
      description: t.description
    }));
  }
}

module.exports = new ToolRegistry();
