/**
 * Load Balancer for distributing requests across nodes
 * Implements multiple load balancing algorithms
 */
class LoadBalancer {
  constructor() {
    this.algorithm = 'round-robin'; // Can be: round-robin, least-connections, weighted
    this.currentIndex = 0;
    this.totalRequests = 0;
    this.responseTimes = [];
    
    // Simulated distributed nodes
    this.nodes = [
      {
        id: 1,
        host: 'node1.bank.local',
        port: 5001,
        weight: 1,
        isActive: true,
        load: 0,
        requestCount: 0,
        activeConnections: 0,
        avgResponseTime: 0,
        isLeader: true
      },
      {
        id: 2,
        host: 'node2.bank.local',
        port: 5002,
        weight: 1,
        isActive: true,
        load: 0,
        requestCount: 0,
        activeConnections: 0,
        avgResponseTime: 0,
        isLeader: false
      },
      {
        id: 3,
        host: 'node3.bank.local',
        port: 5003,
        weight: 1,
        isActive: true,
        load: 0,
        requestCount: 0,
        activeConnections: 0,
        avgResponseTime: 0,
        isLeader: false
      }
    ];
  }

  /**
   * Get next node using configured algorithm
   */
  getNextNode() {
    this.totalRequests++;
    
    switch (this.algorithm) {
      case 'round-robin':
        return this.roundRobin();
      case 'least-connections':
        return this.leastConnections();
      case 'weighted':
        return this.weightedRoundRobin();
      default:
        return this.roundRobin();
    }
  }

  /**
   * Round Robin Algorithm
   * Distributes requests evenly across all nodes
   */
  roundRobin() {
    const activeNodes = this.nodes.filter(n => n.isActive);
    if (activeNodes.length === 0) {
      throw new Error('No active nodes available');
    }
    
    const node = activeNodes[this.currentIndex % activeNodes.length];
    this.currentIndex++;
    
    // Update node statistics
    node.requestCount++;
    node.activeConnections++;
    node.load = (node.activeConnections / 10) * 100; // Simulate load percentage
    
    // Simulate request completion (decrease connection after some time)
    setTimeout(() => {
      if (node.activeConnections > 0) {
        node.activeConnections--;
      }
      node.load = (node.activeConnections / 10) * 100;
    }, Math.random() * 1000 + 500); // 500-1500ms
    
    return node.id;
  }

  /**
   * Least Connections Algorithm
   * Routes to node with fewest active connections
   */
  leastConnections() {
    const activeNodes = this.nodes.filter(n => n.isActive);
    if (activeNodes.length === 0) {
      throw new Error('No active nodes available');
    }
    
    // Find node with least connections
    const node = activeNodes.reduce((min, current) => 
      current.activeConnections < min.activeConnections ? current : min
    );
    
    node.requestCount++;
    node.activeConnections++;
    node.load = (node.activeConnections / 10) * 100;
    
    setTimeout(() => {
      if (node.activeConnections > 0) {
        node.activeConnections--;
      }
      node.load = (node.activeConnections / 10) * 100;
    }, Math.random() * 1000 + 500);
    
    return node.id;
  }

  /**
   * Weighted Round Robin
   * Distributes based on node weights (capacity)
   */
  weightedRoundRobin() {
    const activeNodes = this.nodes.filter(n => n.isActive);
    if (activeNodes.length === 0) {
      throw new Error('No active nodes available');
    }
    
    // Calculate total weight
    const totalWeight = activeNodes.reduce((sum, node) => sum + node.weight, 0);
    
    // Select node based on weight
    let random = Math.random() * totalWeight;
    let selectedNode = activeNodes[0];
    
    for (const node of activeNodes) {
      random -= node.weight;
      if (random <= 0) {
        selectedNode = node;
        break;
      }
    }
    
    selectedNode.requestCount++;
    selectedNode.activeConnections++;
    selectedNode.load = (selectedNode.activeConnections / 10) * 100;
    
    setTimeout(() => {
      if (selectedNode.activeConnections > 0) {
        selectedNode.activeConnections--;
      }
      selectedNode.load = (selectedNode.activeConnections / 10) * 100;
    }, Math.random() * 1000 + 500);
    
    return selectedNode.id;
  }

  /**
   * Health check for nodes
   */
  async healthCheck() {
    const results = [];
    
    for (const node of this.nodes) {
      // Simulate health check
      const isHealthy = Math.random() > 0.05; // 95% uptime
      
      if (!isHealthy && node.isActive) {
        node.isActive = false;
        console.log(`⚠️  Node ${node.id} failed health check`);
      } else if (isHealthy && !node.isActive) {
        node.isActive = true;
        console.log(`✅ Node ${node.id} recovered`);
      }
      
      results.push({
        nodeId: node.id,
        isHealthy,
        load: node.load,
        activeConnections: node.activeConnections
      });
    }
    
    return results;
  }

  /**
   * Add a new node to the cluster
   */
  addNode(host, port, weight = 1) {
    const newNode = {
      id: this.nodes.length + 1,
      host,
      port,
      weight,
      isActive: true,
      load: 0,
      requestCount: 0,
      activeConnections: 0,
      avgResponseTime: 0,
      isLeader: false
    };
    
    this.nodes.push(newNode);
    return newNode;
  }

  /**
   * Remove a node from the cluster
   */
  removeNode(nodeId) {
    const index = this.nodes.findIndex(n => n.id === nodeId);
    if (index !== -1) {
      this.nodes.splice(index, 1);
      return true;
    }
    return false;
  }

  /**
   * Set load balancing algorithm
   */
  setAlgorithm(algorithm) {
    const validAlgorithms = ['round-robin', 'least-connections', 'weighted'];
    if (validAlgorithms.includes(algorithm)) {
      this.algorithm = algorithm;
      return true;
    }
    return false;
  }

  /**
   * Record response time for monitoring
   */
  recordResponseTime(nodeId, responseTime) {
    const node = this.nodes.find(n => n.id === nodeId);
    if (node) {
      // Update node's average response time
      const currentAvg = node.avgResponseTime || 0;
      node.avgResponseTime = (currentAvg + responseTime) / 2;
      
      this.responseTimes.push(responseTime);
      if (this.responseTimes.length > 1000) {
        this.responseTimes.shift(); // Keep last 1000 samples
      }
    }
  }

  /**
   * Get statistics
   */
  getNodes() {
    return this.nodes.map(node => ({ ...node }));
  }

  getAlgorithm() {
    return this.algorithm;
  }

  getTotalRequests() {
    return this.totalRequests;
  }

  getAvgResponseTime() {
    if (this.responseTimes.length === 0) return 0;
    const sum = this.responseTimes.reduce((a, b) => a + b, 0);
    return Math.round(sum / this.responseTimes.length);
  }

  getNodeById(nodeId) {
    return this.nodes.find(n => n.id === nodeId);
  }

  getActiveNodeCount() {
    return this.nodes.filter(n => n.isActive).length;
  }

  /**
   * Get load distribution statistics
   */
  getLoadDistribution() {
    const totalRequests = this.nodes.reduce((sum, node) => sum + node.requestCount, 0);
    
    return this.nodes.map(node => ({
      nodeId: node.id,
      requestCount: node.requestCount,
      percentage: totalRequests > 0 ? ((node.requestCount / totalRequests) * 100).toFixed(2) : 0,
      load: node.load,
      isActive: node.isActive
    }));
  }
}

module.exports = LoadBalancer;




