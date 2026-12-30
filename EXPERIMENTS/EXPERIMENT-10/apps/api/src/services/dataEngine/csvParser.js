const fs = require('fs');

/**
 * Reliable RFC-4180 CSV Parser
 * 
 * Handles:
 * - Header extraction & sanitization
 * - Quoted fields containing commas and line breaks
 * - Escaped double quotes ("")
 * - Variable column lengths & missing cell normalization
 */
function parseCSV(content) {
  if (!content || typeof content !== 'string') {
    return { columns: [], rows: [], rawRowsCount: 0, parsingErrors: [] };
  }

  const rawLines = [];
  let currentLine = [];
  let currentCell = '';
  let inQuotes = false;
  const parsingErrors = [];

  for (let i = 0; i < content.length; i++) {
    const char = content[i];
    const nextChar = content[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentCell += '"';
        i++; // skip escaped quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      currentLine.push(currentCell.trim());
      currentCell = '';
    } else if ((char === '\r' || char === '\n') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') {
        i++;
      }
      currentLine.push(currentCell.trim());
      if (currentLine.some(c => c.length > 0)) {
        rawLines.push(currentLine);
      }
      currentLine = [];
      currentCell = '';
    } else {
      currentCell += char;
    }
  }

  // Handle trailing cell/line
  if (currentCell.length > 0 || currentLine.length > 0) {
    currentLine.push(currentCell.trim());
    if (currentLine.some(c => c.length > 0)) {
      rawLines.push(currentLine);
    }
  }

  if (rawLines.length === 0) {
    return { columns: [], rows: [], rawRowsCount: 0, parsingErrors: ['CSV content is empty.'] };
  }

  // First non-empty row represents column headers
  const rawHeaders = rawLines[0];
  const columns = rawHeaders.map((h, idx) => (h && h.trim()) ? h.trim() : `Column_${idx + 1}`);

  const rows = [];
  for (let r = 1; r < rawLines.length; r++) {
    const line = rawLines[r];
    if (line.length !== columns.length) {
      parsingErrors.push(`Row ${r + 1} has ${line.length} fields (expected ${columns.length}). Missing values were normalized.`);
    }

    const rowObj = {};
    columns.forEach((colName, cIdx) => {
      const val = line[cIdx];
      rowObj[colName] = (val !== undefined && val !== null) ? val : '';
    });
    rows.push(rowObj);
  }

  return {
    columns,
    rows,
    rawRowsCount: rows.length,
    parsingErrors: parsingErrors.slice(0, 10) // limit error report size
  };
}

/**
 * Parse CSV from file path
 */
function parseCSVFile(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`CSV file not found: ${filePath}`);
  }
  const content = fs.readFileSync(filePath, 'utf-8');
  return parseCSV(content);
}

module.exports = {
  parseCSV,
  parseCSVFile
};
