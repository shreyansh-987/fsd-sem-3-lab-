const { cleanNumeric, isValidDateString } = require('./datasetProfiler');

/**
 * Descriptive Statistics Engine
 */

/**
 * Compute numeric descriptive statistics
 */
function computeNumericStats(columnName, rows) {
  const allValues = rows.map(r => r[columnName]);
  const validNumbers = [];
  let missingCount = 0;

  allValues.forEach(v => {
    if (v === undefined || v === null || String(v).trim() === '') {
      missingCount++;
    } else {
      const num = cleanNumeric(v);
      if (isNaN(num)) {
        missingCount++;
      } else {
        validNumbers.push(num);
      }
    }
  });

  const count = validNumbers.length;
  if (count === 0) {
    return {
      column: columnName,
      count: 0,
      missing: missingCount,
      min: null,
      max: null,
      mean: null,
      median: null,
      standardDeviation: null,
      sum: 0
    };
  }

  const sorted = [...validNumbers].sort((a, b) => a - b);
  const min = sorted[0];
  const max = sorted[sorted.length - 1];
  const sum = sorted.reduce((acc, val) => acc + val, 0);
  const mean = parseFloat((sum / count).toFixed(4));

  // Median
  const mid = Math.floor(count / 2);
  const median = count % 2 !== 0
    ? sorted[mid]
    : parseFloat(((sorted[mid - 1] + sorted[mid]) / 2).toFixed(4));

  // Sample Standard Deviation
  let standardDeviation = 0;
  if (count > 1) {
    const variance = sorted.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / (count - 1);
    standardDeviation = parseFloat(Math.sqrt(variance).toFixed(4));
  }

  return {
    column: columnName,
    count,
    missing: missingCount,
    min,
    max,
    mean,
    median,
    standardDeviation,
    sum: parseFloat(sum.toFixed(4))
  };
}

/**
 * Compute categorical frequency distribution
 */
function computeCategoricalStats(columnName, rows) {
  const freqMap = new Map();
  let totalCount = 0;

  rows.forEach(r => {
    const rawVal = r[columnName];
    if (rawVal !== undefined && rawVal !== null && String(rawVal).trim() !== '') {
      const valStr = String(rawVal).trim();
      freqMap.set(valStr, (freqMap.get(valStr) || 0) + 1);
      totalCount++;
    }
  });

  const sortedEntries = Array.from(freqMap.entries())
    .sort((a, b) => b[1] - a[1]);

  const topValues = sortedEntries.slice(0, 10).map(([value, count]) => ({
    value,
    count,
    percentage: totalCount > 0 ? parseFloat(((count / totalCount) * 100).toFixed(2)) : 0
  }));

  return {
    column: columnName,
    uniqueCount: freqMap.size,
    totalCount,
    topValues
  };
}

/**
 * Compute date column summary
 */
function computeDateStats(columnName, rows) {
  const validDates = [];
  let invalidDateCount = 0;

  rows.forEach(r => {
    const val = r[columnName];
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      const str = String(val).trim();
      if (isValidDateString(str)) {
        const d = new Date(str);
        if (!isNaN(d.getTime())) {
          validDates.push(d);
          return;
        }
      }
      invalidDateCount++;
    }
  });

  if (validDates.length === 0) {
    return {
      column: columnName,
      validDateCount: 0,
      invalidDateCount,
      minimumDate: null,
      maximumDate: null
    };
  }

  validDates.sort((a, b) => a.getTime() - b.getTime());

  const minDate = validDates[0].toISOString().split('T')[0];
  const maxDate = validDates[validDates.length - 1].toISOString().split('T')[0];

  return {
    column: columnName,
    validDateCount: validDates.length,
    invalidDateCount,
    minimumDate: minDate,
    maximumDate: maxDate
  };
}

module.exports = {
  computeNumericStats,
  computeCategoricalStats,
  computeDateStats
};
