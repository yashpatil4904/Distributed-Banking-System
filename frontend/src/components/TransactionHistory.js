import React, { useState } from 'react';
import './TransactionHistory.css';

const TransactionHistory = ({ transactions }) => {
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'deposit':
        return '💵';
      case 'withdraw':
        return '💳';
      case 'transfer':
        return '🔄';
      default:
        return '💰';
    }
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      completed: 'status-success',
      pending: 'status-pending',
      failed: 'status-failed'
    };
    return statusClasses[status] || 'status-pending';
  };

  const filteredTransactions = transactions
    .filter(txn => {
      if (filter !== 'all' && txn.type !== filter) return false;
      if (searchTerm && !txn.transactionId.toLowerCase().includes(searchTerm.toLowerCase())) {
        return false;
      }
      return true;
    })
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  return (
    <div className="transaction-history">
      <div className="history-header">
        <div>
          <h2>Transaction History</h2>
          <p>View all your transaction activities</p>
        </div>
        <div className="header-stats">
          <div className="stat-badge">
            <span className="stat-number">{transactions.length}</span>
            <span className="stat-label">Total</span>
          </div>
        </div>
      </div>

      <div className="history-filters">
        <div className="filter-buttons">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All Transactions
          </button>
          <button
            className={`filter-btn ${filter === 'deposit' ? 'active' : ''}`}
            onClick={() => setFilter('deposit')}
          >
            Deposits
          </button>
          <button
            className={`filter-btn ${filter === 'withdraw' ? 'active' : ''}`}
            onClick={() => setFilter('withdraw')}
          >
            Withdrawals
          </button>
          <button
            className={`filter-btn ${filter === 'transfer' ? 'active' : ''}`}
            onClick={() => setFilter('transfer')}
          >
            Transfers
          </button>
        </div>
        
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by transaction ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="transactions-container">
        {filteredTransactions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h3>No Transactions Found</h3>
            <p>No transactions match your current filters</p>
          </div>
        ) : (
          <div className="transactions-table">
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Reference ID</th>
                  <th>Amount</th>
                  <th>Account</th>
                  <th>Date & Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((txn, index) => (
                  <tr key={index} className="transaction-row">
                    <td>
                      <div className="type-cell">
                        <span className="type-icon">{getTypeIcon(txn.type)}</span>
                        <span className="type-text">{txn.type}</span>
                      </div>
                    </td>
                    <td className="txn-id">
                      <code>{txn.transaction_id || txn.transactionId}</code>
                    </td>
                    <td className={`amount ${txn.type === 'withdraw' ? 'negative' : 'positive'}`}>
                      {txn.type === 'withdraw' ? '-' : '+'}{formatCurrency(txn.amount)}
                    </td>
                    <td>
                      {txn.target_account || txn.targetAccount ? (
                        <div className="account-cell">
                          <span className="account-from">{txn.source_account || txn.sourceAccount}</span>
                          <span className="account-arrow">→</span>
                          <span className="account-to">{txn.target_account || txn.targetAccount}</span>
                        </div>
                      ) : (
                        <span>{txn.source_account || txn.sourceAccount}</span>
                      )}
                    </td>
                    <td className="timestamp">{formatDate(txn.timestamp)}</td>
                    <td>
                      <span className={`status-badge ${getStatusBadge(txn.status)}`}>
                        {txn.status || 'completed'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default TransactionHistory;


