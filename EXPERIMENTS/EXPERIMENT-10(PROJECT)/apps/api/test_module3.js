const http = require('http');
const fs = require('fs');
const path = require('path');
const xlsx = require('xlsx');
const app = require('./src/server');

const TEST_PORT = 5003;

function doRequest(method, endpoint, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: TEST_PORT,
      path: endpoint,
      method,
      headers: {
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, body: parsed });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on('error', reject);
    if (body) {
      if (Buffer.isBuffer(body)) {
        req.write(body);
      } else if (typeof body === 'string') {
        req.write(body);
      } else {
        req.write(JSON.stringify(body));
      }
    }
    req.end();
  });
}

function createMultipartBuffer(filename, fileBuffer, mimeType = 'text/csv') {
  const boundary = '----WebKitFormBoundary7MA4YWxkTrZu0gW';
  const header = `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${filename}"\r\nContent-Type: ${mimeType}\r\n\r\n`;
  const footer = `\r\n--${boundary}--\r\n`;

  const body = Buffer.concat([
    Buffer.from(header, 'utf-8'),
    fileBuffer,
    Buffer.from(footer, 'utf-8')
  ]);

  return {
    boundary,
    body,
    contentType: `multipart/form-data; boundary=${boundary}`
  };
}

async function runModule3Tests() {
  const server = app.listen(TEST_PORT, async () => {
    console.log(`[TEST] Data Engine Test Server listening on port ${TEST_PORT}`);
    let passed = 0;
    let total = 0;

    const assert = (condition, msg) => {
      total++;
      if (condition) {
        console.log(`  ✓ ${msg}`);
        passed++;
      } else {
        console.error(`  ✗ ${msg}`);
      }
    };

    try {
      console.log('\n--- 1. Health & Server Readiness ---');
      const health = await doRequest('GET', '/api/health');
      assert(health.status === 200 && health.body.status === 'ok', 'GET /api/health responds with 200 OK');

      console.log('\n--- 2. Uploading sample-data.csv via POST /api/files/upload ---');
      const sampleCsvPath = path.resolve(__dirname, '../../uploads/sample-data.csv');
      const sampleCsvContent = fs.readFileSync(sampleCsvPath);
      const { body: csvBody, contentType: csvContentType } = createMultipartBuffer('sample-data.csv', sampleCsvContent, 'text/csv');

      const uploadCsvRes = await doRequest('POST', '/api/files/upload', csvBody, { 'Content-Type': csvContentType });
      assert(uploadCsvRes.status === 201 && uploadCsvRes.body.success === true, 'CSV uploaded successfully');
      const csvFileId = uploadCsvRes.body.data.id;
      assert(csvFileId !== undefined, 'Uploaded file assigned unique ID');

      console.log('\n--- 3. Testing Dataset Profile (GET /api/files/:id/profile) ---');
      const profileRes = await doRequest('GET', `/api/files/${csvFileId}/profile`);
      assert(profileRes.status === 200 && profileRes.body.success === true, 'Profile retrieved with 200 OK');
      
      const { overview, columns, statistics, outliers, correlations, dataQuality } = profileRes.body.dataset;
      assert(overview.rowCount === 15, `Row count matches sample data (expected 15, got ${overview.rowCount})`);
      assert(overview.columnCount === 5, `Column count matches sample data (expected 5, got ${overview.columnCount})`);
      assert(columns.find(c => c.name === 'revenue').type === 'numeric', 'Inferred "revenue" as numeric');
      assert(columns.find(c => c.name === 'date').type === 'date', 'Inferred "date" as date');
      assert(columns.find(c => c.name === 'product').type === 'categorical', 'Inferred "product" as categorical');

      console.log('\n--- 4. Testing Mathematical Statistics ---');
      const revStat = statistics.revenue;
      assert(revStat.min === 2400, `Revenue min calculated correctly (2400)`);
      assert(revStat.max === 85000, `Revenue max calculated correctly (85000)`);
      assert(revStat.mean > 0, `Revenue mean calculated correctly (${revStat.mean})`);
      assert(revStat.median > 0, `Revenue median calculated correctly (${revStat.median})`);

      console.log('\n--- 5. Testing Outlier Detection (IQR 1.5x) ---');
      assert(outliers.length > 0, 'Potential outliers detected in revenue');
      const revOutlier = outliers.find(o => o.column === 'revenue');
      assert(revOutlier !== undefined && revOutlier.outlierCount >= 1, `Revenue outlier flagged (count = ${revOutlier?.outlierCount})`);
      assert(revOutlier.lowerBound !== undefined && revOutlier.upperBound !== undefined, 'IQR lower & upper bounds defined');

      console.log('\n--- 6. Testing Data Quality & Missingness ---');
      assert(dataQuality.missingCells === 1, `Missing cells counted accurately (expected 1, got ${dataQuality.missingCells})`);
      assert(dataQuality.duplicateRowCount >= 1, `Duplicate row detected (count = ${dataQuality.duplicateRowCount})`);
      assert(dataQuality.completenessPercentage > 95, `Completeness percentage calculated (${dataQuality.completenessPercentage}%)`);

      console.log('\n--- 7. Uploading and Profiling XLSX File ---');
      // Create a test Excel workbook
      const wb = xlsx.utils.book_new();
      const wsData = [
        ['Date', 'Customer', 'Amount', 'Satisfaction'],
        ['2026-02-01', 'Acme Corp', 1200, 5],
        ['2026-02-02', 'Beta LLC', 3400, 4],
        ['2026-02-03', 'Gamma Inc', 8900, 5],
        ['2026-02-04', 'Acme Corp', 2200, 3],
        ['2026-02-05', 'Delta Co', 15000, 4]
      ];
      const ws = xlsx.utils.aoa_to_sheet(wsData);
      xlsx.utils.book_append_sheet(wb, ws, 'SalesData');
      const excelBuffer = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });

      const { body: xlsxBody, contentType: xlsxContentType } = createMultipartBuffer('sales_report.xlsx', excelBuffer, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      const uploadXlsxRes = await doRequest('POST', '/api/files/upload', xlsxBody, { 'Content-Type': xlsxContentType });
      assert(uploadXlsxRes.status === 201, 'XLSX file uploaded successfully');

      const xlsxProfile = await doRequest('GET', `/api/files/${uploadXlsxRes.body.data.id}/profile`);
      assert(xlsxProfile.body.dataset.overview.rowCount === 5, 'XLSX rows parsed correctly (5 rows)');
      assert(xlsxProfile.body.dataset.overview.columnCount === 4, 'XLSX columns parsed correctly (4 columns)');
      assert(xlsxProfile.body.dataset.statistics.Amount.mean === 6140, 'XLSX Amount mean calculated correctly (6140)');

      console.log('\n--- 8. Security Validation ---');
      const { body: exeBody, contentType: exeContentType } = createMultipartBuffer('malware.exe', Buffer.from('executable data'), 'application/x-msdownload');
      const badUpload = await doRequest('POST', '/api/files/upload', exeBody, { 'Content-Type': exeContentType });
      assert(badUpload.status === 400, 'Rejects .exe dangerous file type with 400 Bad Request');

      console.log('\n--- 9. AI Agent Integration with Real Data Engine ---');
      const taskRes = await doRequest('POST', '/api/tasks', {
        userRequest: 'Analyze sample-data.csv and find why revenue decreased, detecting any outliers'
      }, { 'Content-Type': 'application/json' });
      assert(taskRes.status === 201, 'Task created for real dataset analysis');

      const execRes = await doRequest('POST', `/api/tasks/${taskRes.body.task.id}/execute`);
      assert(execRes.status === 200 && execRes.body.task.status === 'completed', 'AI Agent execution completed successfully');
      assert(execRes.body.task.results.data_analyzer.statistics.revenue.mean > 0, 'AI Agent used real revenue mean from Data Engine');
      assert(execRes.body.task.results.anomaly_detector.totalAnomaliesDetected >= 1, 'AI Agent used real IQR outlier detection');

      console.log('\n--- 10. Deletion & Cleanup ---');
      const deleteRes = await doRequest('DELETE', `/api/files/${uploadXlsxRes.body.data.id}`);
      assert(deleteRes.status === 200, 'Dataset deleted successfully');

      console.log(`\n========================================`);
      console.log(`MODULE 3 TEST RESULTS: ${passed}/${total} assertions passed`);
      console.log(`========================================\n`);

      server.close();
      process.exit(passed === total ? 0 : 1);
    } catch (err) {
      console.error('[TEST ERROR]', err);
      server.close();
      process.exit(1);
    }
  });
}

runModule3Tests();
