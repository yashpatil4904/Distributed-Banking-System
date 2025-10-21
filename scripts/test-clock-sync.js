/**
 * Clock Synchronization Demo
 * Demonstrates Berkeley and Cristian's algorithms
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

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function getClockState() {
  try {
    const res = await axios.get(`${BASE_URL}/api/system/clock-state`);
    return res.data;
  } catch (error) {
    throw new Error('Failed to get clock state: ' + error.message);
  }
}

async function introduceDrift() {
  try {
    const res = await axios.post(`${BASE_URL}/api/system/clock-drift`);
    return res.data;
  } catch (error) {
    throw new Error('Failed to introduce drift: ' + error.message);
  }
}

async function synchronizeClocks(algorithm) {
  try {
    const res = await axios.post(`${BASE_URL}/api/system/clock-sync`, {
      algorithm
    });
    return res.data;
  } catch (error) {
    throw new Error('Failed to synchronize: ' + error.message);
  }
}

function displayClockState(state, title) {
  log(`\n${title}`, 'cyan');
  log('─'.repeat(60), 'cyan');
  
  state.nodes.forEach(node => {
    const status = node.isActive ? '🟢' : '🔴';
    const server = node.isTimeServer ? '👑' : '  ';
    log(`${server} ${status} Node ${node.nodeId}: ${node.clock}ms (offset: ${node.offset > 0 ? '+' : ''}${node.offset}ms)`, 
        node.isTimeServer ? 'yellow' : 'blue');
  });
  
  log(`\n📊 Current Clock Drift: ${state.currentDrift.toFixed(2)}ms`, 
      state.currentDrift < 100 ? 'green' : 'red');
}

async function demonstrateBerkeley() {
  log('\n═══════════════════════════════════════════════════════════', 'cyan');
  log('        🕐 BERKELEY ALGORITHM DEMONSTRATION', 'cyan');
  log('═══════════════════════════════════════════════════════════', 'cyan');
  
  log('\n📖 How Berkeley Works:', 'yellow');
  log('   1. Time server polls all nodes for their current time', 'blue');
  log('   2. Time server calculates average time across all nodes', 'blue');
  log('   3. Time server sends adjustment to each node', 'blue');
  log('   4. Each node adjusts its clock by the given offset', 'blue');
  log('   5. All nodes converge to synchronized time', 'blue');
  
  // Step 1: Show initial state
  log('\n🔍 Step 1: Initial Clock State', 'yellow');
  const initialState = await getClockState();
  displayClockState(initialState, '');
  
  await sleep(1000);
  
  // Step 2: Introduce drift
  log('\n⚠️  Step 2: Introducing Clock Drift...', 'yellow');
  await introduceDrift();
  const driftedState = await getClockState();
  displayClockState(driftedState, '');
  
  log('   💡 Notice: Nodes now have different clock times!', 'red');
  
  await sleep(1000);
  
  // Step 3: Synchronize with Berkeley
  log('\n🔄 Step 3: Running Berkeley Algorithm...', 'yellow');
  const result = await synchronizeClocks('berkeley');
  
  log('\n📊 Berkeley Results:', 'green');
  log(`   Time Server: Node ${result.timeServer}`, 'cyan');
  log(`   Average Time: ${result.averageTime}ms`, 'cyan');
  log(`   Max Drift After Sync: ${result.maxDrift}ms`, 'cyan');
  log(`   Status: ${result.synchronized ? '✅ SYNCHRONIZED' : '⚠️ NOT SYNCHRONIZED'}`, 
      result.synchronized ? 'green' : 'red');
  
  // Step 4: Show final state
  await sleep(500);
  const finalState = await getClockState();
  displayClockState(finalState, '\n🎯 Step 4: Final Clock State (After Synchronization)');
  
  log('\n✅ All nodes are now synchronized using Berkeley Algorithm!', 'green');
  log('═══════════════════════════════════════════════════════════\n', 'cyan');
}

async function demonstrateCristian() {
  log('\n═══════════════════════════════════════════════════════════', 'cyan');
  log('        🕐 CRISTIAN\'S ALGORITHM DEMONSTRATION', 'cyan');
  log('═══════════════════════════════════════════════════════════', 'cyan');
  
  log('\n📖 How Cristian\'s Works:', 'yellow');
  log('   1. Client records time T0 and requests time from server', 'blue');
  log('   2. Request travels over network (request delay)', 'blue');
  log('   3. Server responds with its current time', 'blue');
  log('   4. Response travels back over network (response delay)', 'blue');
  log('   5. Client records time T1 when response arrives', 'blue');
  log('   6. Client calculates RTT = T1 - T0', 'blue');
  log('   7. Client sets time = serverTime + (RTT / 2)', 'blue');
  
  // Step 1: Show initial state
  log('\n🔍 Step 1: Initial Clock State', 'yellow');
  const initialState = await getClockState();
  displayClockState(initialState, '');
  
  await sleep(1000);
  
  // Step 2: Introduce drift
  log('\n⚠️  Step 2: Introducing Clock Drift...', 'yellow');
  await introduceDrift();
  const driftedState = await getClockState();
  displayClockState(driftedState, '');
  
  log('   💡 Notice: Client nodes are out of sync with time server!', 'red');
  
  await sleep(1000);
  
  // Step 3: Synchronize with Cristian's
  log('\n🔄 Step 3: Running Cristian\'s Algorithm...', 'yellow');
  const result = await synchronizeClocks('cristian');
  
  log('\n📊 Cristian\'s Results:', 'green');
  log(`   Time Server: Node ${result.timeServer}`, 'cyan');
  log(`   Synchronized Nodes: ${result.syncResults.length}`, 'cyan');
  log(`   Max Drift After Sync: ${result.maxDrift.toFixed(2)}ms`, 'cyan');
  log(`   Status: ${result.synchronized ? '✅ SYNCHRONIZED' : '⚠️ NOT SYNCHRONIZED'}`, 
      result.synchronized ? 'green' : 'red');
  
  // Show sync details
  log('\n📝 Per-Node Synchronization:', 'cyan');
  result.syncResults.forEach(sync => {
    log(`   Node ${sync.nodeId}: RTT=${sync.RTT.toFixed(2)}ms, Adjustment=${sync.adjustment > 0 ? '+' : ''}${sync.adjustment.toFixed(2)}ms`, 'blue');
  });
  
  // Step 4: Show final state
  await sleep(500);
  const finalState = await getClockState();
  displayClockState(finalState, '\n🎯 Step 4: Final Clock State (After Synchronization)');
  
  log('\n✅ All nodes are now synchronized using Cristian\'s Algorithm!', 'green');
  log('═══════════════════════════════════════════════════════════\n', 'cyan');
}

async function compareAlgorithms() {
  log('\n═══════════════════════════════════════════════════════════', 'magenta');
  log('        📊 ALGORITHM COMPARISON', 'magenta');
  log('═══════════════════════════════════════════════════════════', 'magenta');
  
  log('\n┌─────────────────────┬──────────────────┬──────────────────┐', 'cyan');
  log('│ Feature             │ Berkeley         │ Cristian\'s       │', 'cyan');
  log('├─────────────────────┼──────────────────┼──────────────────┤', 'cyan');
  log('│ Time Server Role    │ Active (polls)   │ Passive (waits)  │', 'blue');
  log('│ Synchronization     │ All at once      │ One-by-one       │', 'blue');
  log('│ Network Messages    │ 2n messages      │ 2 per client     │', 'blue');
  log('│ Accuracy            │ Average-based    │ RTT compensation │', 'blue');
  log('│ Best For            │ Peer networks    │ Client-server    │', 'blue');
  log('│ Fault Tolerance     │ High             │ Medium           │', 'blue');
  log('└─────────────────────┴──────────────────┴──────────────────┘', 'cyan');
  
  log('\n💡 Key Differences:', 'yellow');
  log('   • Berkeley: Time server actively coordinates all nodes', 'blue');
  log('   • Cristian: Clients individually request sync from server', 'blue');
  log('   • Berkeley: Better for distributed systems with no clear hierarchy', 'blue');
  log('   • Cristian: Better for client-server architectures', 'blue');
  
  log('\n═══════════════════════════════════════════════════════════\n', 'magenta');
}

async function main() {
  const algorithm = process.argv[2] || 'both';
  
  try {
    if (algorithm === 'berkeley' || algorithm === 'both') {
      await demonstrateBerkeley();
      
      if (algorithm === 'both') {
        await sleep(2000);
      }
    }
    
    if (algorithm === 'cristian' || algorithm === 'both') {
      await demonstrateCristian();
    }
    
    if (algorithm === 'both') {
      await sleep(1000);
      await compareAlgorithms();
    }
    
  } catch (error) {
    log(`\n❌ Error: ${error.message}`, 'red');
    log('Make sure the server is running: npm start\n', 'yellow');
    process.exit(1);
  }
}

// Run the demo
if (require.main === module) {
  log('\n🕐 Clock Synchronization Demo', 'cyan');
  log('Usage: node scripts/test-clock-sync.js [berkeley|cristian|both]', 'yellow');
  log('Default: both\n', 'yellow');
  
  main()
    .then(() => process.exit(0))
    .catch(error => {
      log(`\n❌ Error: ${error.message}`, 'red');
      process.exit(1);
    });
}

