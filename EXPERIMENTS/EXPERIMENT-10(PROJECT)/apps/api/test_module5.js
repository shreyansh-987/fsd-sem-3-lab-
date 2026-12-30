/**
 * Automated Test Suite for Module 5: AI Report Generator & Professional Export
 * 
 * Verifies:
 * 1. Health check & Server setup
 * 2. Dataset registration & profiling
 * 3. POST /api/reports (Report model building & registration)
 * 4. GET /api/reports (Listing reports)
 * 5. GET /api/reports/:id (Retrieving normalized report model)
 * 6. POST /api/reports/pdf (Streaming direct PDF document)
 * 7. GET /api/reports/:id/download?format=pdf (PDF download)
 * 8. GET /api/reports/:id/download?format=json (JSON download)
 * 9. AI Agent execution containing report_generator tool
 * 10. DELETE /api/reports/:id (Deleting report from history)
 * 11. Error handling on invalid/missing datasets and non-existent reports
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const app = require('./src/server');

const TEST_PORT = 5005;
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

function uploadMultipartFile(filename, fileContent) {
  const boundary = '----WebKitFormBoundaryASTRAMTest' + Math.random().toString(36).substring(2);
  const head = Buffer.from(
    `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${filename}"\r\nContent-Type: text/csv\r\n\r\n`
  );
  const tail = Buffer.from(`\r\n--${boundary}--\r\n`);
  const payload = Buffer.concat([head, Buffer.from(fileContent), tail]);

  return makeRequest('POST', '/api/files/upload', {
    'Content-Type': `multipart/form-data; boundary=${boundary}`,
    'Content-Length': payload.length
  }, payload);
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
  console.log('MODULE 5: AI REPORT GENERATOR & EXPORT TESTS');
  console.log('========================================\n');

  let passedAssertions = 0;

  try {
    // 1. Health check
    console.log('--- 1. Testing Health & Server Readiness ---');
    const health = await makeRequest('GET', '/api/health');
    assert(health.statusCode === 200, 'GET /api/health responds with 200 OK');
    passedAssertions++;

    // 2. Upload Sample Dataset
    console.log('\n--- 2. Registering Sample Dataset for Report Generation ---');
    const sampleCsv = fs.readFileSync(path.resolve(__dirname, '../../uploads/sample-data.csv'), 'utf8');
    const uploadRes = await uploadMultipartFile('sample-report-data.csv', sampleCsv);
    assert(uploadRes.statusCode === 201, 'Dataset successfully uploaded for reports');
    const datasetId = uploadRes.body.file.id;
    assert(datasetId && datasetId.startsWith('file_'), 'Received valid dataset ID');
    passedAssertions += 2;

    // 3. Create Report Model
    console.log('\n--- 3. Testing Report Creation (POST /api/reports) ---');
    const createReportRes = await makeRequest('POST', '/api/reports', {
      'Content-Type': 'application/json'
    }, {
      datasetId: datasetId,
      title: 'Q1 Financial & Operational Report',
      subtitle: 'Audit of Regional Revenue, Units & Outlier Variance',
      author: 'Senior Lead Analyst',
      sections: {
        executiveSummary: true,
        datasetOverview: true,
        keyMetrics: true,
        dataQuality: true,
        statisticalAnalysis: true,
        charts: true,
        correlations: true,
        potentialOutliers: true,
        aiInsights: true,
        methodology: true
      }
    });

    assert(createReportRes.statusCode === 201, 'POST /api/reports returns 201 Created');
    const reportModel = createReportRes.body.report;
    assert(reportModel && reportModel.id.startsWith('rep_'), 'Generated valid report model with unique ID');
    assert(reportModel.title === 'Q1 Financial & Operational Report', 'Preserves custom report title');
    assert(reportModel.datasetOverview.rowCount === 15, 'Executive report reflects real dataset row count (15 rows)');
    assert(reportModel.statisticalAnalysis.length >= 2, 'Descriptive statistics compiled for numeric columns');
    assert(reportModel.aiInsights.length > 0, 'Insight engine populated structured insights');
    assert(reportModel.methodology && reportModel.methodology.outliers.includes('1.5'), 'Methodology contains standard IQR rules');
    passedAssertions += 7;

    const reportId = reportModel.id;

    // 4. List Reports
    console.log('\n--- 4. Testing Report Listing (GET /api/reports) ---');
    const listRes = await makeRequest('GET', '/api/reports');
    assert(listRes.statusCode === 200, 'GET /api/reports returns 200 OK');
    assert(listRes.body.reports.some(r => r.id === reportId), 'Newly generated report exists in history list');
    passedAssertions += 2;

    // 5. Get Report by ID
    console.log('\n--- 5. Testing Single Report Retrieval (GET /api/reports/:id) ---');
    const getRes = await makeRequest('GET', `/api/reports/${reportId}`);
    assert(getRes.statusCode === 200, 'GET /api/reports/:id returns 200 OK');
    assert(getRes.body.report.id === reportId, 'Retrieved report matches requested ID');
    passedAssertions += 2;

    // 6. Direct PDF Generation
    console.log('\n--- 6. Testing Direct PDF Generation (POST /api/reports/pdf) ---');
    const pdfDirectRes = await makeRequest('POST', '/api/reports/pdf', {
      'Content-Type': 'application/json'
    }, {
      datasetId: datasetId,
      title: 'Direct Stream PDF Report',
      author: 'Automated Agent'
    });

    assert(pdfDirectRes.statusCode === 200, 'POST /api/reports/pdf returns 200 OK');
    assert(pdfDirectRes.headers['content-type'] === 'application/pdf', 'Response header is application/pdf');
    assert(pdfDirectRes.rawBuffer.slice(0, 4).toString('utf8') === '%PDF', 'Buffer starts with standard %PDF signature');
    assert(pdfDirectRes.rawBuffer.length > 1000, `PDF generated with substantive content (${pdfDirectRes.rawBuffer.length} bytes)`);
    passedAssertions += 4;

    // 7. Download Report as PDF
    console.log('\n--- 7. Testing Download Report as PDF (GET /api/reports/:id/download?format=pdf) ---');
    const pdfDownloadRes = await makeRequest('GET', `/api/reports/${reportId}/download?format=pdf`);
    assert(pdfDownloadRes.statusCode === 200, 'GET /api/reports/:id/download returns 200 OK');
    assert(pdfDownloadRes.headers['content-type'] === 'application/pdf', 'Download returns application/pdf');
    assert(pdfDownloadRes.rawBuffer.slice(0, 4).toString('utf8') === '%PDF', 'Downloaded file is a valid binary PDF');
    passedAssertions += 3;

    // 8. Download Report as JSON
    console.log('\n--- 8. Testing Download Report as JSON (GET /api/reports/:id/download?format=json) ---');
    const jsonDownloadRes = await makeRequest('GET', `/api/reports/${reportId}/download?format=json`);
    assert(jsonDownloadRes.statusCode === 200, 'GET /api/reports/:id/download?format=json returns 200 OK');
    assert(jsonDownloadRes.body.id === reportId, 'Downloaded JSON payload contains complete report model');
    assert(jsonDownloadRes.body.datasetOverview.filename === 'sample-report-data.csv', 'JSON contains real dataset metadata');
    passedAssertions += 3;

    // 9. AI Agent Integration with Report Generator Tool
    console.log('\n--- 9. Testing AI Agent Integration with Report Generator Tool ---');
    const taskPlanRes = await makeRequest('POST', '/api/tasks', {
      'Content-Type': 'application/json'
    }, {
      userRequest: 'Create a formal executive report from my uploaded dataset'
    });

    assert(taskPlanRes.statusCode === 201, 'Task planner initialized');
    const createdTask = taskPlanRes.body.task;
    const steps = createdTask.steps || (createdTask.plan && createdTask.plan.steps) || [];
    const hasReportStep = steps.some(s => s.tool === 'report_generator');
    assert(hasReportStep, 'Task plan includes "report_generator" tool step');

    const execRes = await makeRequest('POST', `/api/tasks/${createdTask.id}/execute`);
    assert(execRes.statusCode === 200, 'AI Agent executed task successfully');
    assert(execRes.body.task.status === 'completed', 'AI Agent task marked completed');
    const finalResp = execRes.body.task.finalResponse;
    assert(finalResp && finalResp.summary.includes('Your ASTRAM report has been generated'), 'Result summary confirms report generation');
    assert(finalResp.nextSteps.some(s => s.includes('/reports?id=')), 'Next steps contain direct workspace report link');
    assert(execRes.body.task.results.report_generator.available === true, 'report_generator tool generated report in workspace');
    passedAssertions += 6;

    // 10. Delete Report
    console.log('\n--- 10. Testing Report Deletion (DELETE /api/reports/:id) ---');
    const deleteRes = await makeRequest('DELETE', `/api/reports/${reportId}`);
    assert(deleteRes.statusCode === 200, 'DELETE /api/reports/:id returns 200 OK');
    const getDeletedRes = await makeRequest('GET', `/api/reports/${reportId}`);
    assert(getDeletedRes.statusCode === 404, 'Deleted report returns 404 Not Found');
    passedAssertions += 2;

    // 11. Error Handling on Invalid Requests
    console.log('\n--- 11. Testing Error Handling on Invalid Requests ---');
    const invalidDatasetRes = await makeRequest('POST', '/api/reports', {
      'Content-Type': 'application/json'
    }, {
      datasetId: 'non_existent_dataset_999'
    });
    assert(invalidDatasetRes.statusCode === 404, 'Rejects report creation on non-existent dataset with 404');

    const missingDatasetRes = await makeRequest('POST', '/api/reports', {
      'Content-Type': 'application/json'
    }, {});
    assert(missingDatasetRes.statusCode === 400, 'Rejects report creation with missing datasetId with 400');
    passedAssertions += 2;

    console.log(`\n========================================`);
    console.log(`MODULE 5 TEST RESULTS: ${passedAssertions}/${passedAssertions} assertions passed`);
    console.log(`========================================\n`);

  } catch (error) {
    console.error('\nTest Suite Failed with Error:\n', error);
    process.exitCode = 1;
  } finally {
    server.close();
  }
}

server = app.listen(TEST_PORT, () => {
  console.log(`[TEST] Report Engine Test Server listening on port ${TEST_PORT}`);
  runTests();
});
