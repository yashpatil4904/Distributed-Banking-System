const supabase = require('./supabase');
const Logger = require('../utils/logger');

class DatabaseQueries {
  // Account operations
  static async getAccount(accountNumber) {
    try {
      const { data, error } = await supabase
        .from('accounts')
        .select('*')
        .eq('account_number', accountNumber)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      Logger.error(`Database error getting account ${accountNumber}: ${error.message}`);
      throw error;
    }
  }

  static async getAllAccounts() {
    try {
      const { data, error } = await supabase
        .from('accounts')
        .select('*')
        .order('account_number');

      if (error) throw error;
      return data || [];
    } catch (error) {
      Logger.error(`Database error getting all accounts: ${error.message}`);
      throw error;
    }
  }

  static async createAccount(accountNumber, name, pin, initialBalance = 0) {
    try {
      const { data, error} = await supabase
        .from('accounts')
        .insert({
          account_number: accountNumber,
          name: name,
          pin: pin,
          balance: initialBalance,
          primary_node: 1,
          created_at: new Date().toISOString(),
          last_sync: new Date().toISOString()
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      Logger.error(`Database error creating account ${accountNumber}: ${error.message}`);
      throw error;
    }
  }

  static async updateAccountBalance(accountNumber, newBalance) {
    try {
      const { data, error } = await supabase
        .from('accounts')
        .update({ 
          balance: newBalance,
          last_sync: new Date().toISOString()
        })
        .eq('account_number', accountNumber)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      Logger.error(`Database error updating balance for ${accountNumber}: ${error.message}`);
      throw error;
    }
  }

  static async incrementTransactionCount(accountNumber) {
    try {
      const { error } = await supabase.rpc('increment_transaction_count', {
        acc_number: accountNumber
      });

      if (error) {
        // Fallback if function doesn't exist
        const account = await this.getAccount(accountNumber);
        await supabase
          .from('accounts')
          .update({ total_transactions: (account.total_transactions || 0) + 1 })
          .eq('account_number', accountNumber);
      }
    } catch (error) {
      Logger.error(`Error incrementing transaction count: ${error.message}`);
    }
  }

  // Transaction operations
  static async createTransaction(transaction) {
    try {
      const { data, error } = await supabase
        .from('transactions')
        .insert([{
          transaction_id: transaction.transactionId,
          source_account: transaction.sourceAccount,
          target_account: transaction.targetAccount,
          type: transaction.type,
          amount: transaction.amount,
          status: transaction.status || 'completed',
          node_id: transaction.nodeId,
          lock_type: transaction.lockType || '2PL',
          timestamp: transaction.timestamp
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      Logger.error(`Database error creating transaction: ${error.message}`);
      throw error;
    }
  }

  static async getTransactionsByAccount(accountNumber) {
    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .or(`source_account.eq.${accountNumber},target_account.eq.${accountNumber}`)
        .order('timestamp', { ascending: false })
        .limit(100);

      if (error) throw error;
      return data || [];
    } catch (error) {
      Logger.error(`Database error getting transactions: ${error.message}`);
      throw error;
    }
  }

  static async getAllTransactions() {
    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .order('timestamp', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      Logger.error(`Database error getting all transactions: ${error.message}`);
      throw error;
    }
  }

  // System logs
  static async createLog(logType, message, details = null, nodeId = null) {
    try {
      await supabase
        .from('system_logs')
        .insert([{
          log_type: logType,
          message,
          details,
          node_id: nodeId
        }]);
    } catch (error) {
      // Don't throw, just log to console
      console.error(`Failed to create log: ${error.message}`);
    }
  }

  // Lock operations
  static async createLock(lockId, accountNumber, transactionId, lockType = 'exclusive') {
    try {
      const expiresAt = new Date(Date.now() + 5000); // 5 second expiry
      
      const { data, error } = await supabase
        .from('active_locks')
        .insert([{
          lock_id: lockId,
          account_number: accountNumber,
          transaction_id: transactionId,
          lock_type: lockType,
          expires_at: expiresAt.toISOString()
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      Logger.error(`Database error creating lock: ${error.message}`);
      throw error;
    }
  }

  static async deleteLock(lockId) {
    try {
      await supabase
        .from('active_locks')
        .delete()
        .eq('lock_id', lockId);
    } catch (error) {
      Logger.error(`Database error deleting lock: ${error.message}`);
    }
  }

  static async getActiveLocks() {
    try {
      const { data, error } = await supabase
        .from('active_locks')
        .select('*')
        .gt('expires_at', new Date().toISOString());

      if (error) throw error;
      return data || [];
    } catch (error) {
      Logger.error(`Database error getting active locks: ${error.message}`);
      return [];
    }
  }

  static async cleanExpiredLocks() {
    try {
      await supabase
        .from('active_locks')
        .delete()
        .lt('expires_at', new Date().toISOString());
    } catch (error) {
      Logger.error(`Database error cleaning expired locks: ${error.message}`);
    }
  }

  // Election operations
  static async createElection(electionId, algorithm, winnerNodeId, participants) {
    try {
      await supabase
        .from('elections')
        .insert([{
          election_id: electionId,
          algorithm,
          winner_node_id: winnerNodeId,
          participants
        }]);
    } catch (error) {
      Logger.error(`Database error creating election record: ${error.message}`);
    }
  }

  // Analytics
  static async getTransactionStats() {
    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('type, amount');

      if (error) throw error;

      const stats = {
        totalDeposits: 0,
        totalWithdrawals: 0,
        totalTransfers: 0,
        depositCount: 0,
        withdrawalCount: 0,
        transferCount: 0
      };

      data.forEach(txn => {
        if (txn.type === 'deposit') {
          stats.totalDeposits += parseFloat(txn.amount);
          stats.depositCount++;
        } else if (txn.type === 'withdraw') {
          stats.totalWithdrawals += parseFloat(txn.amount);
          stats.withdrawalCount++;
        } else if (txn.type === 'transfer') {
          stats.totalTransfers += parseFloat(txn.amount);
          stats.transferCount++;
        }
      });

      return stats;
    } catch (error) {
      Logger.error(`Database error getting transaction stats: ${error.message}`);
      return null;
    }
  }

  // Authentication
  static async validateLogin(accountNumber, pin) {
    try {
      const { data, error } = await supabase
        .from('accounts')
        .select('account_number, name, email, pin')
        .eq('account_number', accountNumber)
        .single();

      if (error) return null;
      if (data.pin !== pin) return null;

      return {
        accountNumber: data.account_number,
        name: data.name,
        email: data.email
      };
    } catch (error) {
      Logger.error(`Database error validating login: ${error.message}`);
      return null;
    }
  }
}

module.exports = DatabaseQueries;



