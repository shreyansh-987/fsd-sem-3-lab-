const express = require('express');
const router = express.Router();
const reportController = require('../controllers/report.controller');

/**
 * Report Management & Generation Routes
 * Base: /api/reports
 */

// Generate/create a new report model & register in history
router.post('/', reportController.createReport);

// List generated reports
router.get('/', reportController.listReports);

// Direct PDF stream generation
router.post('/pdf', reportController.generatePdf);

// Get single report information
router.get('/:id', reportController.getReport);

// Download report as PDF or JSON
router.get('/:id/download', reportController.downloadReport);

// Delete report from history
router.delete('/:id', reportController.deleteReport);

module.exports = router;
