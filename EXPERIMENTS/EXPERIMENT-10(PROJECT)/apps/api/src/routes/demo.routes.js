const express = require('express');
const router = express.Router();
const demoController = require('../controllers/demo.controller');

/**
 * Demo Mode Routes
 * Base: /api/demo
 */

router.post('/seed', demoController.seedDemo);
router.post('/reset', demoController.resetDemo);
router.get('/status', demoController.getDemoStatus);

module.exports = router;
