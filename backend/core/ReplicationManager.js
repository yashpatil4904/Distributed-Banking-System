/**
 * Replication Manager for distributed data consistency
 * Implements synchronous replication with quorum-based consistency
 * Supports primary-backup replication model
 */
class ReplicationManager {
  constructor() {
    this.replicationFactor = 3; // Number of replicas
    this.replicas = new Map(); // accountId -> [replica nodes]
    this.replicationLog = [];
    this.pendingReplications = [];
    this.syncStatus = 'In Sync';
    
    // Simulated replica nodes
    this.nodes = [
      { id: 1, status: 'active', location: 'US-East', replicas: [] },
      { id: 2, status: 'active', location: 'US-West', replicas: [] },
      { id: 3, status: 'active', location: 'EU-West', replicas: [] }
    ];
  }

  /**
   * Replicate transaction to all replica nodes
   * Uses synchronous replication for strong consistency
   */
  async replicateTransaction(transaction) {
    const { sourceAccount, targetAccount } = transaction;
    const accountsToReplicate = [sourceAccount];
    
    if (targetAccount) {
      accountsToReplicate.push(targetAccount);
    }
    
    const replicationPromises = [];
    
    for (const accountId of accountsToReplicate) {
      // Replicate to all nodes
      for (const node of this.nodes) {
        if (node.status === 'active') {
          replicationPromises.push(
            this.replicateToNode(node.id, accountId, transaction)
          );
        }
      }
    }
    
    try {
      // Wait for quorum (majority) of replicas
      const results = await Promise.allSettled(replicationPromises);
      const successful = results.filter(r => r.status === 'fulfilled').length;
      const required = Math.ceil(this.nodes.length / 2); // Quorum
      
      if (successful >= required) {
        this.syncStatus = 'In Sync';
        return { success: true, replicated: successful };
      } else {
        this.syncStatus = 'Out of Sync';
        return { success: false, message: 'Replication quorum not reached' };
      }
    } catch (error) {
      this.syncStatus = 'Error';
      throw error;
    }
  }

  /**
   * Replicate data to a specific node
   */
  async replicateToNode(nodeId, accountId, transaction) {
    return new Promise((resolve, reject) => {
      // Simulate network latency
      const latency = Math.random() * 50 + 10; // 10-60ms
      
      setTimeout(() => {
        try {
          const node = this.nodes.find(n => n.id === nodeId);
          if (!node) {
            reject(new Error(`Node ${nodeId} not found`));
            return;
          }
          
          // Store replica reference
          if (!node.replicas.includes(accountId)) {
            node.replicas.push(accountId);
          }
          
          // Log replication
          this.replicationLog.push({
            nodeId,
            accountId,
            transactionId: transaction.transactionId,
            timestamp: Date.now(),
            status: 'success'
          });
          
          resolve({ nodeId, success: true });
        } catch (error) {
          this.replicationLog.push({
            nodeId,
            accountId,
            transactionId: transaction.transactionId,
            timestamp: Date.now(),
            status: 'failed',
            error: error.message
          });
          reject(error);
        }
      }, latency);
    });
  }

  /**
   * Check consistency across replicas
   */
  async checkConsistency(accountId) {
    const replicas = [];
    
    for (const node of this.nodes) {
      if (node.replicas.includes(accountId)) {
        replicas.push(node);
      }
    }
    
    // In a real system, would compare data across replicas
    // For simulation, assume consistent if replicated to majority
    const isConsistent = replicas.length >= Math.ceil(this.nodes.length / 2);
    
    return {
      accountId,
      isConsistent,
      replicaCount: replicas.length,
      requiredCount: Math.ceil(this.nodes.length / 2)
    };
  }

  /**
   * Handle node failure and re-replication
   */
  async handleNodeFailure(nodeId) {
    const node = this.nodes.find(n => n.id === nodeId);
    if (node) {
      node.status = 'inactive';
      
      // Mark affected accounts for re-replication
      const affectedAccounts = [...node.replicas];
      this.pendingReplications.push(...affectedAccounts);
      
      this.syncStatus = 'Re-syncing';
      
      return {
        nodeId,
        affectedAccounts: affectedAccounts.length,
        status: 'failure_handled'
      };
    }
    
    return { error: 'Node not found' };
  }

  /**
   * Recover failed node
   */
  async recoverNode(nodeId) {
    const node = this.nodes.find(n => n.id === nodeId);
    if (node) {
      node.status = 'active';
      
      // Re-sync pending replications
      // In production, this would involve data transfer
      this.syncStatus = 'In Sync';
      
      return {
        nodeId,
        status: 'recovered'
      };
    }
    
    return { error: 'Node not found' };
  }

  /**
   * Get replication status for an account
   */
  getReplicationStatus(accountId) {
    const replicatedNodes = this.nodes.filter(
      node => node.replicas.includes(accountId)
    );
    
    return {
      accountId,
      replicatedNodes: replicatedNodes.length,
      nodes: replicatedNodes.map(n => ({
        id: n.id,
        location: n.location,
        status: n.status
      }))
    };
  }

  /**
   * Statistics and monitoring
   */
  getReplicationFactor() {
    return this.replicationFactor;
  }

  getSyncStatus() {
    return this.syncStatus;
  }

  getPendingCount() {
    return this.pendingReplications.length;
  }

  getActiveNodes() {
    return this.nodes.filter(n => n.status === 'active');
  }

  getReplicationLog(limit = 100) {
    return this.replicationLog.slice(-limit);
  }

  /**
   * Read repair mechanism
   * Ensures consistency when reading data
   */
  async readRepair(accountId) {
    const consistency = await this.checkConsistency(accountId);
    
    if (!consistency.isConsistent) {
      // Trigger repair
      const dummyTransaction = {
        transactionId: 'repair-' + Date.now(),
        sourceAccount: accountId,
        type: 'repair'
      };
      
      await this.replicateTransaction(dummyTransaction);
      return { repaired: true };
    }
    
    return { repaired: false };
  }
}

module.exports = ReplicationManager;


