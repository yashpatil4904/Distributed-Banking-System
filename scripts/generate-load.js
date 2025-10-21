/**
 * Load generator for testing system performance
 */
const axios = require('axios');

const BASE_URL = 'http://localhost:5000';
const ACCOUNTS = ['1001', '1002', '1003', '1004', '1005'];

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function generateTransaction() {
  const sourceAccount = ACCOUNTS[Math.floor(Math.random() * ACCOUNTS.length)];
  const type = ['deposit', 'withdraw', 'transfer'][Math.floor(Math.random() * 3)];
  const amount = Math.floor(Math.random() * 500) + 10;

  const transaction = {
    sourceAccount,
    type,
    amount
  };

  if (type === 'transfer') {
    let targetAccount;
    do {
      targetAccount = ACCOUNTS[Math.floor(Math.random() * ACCOUNTS.length)];
    } while (targetAccount === sourceAccount);
    transaction.targetAccount = targetAccount;
  }

  try {
    const response = await axios.post(`${BASE_URL}/api/transactions/execute`, transaction);
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

async function runLoadTest(totalRequests = 50, concurrency = 10) {
  console.log(`\n🚀 Starting load test:`);
  console.log(`   Total Requests: ${totalRequests}`);
  console.log(`   Concurrency: ${concurrency}`);
  console.log(`   Target: ${BASE_URL}\n`);

  const startTime = Date.now();
  const results = { success: 0, failed: 0 };
  const batches = Math.ceil(totalRequests / concurrency);

  for (let batch = 0; batch < batches; batch++) {
    const batchSize = Math.min(concurrency, totalRequests - (batch * concurrency));
    const promises = [];

    for (let i = 0; i < batchSize; i++) {
      promises.push(generateTransaction());
    }

    const batchResults = await Promise.all(promises);
    
    batchResults.forEach(result => {
      if (result.success) {
        results.success++;
        process.stdout.write('✓');
      } else {
        results.failed++;
        process.stdout.write('✗');
      }
    });

    await sleep(100); // Small delay between batches
  }

  const endTime = Date.now();
  const duration = (endTime - startTime) / 1000;

  console.log('\n');
  console.log('📊 Load Test Results:');
  console.log(`   Duration: ${duration.toFixed(2)}s`);
  console.log(`   Successful: ${results.success} (${((results.success / totalRequests) * 100).toFixed(1)}%)`);
  console.log(`   Failed: ${results.failed} (${((results.failed / totalRequests) * 100).toFixed(1)}%)`);
  console.log(`   Throughput: ${(totalRequests / duration).toFixed(2)} requests/second`);
  console.log(`   Avg Latency: ${(duration * 1000 / totalRequests).toFixed(2)}ms`);

  // Get system status
  try {
    const status = await axios.get(`${BASE_URL}/api/system/status`);
    console.log('\n📈 System Status:');
    console.log(`   Active Threads: ${status.data.activeThreads}`);
    console.log(`   Active Locks: ${status.data.activeLocks}`);
    console.log(`   Total Requests: ${status.data.totalRequests}`);
  } catch (error) {
    console.log('   Could not fetch system status');
  }
}

// Parse command line arguments
const args = process.argv.slice(2);
const totalRequests = parseInt(args[0]) || 50;
const concurrency = parseInt(args[1]) || 10;

if (require.main === module) {
  runLoadTest(totalRequests, concurrency)
    .then(() => {
      console.log('\n✅ Load test completed!');
      process.exit(0);
    })
    .catch(error => {
      console.error('\n❌ Load test failed:', error.message);
      process.exit(1);
    });
}

module.exports = { runLoadTest, generateTransaction };



