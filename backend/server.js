require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const TransactionManager = require('./core/TransactionManager');
const LockManager = require('./core/LockManager');
const ReplicationManager = require('./core/ReplicationManager');
const LoadBalancer = require('./core/LoadBalancer');
const ElectionManager = require('./core/ElectionManager');
const MapReduceEngine = require('./core/MapReduceEngine');
const ClockSynchronization = require('./core/ClockSynchronization');
const RPCServer = require('./rpc/RPCServer');
const DB = require('./database/queries');
const Logger = require('./utils/logger');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize core components
const lockManager = new LockManager();
const replicationManager = new ReplicationManager();
const loadBalancer = new LoadBalancer();
const electionManager = new ElectionManager();
const mapReduceEngine = new MapReduceEngine();
const clockSync = new ClockSynchronization();
const transactionManager = new TransactionManager(
  lockManager,
  replicationManager,
  loadBalancer
);

// Initialize RPC Server
const rpcServer = new RPCServer(transactionManager, loadBalancer);

// Startup
async function initializeSystem() {
  Logger.log('═══════════════════════════════════════════════════════════', 'cyan');
  Logger.log('        DISTRIBUTED BANKING SYSTEM INITIALIZING             ', 'cyan');
  Logger.log('═══════════════════════════════════════════════════════════', 'cyan');
  Logger.log('');

  try {
    // Test database connection
    Logger.info('Testing database connection...');
    const accounts = await DB.getAllAccounts();
    Logger.success(`Database connected! Found ${accounts.length} accounts`);
    
    // Clean expired locks
    await DB.cleanExpiredLocks();
    Logger.success('Cleaned expired locks from previous session');
    
    Logger.log('');
    Logger.log('📊 SYSTEM COMPONENTS STATUS:', 'yellow');
    Logger.success('✓ HTTP Server');
    Logger.success('✓ RPC Server (Port 5001)');
    Logger.success('✓ Database (Supabase)');
    Logger.success('✓ Load Balancer (Round Robin)');
    Logger.success('✓ Replication Manager (3-way)');
    Logger.success('✓ Lock Manager (2PL)');
    Logger.success('✓ Election Manager (Bully/Ring)');
    Logger.success('✓ Clock Synchronization (Berkeley OR Cristian)');
    Logger.success('✓ MapReduce Engine');
    
    Logger.log('');
    Logger.log('🌐 DISTRIBUTED NODES:', 'yellow');
    loadBalancer.getNodes().forEach(node => {
      const status = node.isActive ? '🟢' : '🔴';
      const leader = node.isLeader ? '👑' : '  ';
      Logger.log(`   ${leader} ${status} Node ${node.id} - ${node.host}:${node.port}`, 'blue');
    });
    
    Logger.log('');
    Logger.log('🕐 CLOCK SYNCHRONIZATION:', 'yellow');
    const clockState = clockSync.getClockState();
    clockState.forEach(node => {
      const server = node.isTimeServer ? '👑' : '  ';
      const status = node.isActive ? '🟢' : '🔴';
      Logger.log(`   ${server} ${status} Node ${node.nodeId}: ${node.clock}ms (offset: ${node.offset}ms)`, 'blue');
    });
    Logger.log(`   Current Drift: ${clockSync.getClockDrift().toFixed(2)}ms`, 'cyan');
    
    Logger.log('');
    Logger.log('═══════════════════════════════════════════════════════════', 'green');
    Logger.log('        SYSTEM READY - WAITING FOR REQUESTS                ', 'green');
    Logger.log('═══════════════════════════════════════════════════════════', 'green');
    Logger.log('');
    
  } catch (error) {
    Logger.error(`System initialization failed: ${error.message}`);
    Logger.error('Please check your database connection and try again');
    process.exit(1);
  }
}

// Routes

// Authentication
app.post('/api/auth/login', async (req, res) => {
  const { accountNumber, pin } = req.body;
  
  Logger.log('');
  Logger.log('─────────────────────────────────────────────────────────', 'cyan');
  Logger.info(`🔐 LOGIN ATTEMPT: Account ${accountNumber}`);
  
  try {
    const user = await DB.validateLogin(accountNumber, pin);
    
    if (!user) {
      Logger.warning(`❌ Login failed for account ${accountNumber} - Invalid credentials`);
      await DB.createLog('auth', `Failed login attempt for account ${accountNumber}`);
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    
    Logger.success(`✓ Login successful for ${user.name} (${accountNumber})`);
    await DB.createLog('auth', `Successful login for account ${accountNumber}`, { name: user.name });
    
    res.json({ success: true, user });
  } catch (error) {
    Logger.error(`Login error: ${error.message}`);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get account details
app.get('/api/accounts/:accountNumber', async (req, res) => {
  const { accountNumber } = req.params;
  
  try {
    const account = await DB.getAccount(accountNumber);
    
    if (!account) {
      return res.status(404).json({ error: 'Account not found' });
    }
    
    // Remove sensitive information
    const { pin, ...accountData } = account;
    res.json(accountData);
  } catch (error) {
    Logger.error(`Error fetching account: ${error.message}`);
    res.status(500).json({ error: 'Server error' });
  }
});

// Execute transaction
app.post('/api/transactions/execute', async (req, res) => {
  const { sourceAccount, targetAccount, type, amount } = req.body;
  
  Logger.log('');
  Logger.log('═══════════════════════════════════════════════════════════', 'magenta');
  Logger.transaction(`NEW TRANSACTION REQUEST`);
  Logger.log(`   Type: ${type.toUpperCase()}`, 'cyan');
  Logger.log(`   Account: ${sourceAccount}${targetAccount ? ` → ${targetAccount}` : ''}`, 'cyan');
  Logger.log(`   Amount: $${amount.toFixed(2)}`, 'cyan');
  
  try {
    // Select node via load balancer
    const nodeId = loadBalancer.getNextNode();
    Logger.info(`⚖️  Load Balancer assigned Node ${nodeId}`);
    
    const transactionId = uuidv4();
    const transaction = {
      transactionId,
      sourceAccount,
      targetAccount,
      type,
      amount,
      timestamp: new Date().toISOString(),
      nodeId,
      lockType: '2PL',
      status: 'pending'
    };
    
    // Execute transaction through transaction manager
    Logger.info(`🧵 Starting transaction thread...`);
    const result = await transactionManager.executeTransaction(transaction);
    
    if (result.success) {
      Logger.success(`✓ Transaction completed successfully!`);
      
      // Display clock synchronization status
      const clockState = clockSync.getClockState();
      const drift = clockSync.getClockDrift();
      Logger.info(`🕐 Clock Status: ${clockState.length} nodes synchronized (drift: ${drift.toFixed(2)}ms)`);
      Logger.log(`   Transaction ID: ${transactionId}`, 'green');
      Logger.log('═══════════════════════════════════════════════════════════', 'green');
      
      await DB.createLog('transaction', `${type} transaction completed`, {
        transactionId,
        amount,
        sourceAccount,
        targetAccount
      }, nodeId);
      
      res.json({ success: true, transaction: result.transaction });
    } else {
      Logger.error(`✗ Transaction failed: ${result.message}`);
      Logger.log('═══════════════════════════════════════════════════════════', 'red');
      
      await DB.createLog('transaction', `${type} transaction failed: ${result.message}`, {
        transactionId,
        amount,
        sourceAccount
      }, nodeId);
      
      res.status(400).json({ success: false, message: result.message });
    }
  } catch (error) {
    Logger.error(`Transaction error: ${error.message}`);
    Logger.log('═══════════════════════════════════════════════════════════', 'red');
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get transaction history
app.get('/api/transactions/:accountNumber', async (req, res) => {
  const { accountNumber } = req.params;
  
  try {
    const transactions = await DB.getTransactionsByAccount(accountNumber);
    res.json({ transactions });
  } catch (error) {
    Logger.error(`Error fetching transactions: ${error.message}`);
    res.status(500).json({ error: 'Server error' });
  }
});

// Concurrent transaction test
app.post('/api/transactions/concurrent-test', async (req, res) => {
  const { accountNumber, transactionCount } = req.body;
  
  Logger.log('');
  Logger.log('═══════════════════════════════════════════════════════════', 'yellow');
  Logger.log(`🧪 CONCURRENT TRANSACTION TEST`, 'yellow');
  Logger.log(`   Account: ${accountNumber}`, 'yellow');
  Logger.log(`   Transactions: ${transactionCount}`, 'yellow');
  Logger.log('═══════════════════════════════════════════════════════════', 'yellow');
  Logger.log('');
  
  try {
    const results = await transactionManager.testConcurrentTransactions(
      accountNumber,
      transactionCount
    );
    
    Logger.log('');
    Logger.log('📊 TEST RESULTS:', 'cyan');
    Logger.success(`   Successful: ${results.successful.length}`);
    Logger.error(`   Failed: ${results.failed.length}`);
    Logger.log('═══════════════════════════════════════════════════════════', 'green');
    Logger.log('');
    
    await DB.createLog('test', `Concurrent test completed`, {
      accountNumber,
      successful: results.successful.length,
      failed: results.failed.length
    });
    
    res.json({
      successful: results.successful.length,
      failed: results.failed.length,
      details: results
    });
  } catch (error) {
    Logger.error(`Concurrent test error: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

// MapReduce analytics
app.post('/api/analytics/mapreduce', async (req, res) => {
  const { accountNumber } = req.body;
  
  Logger.log('');
  Logger.log('═══════════════════════════════════════════════════════════', 'cyan');
  Logger.mapreduce(`MAPREDUCE JOB STARTED`);
  Logger.log(`   Target: ${accountNumber ? `Account ${accountNumber}` : 'All accounts'}`, 'cyan');
  
  try {
    let transactions;
    if (accountNumber) {
      transactions = await DB.getTransactionsByAccount(accountNumber);
    } else {
      transactions = await DB.getAllTransactions();
    }
    
    Logger.info(`   Input Records: ${transactions.length}`);
    
    const analytics = await mapReduceEngine.analyzeTransactions(transactions);
    
    Logger.success(`✓ MapReduce job completed`);
    Logger.log('═══════════════════════════════════════════════════════════', 'green');
    Logger.log('');
    
    res.json(analytics);
  } catch (error) {
    Logger.error(`MapReduce error: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

// System status
app.get('/api/system/status', async (req, res) => {
  try {
    const activeLocks = await DB.getActiveLocks();
    const allAccounts = await DB.getAllAccounts();
    const allTransactions = await DB.getAllTransactions();
    
    const clockState = clockSync.getClockState();
    
    const status = {
      nodes: loadBalancer.getNodes(),
      clockNodes: clockState,
      clockDrift: clockSync.getClockDrift(),
      clockAlgorithm: clockSync.algorithm,
      activeLocks: activeLocks.length,
      waitingTransactions: lockManager.getWaitingCount(),
      deadlocks: lockManager.getDeadlockCount(),
      activeThreads: transactionManager.getActiveThreadCount(),
      maxThreads: transactionManager.getMaxThreads(),
      queueSize: transactionManager.getQueueSize(),
      leaderId: electionManager.getLeaderId(),
      electionAlgorithm: electionManager.getAlgorithm(),
      lastElection: electionManager.getLastElectionTime(),
      electionsCount: electionManager.getElectionsCount(),
      replicationFactor: replicationManager.getReplicationFactor(),
      syncStatus: replicationManager.getSyncStatus(),
      pendingReplications: replicationManager.getPendingCount(),
      loadBalancingAlgorithm: loadBalancer.getAlgorithm(),
      totalRequests: loadBalancer.getTotalRequests(),
      avgResponseTime: loadBalancer.getAvgResponseTime(),
      activeMapReduceJobs: mapReduceEngine.getActiveJobsCount(),
      completedMapReduceJobs: mapReduceEngine.getCompletedJobsCount(),
      totalProcessedRecords: mapReduceEngine.getTotalProcessedRecords(),
      lastJobDuration: mapReduceEngine.getLastJobDuration(),
      totalAccounts: allAccounts.length,
      totalTransactions: allTransactions.length,
      transactionsPerSecond: transactionManager.getTransactionsPerSecond(),
      avgTransactionTime: transactionManager.getAvgTransactionTime(),
      successRate: transactionManager.getSuccessRate(),
      uptime: transactionManager.getUptime()
    };
    
    res.json(status);
  } catch (error) {
    Logger.error(`Error fetching system status: ${error.message}`);
    res.status(500).json({ error: 'Server error' });
  }
});

// Trigger leader election
app.post('/api/system/election', async (req, res) => {
  const { algorithm } = req.body;
  
  Logger.log('');
  Logger.log('═══════════════════════════════════════════════════════════', 'yellow');
  Logger.election(`LEADER ELECTION TRIGGERED`);
  Logger.log(`   Algorithm: ${algorithm.toUpperCase()}`, 'yellow');
  
  try {
    const result = electionManager.triggerElection(algorithm);
    
    Logger.log('═══════════════════════════════════════════════════════════', 'green');
    Logger.log('');
    
    await DB.createElection(uuidv4(), algorithm, result.leaderId, result.participants);
    
    res.json(result);
  } catch (error) {
    Logger.error(`Election error: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

// Clock synchronization endpoints
app.post('/api/system/clock-sync', async (req, res) => {
  const { algorithm } = req.body; // 'berkeley' or 'cristian'
  
  try {
    let result;
    if (algorithm === 'berkeley') {
      result = await clockSync.berkeleyAlgorithm();
    } else if (algorithm === 'cristian') {
      result = await clockSync.cristianAlgorithm();
    } else {
      return res.status(400).json({ error: 'Invalid algorithm' });
    }
    
    res.json(result);
  } catch (error) {
    Logger.error(`Clock sync error: ${error.message}`);
    res.status(500).json({ error: error.message });
  }
});

// Introduce clock drift (for testing)
app.post('/api/system/clock-drift', (req, res) => {
  try {
    const result = clockSync.introduceDrift();
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get clock state
app.get('/api/system/clock-state', (req, res) => {
  try {
    const state = clockSync.getClockState();
    res.json({ nodes: state, currentDrift: clockSync.getClockDrift() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Register new account
app.post('/api/auth/register', async (req, res) => {
  const { accountNumber, name, pin, initialBalance } = req.body;
  
  try {
    Logger.log('');
    Logger.log('═══════════════════════════════════════════════════════════', 'cyan');
    Logger.info(`📝 NEW ACCOUNT REGISTRATION`);
    Logger.log(`   Account Number: ${accountNumber}`, 'blue');
    Logger.log(`   Name: ${name}`, 'blue');
    Logger.log(`   PIN: ****`, 'blue');
    Logger.log(`   Initial Balance: $${initialBalance}`, 'blue');
    
    // Validate inputs
    if (!accountNumber || !name || !pin) {
      return res.status(400).json({ error: 'Account number, name, and PIN are required' });
    }
    
    // Validate PIN format
    if (!/^\d{4}$/.test(pin)) {
      return res.status(400).json({ error: 'PIN must be exactly 4 digits' });
    }
    
    // Check if account already exists
    try {
      const existing = await DB.getAccount(accountNumber);
      if (existing) {
        Logger.warning(`   ⚠️  Account ${accountNumber} already exists`);
        Logger.log('═══════════════════════════════════════════════════════════', 'yellow');
        return res.status(400).json({ error: 'Account number already exists' });
      }
    } catch (error) {
      // Account doesn't exist - this is what we want for registration
      // Continue with account creation
    }
    
    // Create new account
    const balance = parseFloat(initialBalance) || 0;
    await DB.createAccount(accountNumber, name, pin, balance);
    
    Logger.success(`   ✅ Account created successfully!`);
    Logger.log('═══════════════════════════════════════════════════════════', 'green');
    Logger.log('');
    
    res.json({
      success: true,
      message: 'Account created successfully',
      account: {
        accountNumber,
        name,
        balance
      }
    });
    
  } catch (error) {
    Logger.error(`   ❌ Registration error: ${error.message}`);
    Logger.log('═══════════════════════════════════════════════════════════', 'red');
    res.status(500).json({ error: error.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Start servers
async function startServers() {
  await initializeSystem();
  
  // Start RPC server
  rpcServer.start(process.env.RPC_PORT || 5001);
  
  // Start HTTP server
  app.listen(PORT, () => {
    Logger.log('🌐 HTTP API Server: http://localhost:' + PORT, 'green');
    Logger.log('📡 RPC Server: localhost:' + (process.env.RPC_PORT || 5001), 'green');
    Logger.log('');
    Logger.log('💡 Ready to accept transactions...', 'cyan');
    Logger.log('');
  });
  
  // Periodic cleanup
  setInterval(async () => {
    await DB.cleanExpiredLocks();
  }, 10000); // Every 10 seconds
  
  // Periodic clock synchronization (every 30 seconds)
  setInterval(async () => {
    try {
      Logger.log('');
      Logger.log('═══════════════════════════════════════════════════════════', 'cyan');
      Logger.info('🕐 Automatic Clock Synchronization Check...');
      
      const currentDrift = clockSync.getClockDrift();
      Logger.log(`   Current Clock Drift: ${currentDrift.toFixed(2)}ms`, currentDrift > 100 ? 'yellow' : 'green');
      
      // If drift > 100ms, trigger synchronization
      if (currentDrift > 100) {
        Logger.warning('   ⚠️  Clock drift exceeds threshold (100ms)');
        Logger.info('   🔄 Triggering Berkeley Algorithm...');
        
        const result = await clockSync.berkeleyAlgorithm();
        
        Logger.success(`   ✅ Synchronized! New drift: ${result.maxDrift.toFixed(2)}ms`);
      } else {
        Logger.success('   ✅ Clocks are synchronized (drift < 100ms)');
      }
      Logger.log('═══════════════════════════════════════════════════════════', 'cyan');
      Logger.log('');
    } catch (error) {
      Logger.error(`Clock sync check failed: ${error.message}`);
    }
  }, 30000); // Every 30 seconds
  
  // Initial clock synchronization on startup
  setTimeout(async () => {
    Logger.log('');
    Logger.info('🕐 Performing initial clock synchronization...');
    try {
      await clockSync.berkeleyAlgorithm();
      Logger.success('✅ Initial clock sync completed');
      Logger.log('');
    } catch (error) {
      Logger.error(`Initial clock sync failed: ${error.message}`);
    }
  }, 5000); // 5 seconds after startup
}

startServers().catch(error => {
  Logger.error(`Failed to start servers: ${error.message}`);
  process.exit(1);
});

module.exports = { app };
