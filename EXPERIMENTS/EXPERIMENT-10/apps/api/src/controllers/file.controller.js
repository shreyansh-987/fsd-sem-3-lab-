const fileService = require('../services/file.service');
const analyticsService = require('../services/analytics.service');

/**
 * GET /api/files
 */
const getFiles = (req, res) => {
  const files = fileService.getAllFiles();
  res.status(200).json({
    success: true,
    count: files.length,
    data: files
  });
};

/**
 * POST /api/files/upload or POST /api/files
 */
const uploadFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'NO_FILE_PROVIDED',
          message: 'No file was uploaded. Please select a valid CSV or Excel (.xlsx / .xls) file.'
        }
      });
    }

    const registered = fileService.registerFile(req.file);

    // Eagerly profile uploaded dataset so row & column counts are populated
    try {
      await fileService.getDatasetProfile(registered.id);
    } catch (profileErr) {
      console.warn(`Initial profile generation warning: ${profileErr.message}`);
    }

    analyticsService.addActivity({
      type: 'file',
      title: 'Dataset Ingested',
      description: `${registered.originalName} (${(registered.size / 1024).toFixed(1)} KB)`,
      status: 'completed'
    });

    res.status(201).json({
      success: true,
      message: 'File uploaded and indexed successfully.',
      data: registered,
      file: registered
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/files/:id/profile
 * Returns comprehensive profile computed by Data Engine
 */
const getFileProfile = async (req, res, next) => {
  try {
    const { id } = req.params;
    const profile = await fileService.getDatasetProfile(id);

    if (!profile) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'DATASET_NOT_FOUND',
          message: `Dataset with ID "${id}" was not found.`
        }
      });
    }

    res.status(200).json({
      success: true,
      dataset: profile
    });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/files/:id
 */
const deleteFile = (req, res) => {
  const { id } = req.params;
  const deleted = fileService.deleteFile(id);

  if (!deleted) {
    return res.status(404).json({
      success: false,
      error: {
        code: 'FILE_NOT_FOUND',
        message: `Dataset file not found with ID: ${id}`
      }
    });
  }

  res.status(200).json({
    success: true,
    message: 'File deleted successfully from storage and index.'
  });
};

module.exports = {
  getFiles,
  uploadFile,
  getFileProfile,
  deleteFile
};
