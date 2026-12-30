const { cleanNumeric } = require('./datasetProfiler');

/**
 * Pearson Correlation Matrix Calculator
 * 
 * Computes pairwise linear correlations between numeric attributes.
 */
function computeCorrelations(numericColumns, rows) {
  if (!numericColumns || numericColumns.length < 2 || rows.length < 3) {
    return [];
  }

  const correlationPairs = [];

  for (let i = 0; i < numericColumns.length; i++) {
    for (let j = i + 1; j < numericColumns.length; j++) {
      const colA = numericColumns[i];
      const colB = numericColumns[j];

      const validPairs = [];

      rows.forEach(r => {
        const valA = cleanNumeric(r[colA]);
        const valB = cleanNumeric(r[colB]);
        if (!isNaN(valA) && !isNaN(valB)) {
          validPairs.push([valA, valB]);
        }
      });

      const n = validPairs.length;
      if (n < 3) continue;

      const sumA = validPairs.reduce((acc, p) => acc + p[0], 0);
      const sumB = validPairs.reduce((acc, p) => acc + p[1], 0);
      const meanA = sumA / n;
      const meanB = sumB / n;

      let numerator = 0;
      let varA = 0;
      let varB = 0;

      validPairs.forEach(([a, b]) => {
        const diffA = a - meanA;
        const diffB = b - meanB;
        numerator += diffA * diffB;
        varA += diffA * diffA;
        varB += diffB * diffB;
      });

      // Avoid division by zero if column has constant values
      if (varA === 0 || varB === 0) {
        continue;
      }

      const denominator = Math.sqrt(varA * varB);
      if (denominator === 0 || isNaN(denominator)) continue;

      const rRaw = numerator / denominator;
      const r = Math.max(-1, Math.min(1, parseFloat(rRaw.toFixed(4))));

      if (isNaN(r)) continue;

      let strength = 'Negligible';
      const absR = Math.abs(r);

      if (absR >= 0.7) {
        strength = r > 0 ? 'Strong positive' : 'Strong negative';
      } else if (absR >= 0.4) {
        strength = r > 0 ? 'Moderate positive' : 'Moderate negative';
      } else if (absR >= 0.15) {
        strength = r > 0 ? 'Weak positive' : 'Weak negative';
      }

      correlationPairs.push({
        columnA: colA,
        columnB: colB,
        correlation: r,
        strength,
        sampleSize: n
      });
    }
  }

  // Sort by strongest absolute correlation first
  correlationPairs.sort((a, b) => Math.abs(b.correlation) - Math.abs(a.correlation));

  return correlationPairs;
}

module.exports = {
  computeCorrelations
};
