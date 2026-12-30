const express = require('express');
const router = express.Router();
const fileController = require('../controllers/file.controller');
const upload = require('../middleware/upload');

// List files
router.get('/files', fileController.getFiles);

// Upload endpoints (both /files and /files/upload supported)
router.post('/files/upload', upload.single('file'), fileController.uploadFile);
router.post('/files', upload.single('file'), fileController.uploadFile);

// Profile endpoint
router.get('/files/:id/profile', fileController.getFileProfile);

// Delete endpoint
router.delete('/files/:id', fileController.deleteFile);

module.exports = router;
