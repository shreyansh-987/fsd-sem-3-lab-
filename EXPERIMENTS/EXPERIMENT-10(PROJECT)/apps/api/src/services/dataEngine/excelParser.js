const fs = require('fs');
const xlsx = require('xlsx');

/**
 * Reliable Excel (.xlsx / .xls) Parser
 * 
 * Extracts the primary worksheet into normalized { columns, rows } format
 */
function parseExcelFile(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Excel file not found: ${filePath}`);
  }

  const workbook = xlsx.readFile(filePath, { cellDates: true });
  const sheetNames = workbook.SheetNames;

  if (!sheetNames || sheetNames.length === 0) {
    return {
      worksheetName: '',
      columns: [],
      rows: [],
      rawRowsCount: 0,
      parsingErrors: ['Workbook contains no sheets.']
    };
  }

  const primarySheetName = sheetNames[0];
  const worksheet = workbook.Sheets[primarySheetName];

  // Convert to array of row arrays to preserve header integrity
  const rawData = xlsx.utils.sheet_to_json(worksheet, { header: 1, defval: '' });

  if (!rawData || rawData.length === 0) {
    return {
      worksheetName: primarySheetName,
      columns: [],
      rows: [],
      rawRowsCount: 0,
      parsingErrors: ['Selected worksheet is empty.']
    };
  }

  const rawHeaders = rawData[0];
  const columns = rawHeaders.map((h, idx) => {
    const name = String(h || '').trim();
    return name.length > 0 ? name : `Column_${idx + 1}`;
  });

  const rows = [];
  for (let r = 1; r < rawData.length; r++) {
    const line = rawData[r];
    // Skip completely empty trailing rows
    if (!line || line.every(cell => cell === '' || cell === null || cell === undefined)) {
      continue;
    }

    const rowObj = {};
    columns.forEach((colName, cIdx) => {
      let cellVal = line[cIdx];
      if (cellVal instanceof Date) {
        cellVal = cellVal.toISOString().split('T')[0];
      }
      rowObj[colName] = (cellVal !== undefined && cellVal !== null) ? cellVal : '';
    });
    rows.push(rowObj);
  }

  return {
    worksheetName: primarySheetName,
    sheetNames,
    columns,
    rows,
    rawRowsCount: rows.length,
    parsingErrors: []
  };
}

module.exports = {
  parseExcelFile
};
