/**
 * Dataset Profiler Service
 * 
 * Infers column types from real cell values and computes column-level completeness.
 */

// Helper to check if string looks like a standard date
function isValidDateString(val) {
  if (!val || typeof val !== 'string') return false;
  const str = val.trim();
  if (str.length < 6 || str.length > 30) return false;
  
  // Must contain date separators
  if (!str.includes('-') && !str.includes('/') && !str.includes('.')) return false;

  // Reject pure numbers
  if (!isNaN(Number(str))) return false;

  const timestamp = Date.parse(str);
  if (isNaN(timestamp)) return false;

  const date = new Date(timestamp);
  const year = date.getFullYear();
  return year >= 1900 && year <= 2100;
}

// Helper to check boolean
function isBooleanString(val) {
  if (typeof val === 'boolean') return true;
  const str = String(val).trim().toLowerCase();
  return ['true', 'false', 'yes', 'no', 't', 'f'].includes(str);
}

// Helper to clean numeric string
function cleanNumeric(val) {
  if (typeof val === 'number') return val;
  if (!val) return NaN;
  const str = String(val).trim().replace(/[$,%]/g, '').replace(/,/g, '');
  if (str === '') return NaN;
  const num = Number(str);
  return isNaN(num) ? NaN : num;
}

/**
 * Infer column type from non-empty values
 */
function inferColumnType(values) {
  if (!values || values.length === 0) return 'unknown';

  let numericCount = 0;
  let dateCount = 0;
  let boolCount = 0;
  const uniqueVals = new Set(values);

  values.forEach(v => {
    if (!isNaN(cleanNumeric(v))) numericCount++;
    if (isValidDateString(String(v))) dateCount++;
    if (isBooleanString(v)) boolCount++;
  });

  const total = values.length;

  if (boolCount / total >= 0.85) return 'boolean';
  if (numericCount / total >= 0.8) return 'numeric';
  if (dateCount / total >= 0.8) return 'date';

  // Categorical vs Text distinction
  if (uniqueVals.size <= 50 || (uniqueVals.size / total) <= 0.3) {
    return 'categorical';
  }

  return 'text';
}

/**
 * Profiles the raw dataset
 * @param {Array<string>} columns - Column headers
 * @param {Array<object>} rows - Array of row objects
 */
function profileDataset(columns, rows) {
  const rowCount = rows.length;
  const columnCount = columns.length;

  const columnProfiles = columns.map(colName => {
    const rawValues = rows.map(r => r[colName]);
    const nonNullValues = rawValues.filter(v => v !== undefined && v !== null && String(v).trim() !== '');
    
    const nullCount = rowCount - nonNullValues.length;
    const nullPercentage = rowCount > 0 ? parseFloat(((nullCount / rowCount) * 100).toFixed(2)) : 0;
    const uniqueVals = new Set(nonNullValues.map(v => String(v).trim()));
    
    const inferredType = inferColumnType(nonNullValues);

    return {
      name: colName,
      type: inferredType,
      nonNullCount: nonNullValues.length,
      nullCount,
      nullPercentage,
      uniqueCount: uniqueVals.size,
      sampleValues: Array.from(uniqueVals).slice(0, 5)
    };
  });

  const numericColumns = columnProfiles.filter(c => c.type === 'numeric').map(c => c.name);
  const categoricalColumns = columnProfiles.filter(c => c.type === 'categorical').map(c => c.name);
  const dateColumns = columnProfiles.filter(c => c.type === 'date').map(c => c.name);
  const booleanColumns = columnProfiles.filter(c => c.type === 'boolean').map(c => c.name);

  return {
    rowCount,
    columnCount,
    columnProfiles,
    numericColumns,
    categoricalColumns,
    dateColumns,
    booleanColumns
  };
}

module.exports = {
  profileDataset,
  cleanNumeric,
  isValidDateString
};
