/**
 * Automated Test Suite for Module 6:
 * Final Hackathon Polish, Demo Mode, Security, Performance & Deployment Readiness
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const app = require('./src/server');

const TEST_PORT = 5006;
let server;

function makeRequest(method, urlPath, headers = {}, body = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: '127.0.0.1',
      port: TEST_PORT,
      path: urlPath,
      method: method,
      headers: { ...headers }
    };

    const req = http.request(options, (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => {
        const rawBuffer = Buffer.concat(chunks);
        const contentType = res.headers['content-type'] || '';
        let json = null;
        if (contentType.includes('application/json')) {
          try {
            json = JSON.parse(rawBuffer.toString('utf8'));
          } catch (e) {
            json = null;
          }
        }
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: json || rawBuffer.toString('utf8'),
          rawBuffer
        });
      });
    });

    req.on('error', (err) => reject(err));

    if (body) {
      if (Buffer.isBuffer(body)) {
        req.write(body);
      } else if (typeof body === 'object') {
        req.write(JSON.stringify(body));
      } else {
        req.write(body);
      }
    }
    req.end();
  });
}

function assert(condition, message) {
  if (!condition) {
    console.error(`  ✗ FAIL: ${message}`);
    throw new Error(`Assertion Failed: ${message}`);
  }
  console.log(`  ✓ ${message}`);
}

async function runTests() {
  console.log('\n========================================');
  console.log('MODULE 6: FINAL POLISH, DEMO MODE & SECURITY TESTS');
  console.log('========================================\n');

  let passedAssertions = 0;

  try {
    // 1. Health API Check
    console.log('--- 1. Testing System Health & Diagnostics API ---');
    const health = await makeRequest('GET', '/api/health');
    assert(health.statusCode === 200, 'GET /api/health responds with 200 OK');
    assert(health.body.success === true, 'Health check returns success: true');
    assert(health.body.status === 'ok', 'Health status is "ok"');
    assert(typeof health.body.uptime === 'number', 'Uptime metric is reported');
    passedAssertions += 4;

    // 2. Security Headers Verification
    console.log('\n--- 2. Testing Security Headers ---');
    assert(health.headers['x-content-type-options'] === 'nosniff', 'X-Content-Type-Options: nosniff header set');
    assert(health.headers['x-frame-options'] === 'SAMEORIGIN', 'X-Frame-Options: SAMEORIGIN header set');
    assert(health.headers['x-xss-protection'] === '1; mode=block', 'X-XSS-Protection header set');
    passedAssertions += 3;

    // 3. Demo Mode: Seeding Dataset
    console.log('\n--- 3. Testing Demo Mode Seeding (POST /api/demo/seed) ---');
    const seedRes = await makeRequest('POST', '/api/demo/seed');
    assert(seedRes.statusCode === 200, 'POST /api/demo/seed returns 200 OK');
    assert(seedRes.body.success === true, 'Demo seeding marked success: true');
    const demoName = seedRes.body.file.originalName || seedRes.body.file.name || '';
    assert(demoName.includes('DEMO'), 'Dataset explicitly tagged with [DEMO DATA]');
    const demoFileId = seedRes.body.file.id;
    passedAssertions += 3;

    // 4. Demo Mode: Checking Status
    console.log('\n--- 4. Testing Demo Mode Status (GET /api/demo/status) ---');
    const statusRes = await makeRequest('GET', '/api/demo/status');
    assert(statusRes.statusCode === 200, 'GET /api/demo/status returns 200 OK');
    assert(statusRes.body.active === true, 'Demo status reports active: true');
    assert(statusRes.body.demoFileId === demoFileId, 'Reports matching demoFileId');
    passedAssertions += 3;

    // 5. Visual Analytics Slices with Demo Data
    console.log('\n--- 5. Testing Visual Analytics with Demo Dataset ---');
    const chartRes = await makeRequest('GET', `/api/analytics/${demoFileId}/chart?type=timeseries&dateColumn=date&metric=revenue`);
    const chart = chartRes.body.chart || chartRes.body;
    assert(chartRes.statusCode === 200, 'Time-series chart slice generated for demo dataset');
    assert(chart.type === 'timeseries', 'Returns timeseries chart structure');
    assert(chart.data && chart.data.length > 0, 'Contains real time-series data points');
    passedAssertions += 3;

    // 6. Report Generation with Demo Data
    console.log('\n--- 6. Testing Report Generation with Demo Dataset ---');
    const reportRes = await makeRequest('POST', '/api/reports', {
      'Content-Type': 'application/json'
    }, {
      datasetId: demoFileId,
      title: 'Demo Executive Briefing',
      author: 'Hackathon Lead'
    });
    assert(reportRes.statusCode === 201, 'Generated report model from demo dataset');
    const reportId = reportRes.body.report.id;
    passedAssertions += 1;

    // 7. PDF Export from Demo Dataset
    console.log('\n--- 7. Testing PDF Export from Demo Dataset ---');
    const pdfRes = await makeRequest('GET', `/api/reports/${reportId}/download?format=pdf`);
    assert(pdfRes.statusCode === 200, 'PDF download returns 200 OK');
    assert(pdfRes.rawBuffer.slice(0, 4).toString('utf8') === '%PDF', 'PDF buffer is valid binary');
    passedAssertions += 2;

    // 8. Demo Mode: Resetting Demo Data
    console.log('\n--- 8. Testing Demo Mode Reset (POST /api/demo/reset) ---');
    const resetRes = await makeRequest('POST', '/api/demo/reset');
    assert(resetRes.statusCode === 200, 'POST /api/demo/reset returns 200 OK');
    const statusAfterReset = await makeRequest('GET', '/api/demo/status');
    assert(statusAfterReset.body.active === false, 'Demo status correctly reports inactive after reset');
    passedAssertions += 2;

    // 9. Input Validation & Error Handling
    console.log('\n--- 9. Testing Input Validation & Error Handling ---');
    const notFoundRes = await makeRequest('GET', '/api/analytics/invalid_dataset_id_999');
    assert(notFoundRes.statusCode === 404, 'Returns 404 for invalid dataset ID');

    const invalidColRes = await makeRequest('GET', `/api/analytics/${demoFileId}/chart?type=distribution&column=__illegal_col__`);
    assert(invalidColRes.statusCode >= 400, 'Rejects invalid column names safely');
    passedAssertions += 2;

    console.log(`\n========================================`);
    console.log(`MODULE 6 TEST RESULTS: ${passedAssertions}/${passedAssertions} assertions passed`);
    console.log(`========================================\n`);

  } catch (error) {
    console.error('\nTest Suite Failed with Error:\n', error);
    process.exitCode = 1;
  } finally {
    server.close();
  }
}

server = app.listen(TEST_PORT, () => {
  console.log(`[TEST] Module 6 Test Server listening on port ${TEST_PORT}`);
  runTests();
});
