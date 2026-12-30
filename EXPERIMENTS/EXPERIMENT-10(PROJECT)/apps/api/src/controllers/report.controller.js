const reportService = require('../services/reportService');
const dataEngine = require('../services/dataEngine');
const logger = require('../utils/logger');

/**
 * Report Controller
 */

/**
 * Create/Build Report Model and register in history
 * POST /api/reports
 */
async function createReport(req, res) {
  try {
    const { datasetId, title, subtitle, author, date, sections } = req.body;
    if (!datasetId) {
      return res.status(400).json({
        success: false,
        error: 'Missing required field: "datasetId".'
      });
    }

    const reportModel = await reportService.buildReportModel(datasetId, {
      title,
      subtitle,
      author,
      date,
      sections
    });

    logger.info(`Report generated successfully: "${reportModel.title}" (${reportModel.id})`);

    res.status(201).json({
      success: true,
      report: reportModel
    });
  } catch (error) {
    logger.error(`Error generating report: ${error.message}`, error);
    res.status(error.message.includes('not found') ? 404 : 500).json({
      success: false,
      error: error.message || 'Failed to generate report.'
    });
  }
}

/**
 * List generated reports
 * GET /api/reports
 */
async function listReports(req, res) {
  try {
    const reports = reportService.listReports();
    res.json({
      success: true,
      reports
    });
  } catch (error) {
    logger.error(`Error listing reports: ${error.message}`, error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve report history.'
    });
  }
}

/**
 * Get report details
 * GET /api/reports/:id
 */
async function getReport(req, res) {
  try {
    const { id } = req.params;
    const report = reportService.getReport(id);
    res.json({
      success: true,
      report
    });
  } catch (error) {
    logger.error(`Error retrieving report ${req.params.id}: ${error.message}`);
    res.status(404).json({
      success: false,
      error: error.message || `Report "${req.params.id}" not found.`
    });
  }
}

/**
 * Generate and stream PDF directly
 * POST /api/reports/pdf
 */
async function generatePdf(req, res) {
  try {
    const { datasetId, title, subtitle, author, date, sections } = req.body;
    if (!datasetId) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameter: "datasetId".'
      });
    }

    const reportModel = await reportService.buildReportModel(datasetId, {
      title,
      subtitle,
      author,
      date,
      sections
    });

    const pdfBuffer = await reportService.generatePdfBuffer(reportModel);
    const safeFilename = `ASTRAM_Report_${(reportModel.datasetOverview.filename || 'data').replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
    res.setHeader('Content-Length', pdfBuffer.length);
    res.send(pdfBuffer);
  } catch (error) {
    logger.error(`Error streaming PDF: ${error.message}`, error);
    res.status(error.message.includes('not found') ? 404 : 500).json({
      success: false,
      error: error.message || 'Failed to generate PDF document.'
    });
  }
}

/**
 * Download report by ID
 * GET /api/reports/:id/download
 */
async function downloadReport(req, res) {
  try {
    const { id } = req.params;
    const format = (req.query.format || 'pdf').toLowerCase();
    const reportModel = reportService.getReport(id);

    if (format === 'json') {
      const filename = `astram-report-${id}.json`;
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      return res.json(reportModel);
    }

    const pdfBuffer = await reportService.generatePdfBuffer(reportModel);
    const safeFilename = `ASTRAM_Report_${(reportModel.datasetOverview.filename || 'data').replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
    res.setHeader('Content-Length', pdfBuffer.length);
    res.send(pdfBuffer);
  } catch (error) {
    logger.error(`Error downloading report ${req.params.id}: ${error.message}`);
    res.status(404).json({
      success: false,
      error: error.message || 'Report not found.'
    });
  }
}

/**
 * Delete report from history
 * DELETE /api/reports/:id
 */
async function deleteReport(req, res) {
  try {
    const { id } = req.params;
    reportService.deleteReport(id);
    res.json({
      success: true,
      message: `Report "${id}" deleted.`
    });
  } catch (error) {
    logger.error(`Error deleting report ${req.params.id}: ${error.message}`);
    res.status(404).json({
      success: false,
      error: error.message || 'Report not found.'
    });
  }
}

module.exports = {
  createReport,
  listReports,
  getReport,
  generatePdf,
  downloadReport,
  deleteReport
};
