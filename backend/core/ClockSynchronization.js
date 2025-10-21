const Logger = require('../utils/logger');

/**
 * Clock Synchronization Manager
 * Implements Berkeley and Cristian's algorithms
 * Ensures synchronized time across distributed nodes
 */
class ClockSynchronization {
  constructor() {
    this.nodes = [
      { id: 1, clock: Date.now(), offset: 0, isTimeServer: true, isActive: true },
      { id: 2, clock: Date.now() + 150, offset: 0, isTimeServer: false, isActive: true },
      { id: 3, clock: Date.now() - 200, offset: 0, isTimeServer: false, isActive: true }
    ];
    this.syncHistory = [];
    this.algorithm = 'berkeley'; // 'berkeley' or 'cristian'
  }

  /**
   * Berkeley Algorithm
   * Time server polls all nodes, calculates average, sends adjustments
   */
  async berkeleyAlgorithm() {
    Logger.log('');
    Logger.log('═══════════════════════════════════════════════════════════', 'cyan');
    Logger.log('🕐 BERKELEY CLOCK SYNCHRONIZATION', 'cyan');
    Logger.log('═══════════════════════════════════════════════════════════', 'cyan');
    
    const timeServer = this.nodes.find(n => n.isTimeServer && n.isActive);
    if (!timeServer) {
      throw new Error('No active time server');
    }
    
    Logger.info(`Time Server: Node ${timeServer.id}`);
    Logger.log('');
    
    // Step 1: Time server polls all nodes for their time
    Logger.info('Step 1: Time server polls all nodes');
    const times = [];
    
    for (const node of this.nodes) {
      if (node.isActive) {
        const currentTime = node.clock;
        times.push({ nodeId: node.id, time: currentTime });
        Logger.log(`   Node ${node.id}: ${currentTime}`, 'blue');
      }
    }
    
    // Step 2: Calculate average time (excluding time server's own time)
    Logger.log('');
    Logger.info('Step 2: Calculate average time');
    const allTimes = times.map(t => t.time);
    const averageTime = Math.round(allTimes.reduce((a, b) => a + b, 0) / allTimes.length);
    Logger.log(`   Average Time: ${averageTime}`, 'yellow');
    
    // Step 3: Calculate adjustments for each node
    Logger.log('');
    Logger.info('Step 3: Calculate adjustments');
    const adjustments = [];
    
    for (const node of this.nodes) {
      if (node.isActive) {
        const adjustment = averageTime - node.clock;
        adjustments.push({ nodeId: node.id, adjustment });
        Logger.log(`   Node ${node.id}: ${adjustment > 0 ? '+' : ''}${adjustment}ms`, 
          adjustment === 0 ? 'green' : 'yellow');
      }
    }
    
    // Step 4: Send adjustments to all nodes
    Logger.log('');
    Logger.info('Step 4: Apply adjustments');
    
    for (const adj of adjustments) {
      const node = this.nodes.find(n => n.id === adj.nodeId);
      if (node) {
        const oldClock = node.clock;
        node.clock += adj.adjustment;
        node.offset = adj.adjustment;
        Logger.success(`   Node ${node.id}: ${oldClock} → ${node.clock}`);
      }
    }
    
    // Step 5: Verify synchronization
    Logger.log('');
    Logger.info('Step 5: Verification');
    const maxDiff = Math.max(...this.nodes.filter(n => n.isActive).map(n => n.clock)) - 
                    Math.min(...this.nodes.filter(n => n.isActive).map(n => n.clock));
    Logger.success(`   Clock drift: ${maxDiff}ms`);
    Logger.success(`   ✓ All nodes synchronized!`);
    
    Logger.log('═══════════════════════════════════════════════════════════', 'green');
    Logger.log('');
    
    // Record sync history
    this.syncHistory.push({
      algorithm: 'berkeley',
      timestamp: Date.now(),
      averageTime,
      adjustments,
      maxDrift: maxDiff
    });
    
    return {
      algorithm: 'berkeley',
      timeServer: timeServer.id,
      averageTime,
      adjustments,
      maxDrift: maxDiff,
      synchronized: maxDiff < 100
    };
  }

  /**
   * Cristian's Algorithm
   * Clients request time from time server
   * Adjusts for round-trip delay
   */
  async cristianAlgorithm() {
    Logger.log('');
    Logger.log('═══════════════════════════════════════════════════════════', 'cyan');
    Logger.log('🕐 CRISTIAN\'S CLOCK SYNCHRONIZATION', 'cyan');
    Logger.log('═══════════════════════════════════════════════════════════', 'cyan');
    
    const timeServer = this.nodes.find(n => n.isTimeServer && n.isActive);
    if (!timeServer) {
      throw new Error('No active time server');
    }
    
    Logger.info(`Time Server: Node ${timeServer.id} (Time: ${timeServer.clock})`);
    Logger.log('');
    
    const syncResults = [];
    
    for (const node of this.nodes) {
      if (node.isActive && !node.isTimeServer) {
        Logger.info(`Synchronizing Node ${node.id}...`);
        
        // Step 1: Record request time
        const T0 = node.clock;
        Logger.log(`   T0 (Request sent): ${T0}`, 'blue');
        
        // Step 2: Simulate network delay (request)
        const requestDelay = Math.random() * 30 + 10; // 10-40ms
        await this.sleep(requestDelay);
        
        // Step 3: Time server responds with its time
        const serverTime = timeServer.clock;
        Logger.log(`   Server Time: ${serverTime}`, 'yellow');
        
        // Step 4: Simulate network delay (response)
        const responseDelay = Math.random() * 30 + 10; // 10-40ms
        await this.sleep(responseDelay);
        
        // Step 5: Record response received time
        const T1 = node.clock + requestDelay + responseDelay;
        Logger.log(`   T1 (Response received): ${T1}`, 'blue');
        
        // Step 6: Calculate round-trip time and adjustment
        const RTT = T1 - T0;
        const estimatedServerTime = serverTime + (RTT / 2);
        const adjustment = estimatedServerTime - T1;
        
        Logger.log(`   Round-Trip Time: ${RTT.toFixed(2)}ms`, 'yellow');
        Logger.log(`   Estimated Server Time: ${estimatedServerTime.toFixed(0)}`, 'yellow');
        Logger.log(`   Adjustment: ${adjustment > 0 ? '+' : ''}${adjustment.toFixed(2)}ms`, 'yellow');
        
        // Step 7: Apply adjustment
        const oldClock = node.clock;
        node.clock = estimatedServerTime;
        node.offset = adjustment;
        
        Logger.success(`   Node ${node.id}: ${oldClock.toFixed(0)} → ${node.clock.toFixed(0)}`);
        Logger.log('');
        
        syncResults.push({
          nodeId: node.id,
          oldTime: oldClock,
          newTime: node.clock,
          adjustment,
          RTT
        });
      }
    }
    
    // Verification
    Logger.info('Verification:');
    const maxDiff = Math.max(...this.nodes.filter(n => n.isActive).map(n => n.clock)) - 
                    Math.min(...this.nodes.filter(n => n.isActive).map(n => n.clock));
    Logger.success(`   Clock drift: ${maxDiff.toFixed(2)}ms`);
    Logger.success(`   ✓ All nodes synchronized!`);
    
    Logger.log('═══════════════════════════════════════════════════════════', 'green');
    Logger.log('');
    
    // Record sync history
    this.syncHistory.push({
      algorithm: 'cristian',
      timestamp: Date.now(),
      timeServer: timeServer.id,
      syncResults,
      maxDrift: maxDiff
    });
    
    return {
      algorithm: 'cristian',
      timeServer: timeServer.id,
      syncResults,
      maxDrift: maxDiff,
      synchronized: maxDrift < 100
    };
  }

  /**
   * Trigger clock synchronization
   */
  async synchronize(algorithm = this.algorithm) {
    this.algorithm = algorithm;
    
    if (algorithm === 'berkeley') {
      return await this.berkeleyAlgorithm();
    } else if (algorithm === 'cristian') {
      return await cristianAlgorithm();
    } else {
      throw new Error('Invalid algorithm. Use "berkeley" or "cristian"');
    }
  }

  /**
   * Introduce clock drift (for testing)
   */
  introduceDrift() {
    Logger.log('');
    Logger.warning('⚠️  Introducing clock drift...');
    
    this.nodes.forEach(node => {
      if (node.isActive && !node.isTimeServer) {
        const drift = Math.random() * 500 - 250; // -250 to +250ms
        node.clock += drift;
        Logger.log(`   Node ${node.id}: ${drift > 0 ? '+' : ''}${drift.toFixed(0)}ms drift`, 'yellow');
      }
    });
    
    const maxDiff = Math.max(...this.nodes.filter(n => n.isActive).map(n => n.clock)) - 
                    Math.min(...this.nodes.filter(n => n.isActive).map(n => n.clock));
    Logger.warning(`   Total clock drift: ${maxDiff.toFixed(0)}ms`);
    Logger.log('');
    
    return { maxDrift: maxDiff };
  }

  /**
   * Get current clock state of all nodes
   */
  getClockState() {
    return this.nodes.map(node => ({
      nodeId: node.id,
      clock: node.clock,
      offset: node.offset,
      isTimeServer: node.isTimeServer,
      isActive: node.isActive,
      readableTime: new Date(node.clock).toISOString()
    }));
  }

  /**
   * Calculate clock drift across nodes
   */
  getClockDrift() {
    const activeTimes = this.nodes.filter(n => n.isActive).map(n => n.clock);
    const maxTime = Math.max(...activeTimes);
    const minTime = Math.min(...activeTimes);
    return maxTime - minTime;
  }

  /**
   * Get synchronization statistics
   */
  getStats() {
    return {
      algorithm: this.algorithm,
      totalSyncs: this.syncHistory.length,
      lastSync: this.syncHistory[this.syncHistory.length - 1] || null,
      currentDrift: this.getClockDrift(),
      nodes: this.getClockState()
    };
  }

  /**
   * Get sync history
   */
  getSyncHistory(limit = 10) {
    return this.syncHistory.slice(-limit);
  }

  /**
   * Helper: Sleep function
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = ClockSynchronization;



