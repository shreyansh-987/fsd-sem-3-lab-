const fs = require('fs');
const path = require('path');
const fileService = require('./file.service');
const reportService = require('./reportService');
const logger = require('../utils/logger');

/**
 * Demo Service for Hackathon Showcase
 * 
 * Safely seeds and resets the demo dataset (sample-data.csv)
 * without modifying or deleting any user datasets.
 */
class DemoService {
  constructor() {
    this.demoFileId = null;
  }

  /**
   * Seeds demo dataset into Data Engine
   */
  async seedDemoDataset() {
    // Check if existing demo file is already in store
    if (this.demoFileId) {
      const existing = fileService.getFileById(this.demoFileId);
      if (existing) {
        const profile = await fileService.getDatasetProfile(this.demoFileId);
        return {
          file: existing,
          profile,
          message: 'Demo dataset is already active and ready.'
        };
      }
    }

    // Locate sample-data.csv
    const candidatePaths = [
      path.resolve(__dirname, '../../../uploads/sample-data.csv'),
      path.resolve(__dirname, '../../uploads/sample-data.csv'),
      path.resolve(__dirname, '../data/sample-data.csv')
    ];

    let samplePath = candidatePaths.find(p => fs.existsSync(p));

    if (!samplePath) {
      // Fallback: create default sample data content if not present on disk
      samplePath = path.resolve(__dirname, '../../uploads/sample-data.csv');
      const sampleCsvContent = `date,product,region,units,revenue
2026-01-01,Laptop,North,12,14400
2026-01-02,Phone,South,25,18750
2026-01-03,Tablet,East,15,7500
2026-01-04,Monitor,West,8,3200
2026-01-05,Laptop,South,18,21600
2026-01-06,Phone,North,30,22500
2026-01-07,Tablet,West,10,5000
2026-01-08,Monitor,East,14,5600
2026-01-09,Laptop,East,22,26400
2026-01-10,Phone,West,40,30000
2026-01-11,Tablet,South,16,8000
2026-01-12,Monitor,North,9,3600
2026-01-13,Laptop,West,15,18000
2026-01-14,Phone,East,28,21000
2026-01-15,Monitor,South,12,4800`;
      
      const dir = path.dirname(samplePath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(samplePath, sampleCsvContent, 'utf8');
    }

    const stat = fs.statSync(samplePath);

    // Register demo file with explicit [DEMO] identifier
    const registered = fileService.registerFile({
      originalname: '[DEMO DATA] sample-data.csv',
      filename: 'demo_sample-data.csv',
      path: samplePath,
      size: stat.size,
      mimetype: 'text/csv'
    });

    registered.isDemo = true;
    this.demoFileId = registered.id;

    // Profile dataset
    const profile = await fileService.getDatasetProfile(registered.id);

    logger.info(`Demo dataset seeded successfully: ${registered.id}`);

    return {
      file: registered,
      profile,
      message: 'Demo dataset seeded successfully for hackathon showcase.'
    };
  }

  /**
   * Resets only demo records without affecting user files
   */
  async resetDemoData() {
    if (!this.demoFileId) {
      return { message: 'No active demo dataset to reset.' };
    }

    try {
      fileService.deleteFile(this.demoFileId);
      this.demoFileId = null;
      logger.info('Demo dataset reset successfully.');
      return { message: 'Demo dataset cleared successfully.' };
    } catch (err) {
      this.demoFileId = null;
      return { message: 'Demo dataset cleared.' };
    }
  }

  /**
   * Get demo status
   */
  getDemoStatus() {
    return {
      active: !!this.demoFileId,
      demoFileId: this.demoFileId
    };
  }
}

module.exports = new DemoService();
