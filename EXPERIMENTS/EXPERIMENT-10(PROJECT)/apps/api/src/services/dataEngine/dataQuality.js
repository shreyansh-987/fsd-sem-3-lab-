/**
 * Data Quality & Completeness Engine
 * 
 * Provides transparent, measurable indicators of dataset health
 */

function assessDataQuality(columns, rows, columnProfiles) {
  const rowCount = rows.length;
  const columnCount = columns.length;
  const totalCells = rowCount * columnCount;

  let missingCells = 0;
  const rowSignatures = new Set();
  let duplicateRowCount = 0;

  rows.forEach(r => {
    let rowMissing = 0;
    const values = [];

    columns.forEach(col => {
      const val = r[col];
      if (val === undefined || val === null || String(val).trim() === '') {
        missingCells++;
        rowMissing++;
        values.push('');
      } else {
        values.push(String(val).trim());
      }
    });

    const sig = JSON.stringify(values);
    if (rowSignatures.has(sig)) {
      duplicateRowCount++;
    } else {
      rowSignatures.add(sig);
    }
  });

  const missingPercentage = totalCells > 0
    ? parseFloat(((missingCells / totalCells) * 100).toFixed(2))
    : 0;

  const completenessPercentage = totalCells > 0
    ? parseFloat((100 - missingPercentage).toFixed(2))
    : 100;

  const duplicatePercentage = rowCount > 0
    ? parseFloat(((duplicateRowCount / rowCount) * 100).toFixed(2))
    : 0;

  const unknownTypeCount = columnProfiles.filter(c => c.type === 'unknown').length;
  
  // Calculate columns with over 20% missing
  const highMissingColumns = columnProfiles.filter(c => c.nullPercentage > 20).map(c => c.name);

  return {
    totalCells,
    missingCells,
    missingPercentage,
    completenessPercentage,
    duplicateRowCount,
    duplicatePercentage,
    unknownTypeCount,
    highMissingColumns,
    summary: completenessPercentage >= 95 
      ? 'High dataset completeness with minimal missing values.' 
      : completenessPercentage >= 80 
      ? 'Moderate dataset completeness with some missing entries.' 
      : 'Significant missing data detected; imputation or filtering advised.'
  };
}

module.exports = {
  assessDataQuality
};
