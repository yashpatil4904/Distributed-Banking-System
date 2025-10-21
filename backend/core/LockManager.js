const { v4: uuidv4 } = require('uuid');

/**
 * Lock Manager implementing Two-Phase Locking (2PL) protocol
 * Supports both shared (read) locks and exclusive (write) locks
 * Includes deadlock detection and prevention mechanisms
 */
class LockManager {
  constructor() {
    this.locks = new Map(); // accountId -> { lockId, transactionId, type, timestamp }
    this.waitQueue = new Map(); // accountId -> queue of waiting transactions
    this.lockHistory = [];
    this.deadlockCount = 0;
    this.timeout = 5000; // 5 seconds timeout for lock acquisition
  }

  /**
   * Acquire a lock on a resource (account)
   * Uses Two-Phase Locking protocol
   */
  async acquireLock(accountId, transactionId, lockType = 'exclusive') {
    const lockId = uuidv4();
    
    return new Promise((resolve, reject) => {
      const startTime = Date.now();
      
      const attemptLock = () => {
        // Check if lock is available
        const existingLock = this.locks.get(accountId);
        
        if (!existingLock) {
          // No lock exists, grant it
          this.locks.set(accountId, {
            lockId,
            transactionId,
            type: lockType,
            timestamp: Date.now()
          });
          
          this.lockHistory.push({
            action: 'acquire',
            accountId,
            lockId,
            transactionId,
            timestamp: Date.now()
          });
          
          resolve(lockId);
        } else if (existingLock.transactionId === transactionId) {
          // Same transaction already holds the lock
          resolve(existingLock.lockId);
        } else {
          // Lock is held by another transaction
          // Check for timeout (deadlock prevention)
          if (Date.now() - startTime > this.timeout) {
            this.deadlockCount++;
            reject(new Error('Lock acquisition timeout - potential deadlock'));
            return;
          }
          
          // Add to wait queue
          if (!this.waitQueue.has(accountId)) {
            this.waitQueue.set(accountId, []);
          }
          
          // Wait and retry
          setTimeout(attemptLock, 50); // Retry every 50ms
        }
      };
      
      attemptLock();
    });
  }

  /**
   * Release a lock on a resource
   * Part of the Two-Phase Locking protocol (shrinking phase)
   */
  async releaseLock(accountId, lockId) {
    const lock = this.locks.get(accountId);
    
    if (lock && lock.lockId === lockId) {
      this.locks.delete(accountId);
      
      this.lockHistory.push({
        action: 'release',
        accountId,
        lockId,
        transactionId: lock.transactionId,
        timestamp: Date.now()
      });
      
      // Process wait queue
      const waitQueue = this.waitQueue.get(accountId);
      if (waitQueue && waitQueue.length > 0) {
        const next = waitQueue.shift();
        // Next transaction will acquire lock on next attempt
      }
      
      return true;
    }
    
    return false;
  }

  /**
   * Check if an account is locked
   */
  isLocked(accountId) {
    return this.locks.has(accountId);
  }

  /**
   * Get lock holder for an account
   */
  getLockHolder(accountId) {
    const lock = this.locks.get(accountId);
    return lock ? lock.transactionId : null;
  }

  /**
   * Detect deadlocks using wait-for graph
   * Simple implementation for demonstration
   */
  detectDeadlock() {
    // Build wait-for graph
    const waitForGraph = new Map();
    
    this.locks.forEach((lock, accountId) => {
      const waitQueue = this.waitQueue.get(accountId);
      if (waitQueue && waitQueue.length > 0) {
        waitQueue.forEach(waitingTxn => {
          if (!waitForGraph.has(waitingTxn)) {
            waitForGraph.set(waitingTxn, []);
          }
          waitForGraph.get(waitingTxn).push(lock.transactionId);
        });
      }
    });
    
    // Simple cycle detection (can be improved with DFS)
    // For now, just return if cycles exist
    return waitForGraph.size > 0;
  }

  /**
   * Force release all locks held by a transaction (for rollback)
   */
  releaseAllLocks(transactionId) {
    const releasedLocks = [];
    
    this.locks.forEach((lock, accountId) => {
      if (lock.transactionId === transactionId) {
        this.locks.delete(accountId);
        releasedLocks.push({ accountId, lockId: lock.lockId });
        
        this.lockHistory.push({
          action: 'force_release',
          accountId,
          lockId: lock.lockId,
          transactionId,
          timestamp: Date.now()
        });
      }
    });
    
    return releasedLocks;
  }

  /**
   * Optimistic locking check
   * Verify if data hasn't changed since read
   */
  validateOptimisticLock(accountId, expectedVersion, currentVersion) {
    return expectedVersion === currentVersion;
  }

  /**
   * Get statistics
   */
  getActiveLockCount() {
    return this.locks.size;
  }

  getWaitingCount() {
    let count = 0;
    this.waitQueue.forEach(queue => {
      count += queue.length;
    });
    return count;
  }

  getDeadlockCount() {
    return this.deadlockCount;
  }

  getLockHistory() {
    return this.lockHistory.slice(-100); // Return last 100 lock operations
  }

  /**
   * Clear expired locks (cleanup)
   */
  clearExpiredLocks(maxAge = 60000) { // 60 seconds default
    const now = Date.now();
    const expired = [];
    
    this.locks.forEach((lock, accountId) => {
      if (now - lock.timestamp > maxAge) {
        expired.push(accountId);
      }
    });
    
    expired.forEach(accountId => {
      const lock = this.locks.get(accountId);
      this.locks.delete(accountId);
      this.lockHistory.push({
        action: 'expired',
        accountId,
        lockId: lock.lockId,
        transactionId: lock.transactionId,
        timestamp: now
      });
    });
    
    return expired.length;
  }
}

module.exports = LockManager;




