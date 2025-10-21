const { v4: uuidv4 } = require('uuid');
const DB = require('../database/queries');
const Logger = require('../utils/logger');

class TransactionManager {
  constructor(lockManager, replicationManager, loadBalancer) {
    this.lockManager = lockManager;
    this.replicationManager = replicationManager;
    this.loadBalancer = loadBalancer;
    this.activeThreads = 0;
    this.maxThreads = parseInt(process.env.MAX_THREADS) || 50;
    this.queueSize = 0;
    this.totalTransactions = 0;
    this.successfulTransactions = 0;
    this.transactionTimes = [];
    this.startTime = Date.now();
  }

  async executeTransaction(transaction) {
    const startTime = Date.now();
    
    try {
      this.activeThreads++;
      this.totalTransactions++;
      
      Logger.info(`   Active Threads: ${this.activeThreads}/${this.maxThreads}`);
      
      const result = await this.processTransactionInThread(transaction);
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      this.transactionTimes.push(duration);
      
      Logger.info(`   Processing Time: ${duration}ms`);
      
      if (result.success) {
        this.successfulTransactions++;
      }
      
      return result;
    } catch (error) {
      Logger.error(`   Transaction error: ${error.message}`);
      return { success: false, message: error.message };
    } finally {
      this.activeThreads--;
    }
  }

  async processTransactionInThread(transaction) {
    return new Promise(async (resolve) => {
      try {
        const { sourceAccount, targetAccount, type, amount, transactionId } = transaction;
        
        // Step 1: Acquire locks (Two-Phase Locking)
        Logger.lock(`🔒 Acquiring locks...`);
        const locksToAcquire = [sourceAccount];
        if (targetAccount) {
          locksToAcquire.push(targetAccount);
        }
        
        // Sort to prevent deadlocks
        locksToAcquire.sort();
        
        // Acquire all locks
        const lockIds = [];
        for (const accountId of locksToAcquire) {
          const lockId = await this.lockManager.acquireLock(accountId, transactionId);
          lockIds.push({ accountId, lockId });
          Logger.success(`   ✓ Lock acquired on Account ${accountId}`);
        }
        
        try {
          // Step 2: Fetch account data from database
          const sourceAcct = await DB.getAccount(sourceAccount);
          
          if (!sourceAcct) {
            throw new Error('Source account not found');
          }
          
          // Step 3: Validate and execute transaction
          if (type === 'withdraw' || type === 'transfer') {
            if (sourceAcct.balance < amount) {
              throw new Error('Insufficient funds');
            }
          }
          
          Logger.info(`   💰 Executing ${type}...`);
          
          // Execute transaction
          let newSourceBalance = sourceAcct.balance;
          let newTargetBalance = null;
          
          switch (type) {
            case 'deposit':
              newSourceBalance = parseFloat(sourceAcct.balance) + parseFloat(amount);
              await DB.updateAccountBalance(sourceAccount, newSourceBalance);
              break;
              
            case 'withdraw':
              newSourceBalance = parseFloat(sourceAcct.balance) - parseFloat(amount);
              await DB.updateAccountBalance(sourceAccount, newSourceBalance);
              break;
              
            case 'transfer':
              const targetAcct = await DB.getAccount(targetAccount);
              if (!targetAcct) {
                throw new Error('Target account not found');
              }
              newSourceBalance = parseFloat(sourceAcct.balance) - parseFloat(amount);
              newTargetBalance = parseFloat(targetAcct.balance) + parseFloat(amount);
              
              await DB.updateAccountBalance(sourceAccount, newSourceBalance);
              await DB.updateAccountBalance(targetAccount, newTargetBalance);
              break;
              
            default:
              throw new Error('Invalid transaction type');
          }
          
          Logger.success(`   ✓ ${type} executed successfully`);
          
          // Step 4: Save transaction to database
          transaction.status = 'completed';
          await DB.createTransaction(transaction);
          await DB.incrementTransactionCount(sourceAccount);
          
          // Step 5: Replicate changes
          Logger.info(`   🔄 Replicating to ${this.replicationManager.getReplicationFactor()} nodes...`);
          await this.replicationManager.replicateTransaction(transaction);
          Logger.success(`   ✓ Replication complete`);
          
          // Step 6: Release locks
          Logger.lock(`🔓 Releasing locks...`);
          for (const { accountId, lockId } of lockIds) {
            await this.lockManager.releaseLock(accountId, lockId);
            Logger.success(`   ✓ Lock released on Account ${accountId}`);
          }
          
          resolve({ 
            success: true, 
            transaction: {
              ...transaction,
              status: 'completed'
            }
          });
          
        } catch (error) {
          // Rollback and release locks
          Logger.warning(`   ⚠️  Rolling back transaction...`);
          for (const { accountId, lockId } of lockIds) {
            await this.lockManager.releaseLock(accountId, lockId);
          }
          resolve({ success: false, message: error.message });
        }
        
      } catch (error) {
        resolve({ success: false, message: error.message });
      }
    });
  }

  async testConcurrentTransactions(accountNumber, count) {
    const promises = [];
    const successful = [];
    const failed = [];
    
    Logger.info(`   Launching ${count} concurrent threads...`);
    
    // Create multiple concurrent transactions
    for (let i = 0; i < count; i++) {
      const transaction = {
        transactionId: uuidv4(),
        sourceAccount: accountNumber,
        type: i % 2 === 0 ? 'deposit' : 'withdraw',
        amount: Math.floor(Math.random() * 100) + 10,
        timestamp: new Date().toISOString(),
        nodeId: this.loadBalancer.getNextNode(),
        lockType: '2PL',
        status: 'pending'
      };
      
      Logger.info(`   Thread ${i + 1}: ${transaction.type} $${transaction.amount}`);
      
      promises.push(
        this.executeTransaction(transaction)
          .then(result => {
            if (result.success) {
              successful.push(result.transaction);
            } else {
              failed.push({ transaction, error: result.message });
            }
          })
      );
    }
    
    // Wait for all transactions to complete
    await Promise.all(promises);
    
    return { successful, failed };
  }

  getActiveThreadCount() {
    return this.activeThreads;
  }

  getMaxThreads() {
    return this.maxThreads;
  }

  getQueueSize() {
    return this.queueSize;
  }

  getTransactionsPerSecond() {
    const uptimeSeconds = (Date.now() - this.startTime) / 1000;
    return uptimeSeconds > 0 ? (this.totalTransactions / uptimeSeconds).toFixed(2) : 0;
  }

  getAvgTransactionTime() {
    if (this.transactionTimes.length === 0) return 0;
    const sum = this.transactionTimes.reduce((a, b) => a + b, 0);
    return Math.round(sum / this.transactionTimes.length);
  }

  getSuccessRate() {
    if (this.totalTransactions === 0) return 100;
    return ((this.successfulTransactions / this.totalTransactions) * 100).toFixed(1);
  }

  getUptime() {
    const uptimeMs = Date.now() - this.startTime;
    const hours = Math.floor(uptimeMs / (1000 * 60 * 60));
    const minutes = Math.floor((uptimeMs % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((uptimeMs % (1000 * 60)) / 1000);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
}

module.exports = TransactionManager;
