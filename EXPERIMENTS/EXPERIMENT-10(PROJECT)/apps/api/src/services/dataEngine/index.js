const path = require('path');
const { parseCSVFile } = require('./csvParser');
const { parseExcelFile } = require('./excelParser');
const { profileDataset } = require('./datasetProfiler');
const { computeNumericStats, computeCategoricalStats, computeDateStats } = require('./statistics');
const { assessDataQuality } = require('./dataQuality');
const { detectOutliers } = require('./anomalyDetector');
const { computeCorrelations } = require('./correlation');
const logger = require('../../utils/logger');

/**
 * Autonomous Data Engine Master Service
 * 
 * Ingests, parses, and profiles CSV and Excel datasets.
 */
class DataEngine {
  /**
   * Profiles a dataset file completely and deterministically
   * @param {string} filePath - Path to file on disk
   * @param {string} originalName - Original filename
   */
  async profileFile(filePath, originalName) {
    const ext = path.extname(originalName || filePath).toLowerCase();
    logger.info(`DataEngine profiling: ${originalName} (${ext})`);

    let parsed;
    if (ext === '.csv') {
      parsed = parseCSVFile(filePath);
    } else if (ext === '.xlsx' || ext === '.xls') {
      parsed = parseExcelFile(filePath);
    } else {
      throw new Error(`Unsupported dataset format "${ext}". Please upload a .csv, .xlsx, or .xls file.`);
    }

    const { columns, rows, worksheetName, parsingErrors } = parsed;

    if (columns.length === 0) {
      throw new Error('Dataset contains no valid column headers.');
    }

    // 1. Profile structural metadata and column types
    const profilerResult = profileDataset(columns, rows);
    const { rowCount, columnCount, columnProfiles, numericColumns, categoricalColumns, dateColumns } = profilerResult;

    // 2. Compute numeric statistics
    const numericStatistics = {};
    numericColumns.forEach(col => {
      numericStatistics[col] = computeNumericStats(col, rows);
    });

    // 3. Compute categorical summaries
    const categoricalSummary = {};
    categoricalColumns.forEach(col => {
      categoricalSummary[col] = computeCategoricalStats(col, rows);
    });

    // 4. Compute date column summaries
    const dateSummary = {};
    dateColumns.forEach(col => {
      dateSummary[col] = computeDateStats(col, rows);
    });

    // 5. Assess data quality & duplicates
    const dataQuality = assessDataQuality(columns, rows, columnProfiles);

    // 6. Detect statistical outliers (IQR)
    const outliers = detectOutliers(numericColumns, rows);

    // 7. Calculate correlations
    const correlations = computeCorrelations(numericColumns, rows);

    // 8. Build high-level overview
    const overview = {
      filename: originalName,
      extension: ext.replace('.', '').toUpperCase(),
      worksheet: worksheetName || null,
      rowCount,
      columnCount,
      numericCount: numericColumns.length,
      categoricalCount: categoricalColumns.length,
      dateCount: dateColumns.length,
      totalCells: dataQuality.totalCells,
      missingCells: dataQuality.missingCells,
      missingPercentage: dataQuality.missingPercentage,
      duplicateRows: dataQuality.duplicateRowCount,
      duplicatePercentage: dataQuality.duplicatePercentage,
      completenessPercentage: dataQuality.completenessPercentage,
      parsingErrors: parsingErrors || []
    };

    return {
      overview,
      columns: columnProfiles,
      statistics: numericStatistics,
      categoricalSummary,
      dateSummary,
      missingValues: {
        totalMissing: dataQuality.missingCells,
        missingPercentage: dataQuality.missingPercentage,
        highMissingColumns: dataQuality.highMissingColumns
      },
      duplicates: {
        duplicateRowCount: dataQuality.duplicateRowCount,
        duplicatePercentage: dataQuality.duplicatePercentage
      },
      outliers,
      correlations,
      dataQuality
    };
  }
}

module.exports = new DataEngine();
