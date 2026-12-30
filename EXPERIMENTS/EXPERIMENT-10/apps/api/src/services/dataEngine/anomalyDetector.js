const { cleanNumeric } = require('./datasetProfiler');

/**
 * Statistical Anomaly & Outlier Detector
 * 
 * Uses standard Interquartile Range (IQR 1.5x) method on numeric series.
 */
function detectOutliers(numericColumns, rows) {
  const outlierReports = [];

  numericColumns.forEach(colName => {
    const observations = [];

    rows.forEach((r, idx) => {
      const rawVal = r[colName];
      if (rawVal !== undefined && rawVal !== null && String(rawVal).trim() !== '') {
        const num = cleanNumeric(rawVal);
        if (!isNaN(num)) {
          observations.push({
            rowNumber: idx + 1,
            value: num
          });
        }
      }
    });

    const n = observations.length;
    if (n < 4) return; // Insufficient observations for meaningful IQR

    const sorted = [...observations].sort((a, b) => a.value - b.value);

    // Q1 (25th percentile) and Q3 (75th percentile)
    const q1Idx = Math.floor(n * 0.25);
    const q3Idx = Math.floor(n * 0.75);
    const q1 = sorted[q1Idx].value;
    const q3 = sorted[q3Idx].value;
    const iqr = parseFloat((q3 - q1).toFixed(4));
    
    const lowerBound = parseFloat((q1 - 1.5 * iqr).toFixed(4));
    const upperBound = parseFloat((q3 + 1.5 * iqr).toFixed(4));

    const flagged = sorted.filter(item => item.value < lowerBound || item.value > upperBound);
    const outlierCount = flagged.length;
    const outlierPercentage = parseFloat(((outlierCount / n) * 100).toFixed(2));

    if (outlierCount > 0) {
      outlierReports.push({
        column: colName,
        method: 'Interquartile Range (1.5x IQR)',
        totalObservations: n,
        q1: parseFloat(q1.toFixed(4)),
        q3: parseFloat(q3.toFixed(4)),
        iqr,
        lowerBound,
        upperBound,
        outlierCount,
        outlierPercentage,
        sampleOutliers: flagged.slice(0, 5).map(f => ({
          row: f.rowNumber,
          value: f.value,
          deviation: f.value > upperBound 
            ? `+${(f.value - upperBound).toFixed(2)} above upper bound`
            : `-${(lowerBound - f.value).toFixed(2)} below lower bound`
        })),
        note: 'Outliers are statistical observations outside the IQR threshold and are not necessarily data errors.'
      });
    }
  });

  return outlierReports;
}

module.exports = {
  detectOutliers
};
