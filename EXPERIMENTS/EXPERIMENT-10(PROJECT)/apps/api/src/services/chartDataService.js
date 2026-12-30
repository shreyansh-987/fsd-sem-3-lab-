const fileService = require('./file.service');
const { parseCSVFile } = require('./dataEngine/csvParser');
const { parseExcelFile } = require('./dataEngine/excelParser');
const { cleanNumeric, isValidDateString } = require('./dataEngine/datasetProfiler');
const path = require('path');
const fs = require('fs');

/**
 * Chart Data Aggregation & Slicing Service
 * 
 * Serves optimized data payloads tailored for interactive Recharts components.
 */
class ChartDataService {
  /**
   * Reads dataset rows safely
   */
  getRawRows(file) {
    if (!fs.existsSync(file.path)) {
      throw new Error(`Dataset file not found on disk at ${file.path}`);
    }
    const ext = path.extname(file.originalName || file.name || file.path).toLowerCase();
    if (ext === '.csv') {
      return parseCSVFile(file.path).rows;
    } else {
      return parseExcelFile(file.path).rows;
    }
  }

  /**
   * Generates chart-specific data slice
   */
  async getChartData(fileId, query = {}) {
    const profile = await fileService.getDatasetProfile(fileId);
    if (!profile) {
      const err = new Error(`Dataset with ID "${fileId}" not found.`);
      err.statusCode = 404;
      err.code = 'DATASET_NOT_FOUND';
      throw err;
    }

    const { type = 'distribution', column, x, y, dateColumn, metric } = query;
    const file = profile.file;
    const rows = this.getRawRows(file);
    const validColumns = profile.columns.map(c => c.name);

    switch (type.toLowerCase()) {
      case 'timeseries':
      case 'trend':
      case 'line': {
        // Resolve date and metric columns
        const dateCol = dateColumn || profile.columns.find(c => c.type === 'date')?.name || validColumns[0];
        const numCol = metric || profile.columns.find(c => c.type === 'numeric')?.name || null;

        if (!validColumns.includes(dateCol)) {
          throw new Error(`Invalid date column "${dateCol}". Available columns: ${validColumns.join(', ')}`);
        }

        // Aggregate by date
        const dateMap = new Map();
        rows.forEach(r => {
          const rawDate = r[dateCol];
          if (rawDate && isValidDateString(String(rawDate))) {
            const dateKey = new Date(rawDate).toISOString().split('T')[0];
            const numVal = numCol ? cleanNumeric(r[numCol]) : 1;
            const current = dateMap.get(dateKey) || { date: dateKey, value: 0, count: 0 };
            if (!isNaN(numVal)) {
              current.value += numVal;
            }
            current.count += 1;
            dateMap.set(dateKey, current);
          }
        });

        const timeSeriesData = Array.from(dateMap.values())
          .sort((a, b) => new Date(a.date) - new Date(b.date))
          .map(d => ({
            date: d.date,
            value: parseFloat(d.value.toFixed(2)),
            count: d.count
          }));

        return {
          type: 'timeseries',
          dateColumn: dateCol,
          metric: numCol,
          data: timeSeriesData
        };
      }

      case 'category':
      case 'bar': {
        const catCol = column || profile.columns.find(c => c.type === 'categorical')?.name || validColumns[0];
        const numCol = metric || null;

        if (!validColumns.includes(catCol)) {
          throw new Error(`Invalid categorical column "${catCol}". Available columns: ${validColumns.join(', ')}`);
        }

        const catMap = new Map();
        rows.forEach(r => {
          const rawCat = String(r[catCol] || '(Empty)').trim();
          const numVal = numCol ? cleanNumeric(r[numCol]) : 1;
          const current = catMap.get(rawCat) || { category: rawCat, value: 0, count: 0 };
          if (!isNaN(numVal)) {
            current.value += numVal;
          }
          current.count += 1;
          catMap.set(rawCat, current);
        });

        let sorted = Array.from(catMap.values()).sort((a, b) => (numCol ? b.value - a.value : b.count - a.count));

        // Group into top 7 + 'Other' if > 8 items
        if (sorted.length > 8) {
          const top = sorted.slice(0, 7);
          const others = sorted.slice(7);
          const otherSum = others.reduce((acc, curr) => acc + curr.value, 0);
          const otherCount = others.reduce((acc, curr) => acc + curr.count, 0);
          top.push({ category: 'Other', value: parseFloat(otherSum.toFixed(2)), count: otherCount });
          sorted = top;
        }

        return {
          type: 'category',
          column: catCol,
          metric: numCol,
          data: sorted.map(s => ({
            category: s.category,
            value: parseFloat(s.value.toFixed(2)),
            count: s.count
          }))
        };
      }

      case 'distribution':
      case 'histogram': {
        const numCol = column || profile.columns.find(c => c.type === 'numeric')?.name;
        if (!numCol || !validColumns.includes(numCol)) {
          throw new Error(`Invalid numeric column "${numCol}". Available numeric columns: ${profile.columns.filter(c => c.type === 'numeric').map(c => c.name).join(', ')}`);
        }

        const numbers = rows.map(r => cleanNumeric(r[numCol])).filter(n => !isNaN(n));
        if (numbers.length === 0) {
          return { type: 'distribution', column: numCol, data: [] };
        }

        const min = Math.min(...numbers);
        const max = Math.max(...numbers);
        const binCount = Math.min(10, Math.max(5, Math.ceil(Math.sqrt(numbers.length))));
        const binWidth = (max - min) / binCount || 1;

        const bins = [];
        for (let b = 0; b < binCount; b++) {
          const binStart = min + b * binWidth;
          const binEnd = binStart + binWidth;
          const isLast = b === binCount - 1;
          const count = numbers.filter(n => isLast ? (n >= binStart && n <= binEnd) : (n >= binStart && n < binEnd)).length;
          
          bins.push({
            binRange: `${binStart.toFixed(1)} - ${binEnd.toFixed(1)}`,
            binStart: parseFloat(binStart.toFixed(2)),
            binEnd: parseFloat(binEnd.toFixed(2)),
            count,
            percentage: parseFloat(((count / numbers.length) * 100).toFixed(1))
          });
        }

        return {
          type: 'distribution',
          column: numCol,
          totalObservations: numbers.length,
          min,
          max,
          data: bins
        };
      }

      case 'scatter': {
        const numericCols = profile.columns.filter(c => c.type === 'numeric').map(c => c.name);
        const colX = x || numericCols[0];
        const colY = y || numericCols[1] || numericCols[0];

        if (!validColumns.includes(colX) || !validColumns.includes(colY)) {
          throw new Error(`Invalid scatter axes "${colX}" and "${colY}".`);
        }

        const points = [];
        rows.forEach((r, idx) => {
          const valX = cleanNumeric(r[colX]);
          const valY = cleanNumeric(r[colY]);
          if (!isNaN(valX) && !isNaN(valY)) {
            points.push({
              x: valX,
              y: valY,
              id: idx + 1
            });
          }
        });

        // Match correlation if exists
        const matchedCorr = profile.correlations?.find(c => 
          (c.columnA === colX && c.columnB === colY) || (c.columnA === colY && c.columnB === colX)
        );

        return {
          type: 'scatter',
          xColumn: colX,
          yColumn: colY,
          correlation: matchedCorr ? matchedCorr.correlation : null,
          strength: matchedCorr ? matchedCorr.strength : null,
          data: points.slice(0, 500) // limit for UI performance
        };
      }

      default:
        throw new Error(`Unsupported chart type "${type}". Supported types: timeseries, category, distribution, scatter.`);
    }
  }
}

module.exports = new ChartDataService();
