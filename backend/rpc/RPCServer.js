const net = require('net');
const { v4: uuidv4 } = require('uuid');

/**
 * RPC (Remote Procedure Call) Server
 * Enables distributed communication between nodes
 * Implements a simple JSON-RPC protocol
 */
class RPCServer {
  constructor(transactionManager, loadBalancer) {
    this.transactionManager = transactionManager;
    this.loadBalancer = loadBalancer;
    this.server = null;
    this.connections = new Map();
    this.requestCount = 0;
    this.methods = this.registerMethods();
  }

  /**
   * Register available RPC methods
   */
  registerMethods() {
    return {
      // Transaction operations
      'transaction.execute': this.executeTransaction.bind(this),
      'transaction.validate': this.validateTransaction.bind(this),
      'transaction.status': this.getTransactionStatus.bind(this),
      
      // Account operations
      'account.getBalance': this.getAccountBalance.bind(this),
      'account.lock': this.lockAccount.bind(this),
      'account.unlock': this.unlockAccount.bind(this),
      
      // System operations
      'system.ping': this.ping.bind(this),
      'system.status': this.getSystemStatus.bind(this),
      'system.stats': this.getStatistics.bind(this),
      
      // Replication operations
      'replica.sync': this.syncReplica.bind(this),
      'replica.update': this.updateReplica.bind(this)
    };
  }

  /**
   * Start RPC server
   */
  start(port = 5001) {
    this.server = net.createServer((socket) => {
      const connectionId = uuidv4();
      this.connections.set(connectionId, socket);
      
      console.log(`🔗 RPC client connected: ${connectionId}`);
      
      socket.on('data', (data) => {
        this.handleRequest(data, socket);
      });
      
      socket.on('end', () => {
        this.connections.delete(connectionId);
        console.log(`🔌 RPC client disconnected: ${connectionId}`);
      });
      
      socket.on('error', (err) => {
        console.error(`❌ RPC socket error:`, err.message);
        this.connections.delete(connectionId);
      });
    });
    
    this.server.listen(port, () => {
      console.log(`✅ RPC Server listening on port ${port}`);
    });
    
    this.server.on('error', (err) => {
      console.error(`❌ RPC Server error:`, err);
    });
  }

  /**
   * Handle incoming RPC request
   */
  async handleRequest(data, socket) {
    try {
      const request = JSON.parse(data.toString());
      this.requestCount++;
      
      console.log(`📨 RPC Request: ${request.method} (ID: ${request.id})`);
      
      // Validate request
      if (!request.method || !request.id) {
        throw new Error('Invalid RPC request format');
      }
      
      // Find and execute method
      const method = this.methods[request.method];
      if (!method) {
        throw new Error(`Method not found: ${request.method}`);
      }
      
      const result = await method(request.params || {});
      
      // Send response
      const response = {
        jsonrpc: '2.0',
        id: request.id,
        result
      };
      
      socket.write(JSON.stringify(response) + '\n');
      console.log(`📤 RPC Response sent (ID: ${request.id})`);
      
    } catch (error) {
      console.error('❌ RPC Error:', error.message);
      
      const errorResponse = {
        jsonrpc: '2.0',
        id: data.id || null,
        error: {
          code: -32603,
          message: error.message
        }
      };
      
      socket.write(JSON.stringify(errorResponse) + '\n');
    }
  }

  /**
   * RPC Method: Execute transaction
   */
  async executeTransaction(params) {
    const { sourceAccount, targetAccount, type, amount } = params;
    
    // Simulate transaction execution
    return {
      success: true,
      transactionId: uuidv4(),
      timestamp: new Date().toISOString(),
      message: 'Transaction executed via RPC'
    };
  }

  /**
   * RPC Method: Validate transaction
   */
  async validateTransaction(params) {
    const { transactionId, sourceAccount, amount } = params;
    
    // Perform validation checks
    const isValid = amount > 0 && sourceAccount && transactionId;
    
    return {
      valid: isValid,
      transactionId,
      checks: {
        hasAmount: amount > 0,
        hasAccount: !!sourceAccount,
        hasId: !!transactionId
      }
    };
  }

  /**
   * RPC Method: Get transaction status
   */
  async getTransactionStatus(params) {
    const { transactionId } = params;
    
    return {
      transactionId,
      status: 'completed',
      timestamp: new Date().toISOString()
    };
  }

  /**
   * RPC Method: Get account balance
   */
  async getAccountBalance(params) {
    const { accountNumber } = params;
    
    return {
      accountNumber,
      balance: 5000, // Simulated
      currency: 'USD',
      timestamp: new Date().toISOString()
    };
  }

  /**
   * RPC Method: Lock account
   */
  async lockAccount(params) {
    const { accountNumber, transactionId } = params;
    
    return {
      locked: true,
      accountNumber,
      lockId: uuidv4(),
      transactionId,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * RPC Method: Unlock account
   */
  async unlockAccount(params) {
    const { accountNumber, lockId } = params;
    
    return {
      unlocked: true,
      accountNumber,
      lockId,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * RPC Method: Ping (health check)
   */
  async ping(params) {
    return {
      status: 'alive',
      timestamp: new Date().toISOString(),
      message: 'pong'
    };
  }

  /**
   * RPC Method: Get system status
   */
  async getSystemStatus(params) {
    return {
      status: 'healthy',
      nodes: this.loadBalancer ? this.loadBalancer.getActiveNodeCount() : 0,
      activeConnections: this.connections.size,
      requestCount: this.requestCount,
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    };
  }

  /**
   * RPC Method: Get statistics
   */
  async getStatistics(params) {
    return {
      totalRequests: this.requestCount,
      activeConnections: this.connections.size,
      availableMethods: Object.keys(this.methods).length,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * RPC Method: Sync replica
   */
  async syncReplica(params) {
    const { replicaId, data } = params;
    
    return {
      synced: true,
      replicaId,
      recordCount: data ? data.length : 0,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * RPC Method: Update replica
   */
  async updateReplica(params) {
    const { replicaId, updates } = params;
    
    return {
      updated: true,
      replicaId,
      updateCount: updates ? updates.length : 0,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Stop RPC server
   */
  stop() {
    if (this.server) {
      this.connections.forEach(socket => socket.end());
      this.server.close(() => {
        console.log('🛑 RPC Server stopped');
      });
    }
  }

  /**
   * Get server statistics
   */
  getStats() {
    return {
      activeConnections: this.connections.size,
      totalRequests: this.requestCount,
      availableMethods: Object.keys(this.methods).length
    };
  }
}

module.exports = RPCServer;




