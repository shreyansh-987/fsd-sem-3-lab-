const path = require('path');
const fs = require('fs');
const dataEngine = require('./dataEngine');
const logger = require('../utils/logger');

// In-memory dataset index for Module 3 (ready for DB layer in future)
let filesIndex = [];
const profilesCache = new Map();

class FileService {
  /**
   * Get all registered files
   */
  getAllFiles() {
    return filesIndex;
  }

  /**
   * Register a new uploaded file with required metadata structure
   */
  registerFile(fileObj) {
    const ext = path.extname(fileObj.originalname).toLowerCase();
    const newFile = {
      id: `file_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      originalName: fileObj.originalname,
      name: fileObj.originalname, // alias for UI compatibility
      storedName: fileObj.filename,
      extension: ext.replace('.', '').toUpperCase(),
      mimeType: fileObj.mimetype,
      size: fileObj.size,
      uploadedAt: new Date().toISOString(),
      status: 'ready', // 'ready' | 'processing' | 'error'
      path: fileObj.path,
      rowCount: null,
      columnCount: null
    };

    filesIndex.unshift(newFile);
    logger.info(`Registered dataset file: ${newFile.originalName} (${newFile.id})`);
    return newFile;
  }

  /**
   * Get file by ID
   */
  getFileById(id) {
    return filesIndex.find(f => f.id === id) || null;
  }

  /**
   * Get or compute dataset profile
   */
  async getDatasetProfile(id) {
    const file = this.getFileById(id);
    if (!file) return null;

    if (profilesCache.has(id)) {
      return {
        file,
        ...profilesCache.get(id)
      };
    }

    if (!fs.existsSync(file.path)) {
      throw new Error(`Physical dataset file not found at ${file.path}`);
    }

    const profileData = await dataEngine.profileFile(file.path, file.originalName);
    
    // Update summary counts in file record
    file.rowCount = profileData.overview.rowCount;
    file.columnCount = profileData.overview.columnCount;
    
    profilesCache.set(id, profileData);

    return {
      file,
      ...profileData
    };
  }

  /**
   * Remove file from index and disk storage
   */
  deleteFile(id) {
    const file = this.getFileById(id);
    if (!file) return false;

    try {
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
    } catch (err) {
      logger.error(`Error deleting physical file: ${file.path}`, err);
    }

    filesIndex = filesIndex.filter(f => f.id !== id);
    profilesCache.delete(id);
    logger.info(`Deleted dataset file: ${id}`);
    return true;
  }

  /**
   * Get KPI statistics
   */
  getStats() {
    return {
      filesCount: filesIndex.length
    };
  }
}

module.exports = new FileService();
