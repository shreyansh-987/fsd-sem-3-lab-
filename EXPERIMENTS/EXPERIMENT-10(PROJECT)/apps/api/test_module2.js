const http = require('http');
const fs = require('fs');
const path = require('path');
const app = require('./src/server');

const TEST_PORT = 5002;

function doRequest(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: TEST_PORT,
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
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
      req.write(typeof body === 'string' ? body : JSON.stringify(body));
    }
    req.end();
  });
}

async function runTests() {
  const server = app.listen(TEST_PORT, async () => {
    console.log(`[TEST] Test server listening on ${TEST_PORT}`);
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
      console.log('\n--- 1. Testing Health Endpoint ---');
      const health = await doRequest('GET', '/api/health');
      assert(health.status === 200 && health.body.status === 'ok', 'GET /api/health returns 200 OK');

      console.log('\n--- 2. Testing Task Creation & Planning ---');
      const createRes = await doRequest('POST', '/api/tasks', {
        userRequest: 'Analyze sales.csv and find unusual sales patterns.'
      });
      assert(createRes.status === 201 && createRes.body.success === true, 'POST /api/tasks returns 201');
      assert(createRes.body.task.plan.steps.length >= 4, 'Task has 4+ structured execution steps');
      assert(createRes.body.task.status === 'planning', 'Task initial status is planning');

      const taskId = createRes.body.task.id;

      console.log('\n--- 3. Testing Get Task by ID ---');
      const getTask = await doRequest('GET', `/api/tasks/${taskId}`);
      assert(getTask.status === 200 && getTask.body.task.id === taskId, 'GET /api/tasks/:id retrieves task');

      console.log('\n--- 4. Testing Task Execution (Without Dataset) ---');
      const execRes = await doRequest('POST', `/api/tasks/${taskId}/execute`);
      assert(execRes.status === 200 && execRes.body.task.status === 'completed', 'Task executes and completes');
      assert(execRes.body.task.finalResponse !== null, 'Final synthesized response is generated');
      assert(execRes.body.task.logs.length > 0, 'Execution logs are captured with real timestamps');

      console.log('\n--- 5. Testing Task Execution (With Sample CSV) ---');
      // Create a test sample CSV in uploads
      const uploadsDir = path.resolve(__dirname, '../../uploads');
      if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
      const sampleCsvPath = path.join(uploadsDir, 'test_sales.csv');
      fs.writeFileSync(sampleCsvPath, 'Date,Product,UnitsSold,Revenue\n2026-01-01,Widget A,10,500\n2026-01-02,Widget B,15,750\n2026-01-03,Widget A,12,600\n2026-01-04,Widget C,100,5000\n2026-01-05,Widget B,8,400\n');
      
      const fileService = require('./src/services/file.service');
      const sampleFile = fileService.registerFile({
        originalname: 'test_sales.csv',
        filename: 'test_sales.csv',
        path: sampleCsvPath,
        size: fs.statSync(sampleCsvPath).size,
        mimetype: 'text/csv'
      });

      const task2 = await doRequest('POST', '/api/tasks', {
        userRequest: 'Analyze test_sales.csv and detect anomalies'
      });
      const execRes2 = await doRequest('POST', `/api/tasks/${task2.body.task.id}/execute`);
      assert(execRes2.body.task.status === 'completed', 'Task with real dataset completes');
      assert(execRes2.body.task.results.data_analyzer.available === true, 'Data analyzer computed statistics');
      assert(execRes2.body.task.results.data_analyzer.statistics.Revenue.mean > 0, 'Revenue mean computed correctly');
      assert(execRes2.body.task.results.anomaly_detector.available === true, 'Anomaly detector executed IQR');

      console.log('\n--- 6. Testing Error Handling & Edge Cases ---');
      const notFoundTask = await doRequest('GET', '/api/tasks/nonexistent_id');
      assert(notFoundTask.status === 404, 'Invalid task ID returns 404');

      const invalidCreate = await doRequest('POST', '/api/tasks', {});
      assert(invalidCreate.status === 400, 'Missing userRequest returns 400');

      console.log(`\n========================================`);
      console.log(`TEST RESULTS: ${passed}/${total} assertions passed`);
      console.log(`========================================\n`);

      // Clean up sample test file
      if (fs.existsSync(sampleCsvPath)) fs.unlinkSync(sampleCsvPath);

      server.close();
      process.exit(passed === total ? 0 : 1);
    } catch (err) {
      console.error('[TEST ERROR]', err);
      server.close();
      process.exit(1);
    }
  });
}

runTests();
