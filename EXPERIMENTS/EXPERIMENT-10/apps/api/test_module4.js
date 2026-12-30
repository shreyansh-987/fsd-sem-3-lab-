const http = require('http');
const fs = require('fs');
const path = require('path');
const app = require('./src/server');

const TEST_PORT = 5004;

function doRequest(method, endpoint, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    let payload = body;
    const reqHeaders = { ...headers };

    if (body) {
      if (Buffer.isBuffer(body)) {
        reqHeaders['Content-Length'] = body.length;
      } else if (typeof body === 'object') {
        payload = JSON.stringify(body);
        reqHeaders['Content-Type'] = reqHeaders['Content-Type'] || 'application/json';
        reqHeaders['Content-Length'] = Buffer.byteLength(payload);
      } else if (typeof body === 'string') {
        reqHeaders['Content-Length'] = Buffer.byteLength(payload);
      }
    }

    const options = {
      hostname: 'localhost',
      port: TEST_PORT,
      path: endpoint,
      method,
      headers: reqHeaders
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
    if (payload) {
      req.write(payload);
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

async function runModule4Tests() {
  const server = app.listen(TEST_PORT, async () => {
    console.log(`[TEST] Visual Analytics Test Server listening on port ${TEST_PORT}`);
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
      console.log('\n--- 1. Testing Health & Server Readiness ---');
      const health = await doRequest('GET', '/api/health');
      assert(health.status === 200 && health.body.status === 'ok', 'GET /api/health responds with 200 OK');

      console.log('\n--- 2. Registering Sample Dataset ---');
      const sampleCsvPath = path.resolve(__dirname, '../../uploads/sample-data.csv');
      const sampleCsvContent = fs.readFileSync(sampleCsvPath);
      const { body: csvBody, contentType: csvContentType } = createMultipartBuffer('sample-data.csv', sampleCsvContent, 'text/csv');

      const uploadRes = await doRequest('POST', '/api/files/upload', csvBody, { 'Content-Type': csvContentType });
      assert(uploadRes.status === 201 && uploadRes.body.success === true, 'Sample dataset uploaded');
      const fileId = uploadRes.body.data.id;

      console.log('\n--- 3. Testing Dataset Analytics (GET /api/analytics/:fileId) ---');
      const analyticsRes = await doRequest('GET', `/api/analytics/${fileId}`);
      assert(analyticsRes.status === 200 && analyticsRes.body.success === true, 'GET /api/analytics/:fileId returns 200');
      assert(analyticsRes.body.metrics.rowCount === 15, 'Metrics reflect 15 dataset rows');
      assert(analyticsRes.body.metrics.numericColumns.includes('revenue'), 'Numeric columns detected');
      assert(analyticsRes.body.insights.length >= 4, 'Categorized insights generated');

      console.log('\n--- 4. Testing Time-Series Chart Data Slice ---');
      const tsRes = await doRequest('GET', `/api/analytics/${fileId}/chart?type=timeseries&dateColumn=date&metric=revenue`);
      assert(tsRes.status === 200 && tsRes.body.chart.type === 'timeseries', 'Time-series chart slice returned');
      assert(tsRes.body.chart.data.length > 0, 'Time-series contains chronological data points');

      console.log('\n--- 5. Testing Category Bar Chart Data Slice ---');
      const catRes = await doRequest('GET', `/api/analytics/${fileId}/chart?type=category&column=product`);
      assert(catRes.status === 200 && catRes.body.chart.type === 'category', 'Category bar chart slice returned');
      assert(catRes.body.chart.data.some(d => d.category === 'Laptop'), 'Contains "Laptop" category frequency');

      console.log('\n--- 6. Testing Histogram Distribution Slice ---');
      const histRes = await doRequest('GET', `/api/analytics/${fileId}/chart?type=distribution&column=revenue`);
      assert(histRes.status === 200 && histRes.body.chart.type === 'distribution', 'Distribution histogram slice returned');
      assert(histRes.body.chart.data.length >= 4, 'Binned histogram buckets calculated');

      console.log('\n--- 7. Testing Scatter Plot Relationship Slice ---');
      const scatterRes = await doRequest('GET', `/api/analytics/${fileId}/chart?type=scatter&x=units&y=revenue`);
      assert(scatterRes.status === 200 && scatterRes.body.chart.type === 'scatter', 'Scatter plot slice returned');
      assert(scatterRes.body.chart.data.length > 0, 'Scatter plot coordinate pairs generated');

      console.log('\n--- 8. Testing AI Insights Hub Endpoint ---');
      const insightsRes = await doRequest('GET', `/api/analytics/${fileId}/insights`);
      assert(insightsRes.status === 200 && Array.isArray(insightsRes.body.insights), 'Insights list returned');
      const categories = insightsRes.body.insights.map(i => i.category);
      assert(categories.includes('Overview'), 'Includes "Overview" insight');
      assert(categories.includes('Data Quality'), 'Includes "Data Quality" insight');
      assert(categories.includes('Potential Anomalies'), 'Includes "Potential Anomalies" insight');

      console.log('\n--- 9. Testing Error Handling on Invalid Requests ---');
      const badChart = await doRequest('GET', `/api/analytics/${fileId}/chart?type=distribution&column=nonexistent_col`);
      assert(badChart.status === 500 || badChart.status === 400, 'Rejects nonexistent column name');

      const badDataset = await doRequest('GET', `/api/analytics/invalid_file_id_999`);
      assert(badDataset.status === 404, 'Returns 404 for invalid dataset ID');

      console.log('\n--- 10. Testing AI Agent Integration with Insight Engine ---');
      const agentTask = await doRequest('POST', '/api/tasks', {
        userRequest: 'Show me the trends and anomalies for sample-data.csv'
      });
      const executedTask = await doRequest('POST', `/api/tasks/${agentTask.body.task.id}/execute`);
      assert(executedTask.status === 200 && executedTask.body.task.status === 'completed', 'AI Agent executed successfully');
      assert(executedTask.body.task.results.insight_generator.structuredInsights.length > 0, 'AI Agent embedded categorized insights');

      console.log(`\n========================================`);
      console.log(`MODULE 4 TEST RESULTS: ${passed}/${total} assertions passed`);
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

runModule4Tests();
