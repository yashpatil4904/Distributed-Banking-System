/**
 * Multithreading Demo
 * Demonstrates multiple DIFFERENT users making transactions simultaneously
 * Each user profile handled by a separate thread
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:5000';

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m',
};

const log = (msg, color = 'reset') => console.log(`${colors[color]}${msg}${colors.reset}`);

// Simulate different user profiles making transactions
const userSessions = [
  { userId: 'Alice', account: '1001', action: 'deposit', amount: 100 },
  { userId: 'Bob', account: '1002', action: 'withdraw', amount: 50 },
  { userId: 'Charlie', account: '1003', action: 'deposit', amount: 75 },
  { userId: 'Diana', account: '1004', action: 'withdraw', amount: 30 },
  { userId: 'Eve', account: '1005', action: 'deposit', amount: 200 },
];

async function executeTransaction(user) {
  const startTime = Date.now();
  
  try {
    log(`\n👤 User: ${user.userId} (Account ${user.account})`, 'cyan');
    log(`   🔄 Thread started for ${user.action} $${user.amount}`, 'yellow');
    
    const response = await axios.post(`${BASE_URL}/api/transactions/execute`, {
      sourceAccount: user.account,
      type: user.action,
      amount: user.amount
    });
    
    const duration = Date.now() - startTime;
    
    log(`   ✅ Thread completed in ${duration}ms`, 'green');
    log(`   📝 Transaction ID: ${response.data.transaction.transactionId}`, 'blue');
    
    return {
      user: user.userId,
      success: true,
      duration,
      transactionId: response.data.transaction.transactionId
    };
    
  } catch (error) {
    const duration = Date.now() - startTime;
    log(`   ❌ Thread failed in ${duration}ms: ${error.message}`, 'red');
    
    return {
      user: user.userId,
      success: false,
      duration,
      error: error.message
    };
  }
}

async function demonstrateMultithreading() {
  log('\n═══════════════════════════════════════════════════════════', 'cyan');
  log('        🧵 MULTITHREADING DEMONSTRATION', 'cyan');
  log('═══════════════════════════════════════════════════════════', 'cyan');
  log('\nScenario: 5 different users making transactions SIMULTANEOUSLY', 'yellow');
  log('Each user session handled by a separate thread\n', 'yellow');
  
  // Show user profiles
  log('👥 User Sessions:', 'cyan');
  userSessions.forEach((user, index) => {
    log(`   ${index + 1}. ${user.userId} - Account ${user.account} - ${user.action} $${user.amount}`, 'blue');
  });
  
  log('\n⚡ Launching all threads simultaneously...', 'yellow');
  log('══════════════════════════════════════════════\n', 'yellow');
  
  const startTime = Date.now();
  
  // Execute all transactions in parallel (multithreading)
  const results = await Promise.all(
    userSessions.map(user => executeTransaction(user))
  );
  
  const totalTime = Date.now() - startTime;
  
  // Summary
  log('\n═══════════════════════════════════════════════════════════', 'cyan');
  log('        📊 MULTITHREADING RESULTS', 'cyan');
  log('═══════════════════════════════════════════════════════════', 'cyan');
  
  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  const avgDuration = results.reduce((sum, r) => sum + r.duration, 0) / results.length;
  
  log(`\n✅ Successful: ${successful}/${results.length}`, 'green');
  log(`❌ Failed: ${failed}/${results.length}`, failed > 0 ? 'red' : 'green');
  log(`⏱️  Total Time: ${totalTime}ms`, 'yellow');
  log(`⚡ Average per thread: ${avgDuration.toFixed(0)}ms`, 'yellow');
  log(`🧵 Concurrent threads: ${results.length}`, 'cyan');
  
  // Comparison
  const sequentialTime = results.reduce((sum, r) => sum + r.duration, 0);
  const speedup = (sequentialTime / totalTime).toFixed(2);
  
  log(`\n📈 Performance Comparison:`, 'magenta');
  log(`   Sequential execution: ${sequentialTime}ms`, 'blue');
  log(`   Parallel execution: ${totalTime}ms`, 'blue');
  log(`   Speedup: ${speedup}x faster! 🚀`, 'green');
  
  log('\n✅ Multithreading allows ONE server to handle MULTIPLE users simultaneously!', 'green');
  log('═══════════════════════════════════════════════════════════\n', 'cyan');
}

// Run the demo
if (require.main === module) {
  demonstrateMultithreading()
    .then(() => process.exit(0))
    .catch(error => {
      log(`\n❌ Error: ${error.message}`, 'red');
      process.exit(1);
    });
}

module.exports = { demonstrateMultithreading };

