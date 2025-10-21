const Logger = require('../utils/logger');

/**
 * Election Manager implementing Bully and Ring election algorithms
 * Handles leader election in distributed systems
 */
class ElectionManager {
  constructor() {
    this.algorithm = 'bully'; // 'bully' or 'ring'
    this.leaderId = 1; // Current leader node ID
    this.nodes = [
      { id: 1, priority: 1, isActive: true, isLeader: true },
      { id: 2, priority: 2, isActive: true, isLeader: false },
      { id: 3, priority: 3, isActive: true, isLeader: false }
    ];
    this.electionsCount = 0;
    this.lastElectionTime = null;
    this.electionHistory = [];
  }

  /**
   * Trigger a new leader election
   */
  triggerElection(algorithm = this.algorithm) {
    this.algorithm = algorithm;
    this.electionsCount++;
    
    Logger.log('');
    Logger.log(`🗳️  Starting ${algorithm.toUpperCase()} election...`, 'yellow');
    
    let result;
    if (algorithm === 'bully') {
      result = this.bullyElection();
    } else if (algorithm === 'ring') {
      result = this.ringElection();
    } else {
      throw new Error('Invalid election algorithm');
    }
    
    this.lastElectionTime = new Date().toISOString();
    this.electionHistory.push({
      algorithm,
      winner: result.leaderId,
      timestamp: this.lastElectionTime,
      participants: result.participants
    });
    
    Logger.success(`✅ Election complete! Node ${result.leaderId} is the new leader`);
    Logger.log('');
    
    return result;
  }

  /**
   * Bully Algorithm
   * Higher priority nodes bully lower priority nodes
   * Node with highest ID becomes leader
   */
  bullyElection() {
    const activeNodes = this.nodes.filter(n => n.isActive);
    
    if (activeNodes.length === 0) {
      throw new Error('No active nodes for election');
    }
    
    Logger.log('📢 Bully Algorithm Steps:', 'cyan');
    
    // Step 1: Each node announces to higher priority nodes
    const messages = [];
    activeNodes.forEach(node => {
      const higherNodes = activeNodes.filter(n => n.priority > node.priority);
      if (higherNodes.length > 0) {
        Logger.log(`   Node ${node.id} sends ELECTION to nodes: ${higherNodes.map(n => n.id).join(', ')}`, 'blue');
        messages.push({
          from: node.id,
          to: higherNodes.map(n => n.id),
          type: 'ELECTION'
        });
      }
    });
    
    // Step 2: Higher nodes respond with OK
    const responses = [];
    messages.forEach(msg => {
      msg.to.forEach(toNodeId => {
        const toNode = activeNodes.find(n => n.id === toNodeId);
        if (toNode) {
          Logger.log(`   Node ${toNodeId} responds OK to Node ${msg.from}`, 'blue');
          responses.push({
            from: toNodeId,
            to: msg.from,
            type: 'OK'
          });
        }
      });
    });
    
    // Step 3: Node with highest priority wins
    const winner = activeNodes.reduce((max, node) => 
      node.priority > max.priority ? node : max
    );
    
    Logger.log(`   Node ${winner.id} has highest priority (${winner.priority})`, 'yellow');
    Logger.log(`   Node ${winner.id} announces COORDINATOR`, 'green');
    
    // Update leader
    this.nodes.forEach(node => {
      node.isLeader = (node.id === winner.id);
    });
    this.leaderId = winner.id;
    
    return {
      algorithm: 'bully',
      leaderId: winner.id,
      participants: activeNodes.map(n => n.id),
      messages: messages.length + responses.length + 1, // +1 for coordinator message
      steps: [
        'Nodes send ELECTION to higher priority nodes',
        'Higher nodes respond with OK',
        'Highest priority node announces COORDINATOR'
      ]
    };
  }

  /**
   * Ring Algorithm
   * Election message passes in a ring
   * Node with highest ID becomes leader
   */
  ringElection() {
    const activeNodes = this.nodes.filter(n => n.isActive).sort((a, b) => a.id - b.id);
    
    if (activeNodes.length === 0) {
      throw new Error('No active nodes for election');
    }
    
    Logger.log('📢 Ring Algorithm Steps:', 'cyan');
    
    // Simulate ring topology
    const ring = [...activeNodes];
    const initiator = ring[Math.floor(Math.random() * ring.length)];
    
    Logger.log(`   Node ${initiator.id} initiates election`, 'blue');
    
    // Step 1: Pass election message around the ring
    const electionList = [initiator.id];
    let currentIndex = ring.indexOf(initiator);
    
    Logger.log(`   Election message starts at Node ${initiator.id}`, 'blue');
    
    // Pass message to each node in ring
    for (let i = 0; i < ring.length - 1; i++) {
      currentIndex = (currentIndex + 1) % ring.length;
      const currentNode = ring[currentIndex];
      electionList.push(currentNode.id);
      Logger.log(`   Election message reaches Node ${currentNode.id}, list: [${electionList.join(', ')}]`, 'blue');
    }
    
    // Step 2: Message returns to initiator with all IDs
    Logger.log(`   Election message completes ring, returns to Node ${initiator.id}`, 'yellow');
    
    // Step 3: Determine leader (highest ID)
    const winnerId = Math.max(...electionList);
    const winner = ring.find(n => n.id === winnerId);
    
    Logger.log(`   Node ${winnerId} has highest ID`, 'yellow');
    
    // Step 4: Leader announcement
    Logger.log(`   Coordinator message circulates announcing Node ${winnerId} as leader`, 'green');
    
    // Update leader
    this.nodes.forEach(node => {
      node.isLeader = (node.id === winnerId);
    });
    this.leaderId = winnerId;
    
    return {
      algorithm: 'ring',
      leaderId: winnerId,
      participants: activeNodes.map(n => n.id),
      ringOrder: electionList,
      messages: ring.length * 2, // Election pass + Coordinator pass
      steps: [
        'Initiator starts election message',
        'Message passes around ring collecting IDs',
        'Message returns to initiator',
        'Highest ID is elected',
        'Coordinator message announces leader'
      ]
    };
  }

  /**
   * Simulate node failure
   */
  simulateNodeFailure(nodeId) {
    const node = this.nodes.find(n => n.id === nodeId);
    if (node) {
      node.isActive = false;
      
      Logger.warning(`⚠️  Node ${nodeId} failed`);
      
      // If leader failed, trigger election
      if (node.isLeader) {
        Logger.warning('⚠️  Leader failed! Triggering election...');
        return this.triggerElection();
      }
      
      return { nodeId, status: 'failed', electionTriggered: false };
    }
    
    return { error: 'Node not found' };
  }

  /**
   * Recover failed node
   */
  recoverNode(nodeId) {
    const node = this.nodes.find(n => n.id === nodeId);
    if (node) {
      node.isActive = true;
      Logger.success(`✅ Node ${nodeId} recovered`);
      
      // Node may want to trigger election if it has higher priority
      if (this.algorithm === 'bully' && node.priority > this.getLeaderPriority()) {
        Logger.info(`Node ${nodeId} has higher priority than current leader`);
        return this.triggerElection('bully');
      }
      
      return { nodeId, status: 'recovered' };
    }
    
    return { error: 'Node not found' };
  }

  /**
   * Get current leader information
   */
  getLeader() {
    const leader = this.nodes.find(n => n.isLeader);
    return leader || null;
  }

  getLeaderId() {
    return this.leaderId;
  }

  getLeaderPriority() {
    const leader = this.getLeader();
    return leader ? leader.priority : 0;
  }

  /**
   * Get election statistics
   */
  getAlgorithm() {
    return this.algorithm;
  }

  getElectionsCount() {
    return this.electionsCount;
  }

  getLastElectionTime() {
    return this.lastElectionTime;
  }

  getElectionHistory() {
    return this.electionHistory;
  }

  getNodes() {
    return this.nodes.map(n => ({ ...n }));
  }

  /**
   * Compare election algorithms
   */
  compareAlgorithms() {
    const activeNodes = this.nodes.filter(n => n.isActive);
    
    // Run both algorithms (simulation)
    const bullyMessages = this.calculateBullyMessages(activeNodes);
    const ringMessages = activeNodes.length * 2; // One pass each way
    
    return {
      bully: {
        algorithm: 'Bully',
        messages: bullyMessages,
        complexity: 'O(n²)',
        advantages: ['Fast convergence', 'Works with partial failures'],
        disadvantages: ['High message overhead', 'Aggressive takeover']
      },
      ring: {
        algorithm: 'Ring',
        messages: ringMessages,
        complexity: 'O(n)',
        advantages: ['Lower message overhead', 'Fair election'],
        disadvantages: ['Slower convergence', 'Ring must be maintained']
      }
    };
  }

  calculateBullyMessages(nodes) {
    let messages = 0;
    nodes.forEach(node => {
      const higherNodes = nodes.filter(n => n.priority > node.priority);
      messages += higherNodes.length * 2; // ELECTION + OK
    });
    messages += nodes.length; // COORDINATOR broadcast
    return messages;
  }
}

module.exports = ElectionManager;




