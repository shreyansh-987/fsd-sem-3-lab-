const fs = require('fs');

/**
 * Safe, robust CSV parser for local tabular data
 * Handles quotes, commas inside quotes, CRLF/LF linebreaks
 */
function parseCSV(content) {
  if (!content || typeof content !== 'string') return { headers: [], rows: [] };

  const lines = [];
  let currentLine = [];
  let currentCell = '';
  let inQuotes = false;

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
        lines.push(currentLine);
      }
      currentLine = [];
      currentCell = '';
    } else {
      currentCell += char;
    }
  }

  // Last row
  if (currentCell.length > 0 || currentLine.length > 0) {
    currentLine.push(currentCell.trim());
    if (currentLine.some(c => c.length > 0)) {
      lines.push(currentLine);
    }
  }

  if (lines.length === 0) return { headers: [], rows: [] };

  const headers = lines[0];
  const rows = lines.slice(1).map(line => {
    const rowObj = {};
    headers.forEach((h, idx) => {
      rowObj[h] = line[idx] !== undefined ? line[idx] : '';
    });
    return rowObj;
  });

  return { headers, rows };
}

/**
 * Read and parse CSV file from disk
 */
function parseCSVFile(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`File not found at path: ${filePath}`);
  }
  const content = fs.readFileSync(filePath, 'utf-8');
  return parseCSV(content);
}

module.exports = {
  parseCSV,
  parseCSVFile
};
