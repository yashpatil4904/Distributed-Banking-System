import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AccountOverview from './AccountOverview';
import TransactionForm from './TransactionForm';
import TransactionHistory from './TransactionHistory';
import SystemStatus from './SystemStatus';
import Analytics from './Analytics';
import './Dashboard.css';

const Dashboard = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [accountData, setAccountData] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [systemStatus, setSystemStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    fetchAccountData();
    fetchTransactions();
    fetchSystemStatus();

    // Set up periodic updates
    const interval = setInterval(() => {
      fetchAccountData();
      fetchSystemStatus();
    }, 5000);

    return () => clearInterval(interval);
  }, [user]);

  const fetchAccountData = async () => {
    try {
      const response = await axios.get(`/api/accounts/${user.accountNumber}`);
      setAccountData(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching account data:', error);
      showNotification('Failed to fetch account data', 'error');
    }
  };

  const fetchTransactions = async () => {
    try {
      const response = await axios.get(`/api/transactions/${user.accountNumber}`);
      setTransactions(response.data.transactions || []);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  const fetchSystemStatus = async () => {
    try {
      const response = await axios.get('/api/system/status');
      setSystemStatus(response.data);
    } catch (error) {
      console.error('Error fetching system status:', error);
    }
  };

  const showNotification = (message, type = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleTransactionComplete = () => {
    fetchAccountData();
    fetchTransactions();
    showNotification('Transaction completed successfully', 'success');
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}

      <header className="dashboard-header">
        <div className="header-content">
          <div className="header-left">
            <h1>Distributed Banking System</h1>
            <p>Welcome, {user.name}</p>
          </div>
          <div className="header-right">
            <div className="user-info">
              <span className="account-badge">Account: {user.accountNumber}</span>
            </div>
            <button onClick={onLogout} className="logout-button">
              Logout
            </button>
          </div>
        </div>

        <nav className="dashboard-nav">
          <button
            className={`nav-button ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <span className="nav-icon">📊</span>
            Overview
          </button>
          <button
            className={`nav-button ${activeTab === 'transactions' ? 'active' : ''}`}
            onClick={() => setActiveTab('transactions')}
          >
            <span className="nav-icon">💳</span>
            Transactions
          </button>
          <button
            className={`nav-button ${activeTab === 'history' ? 'active' : ''}`}
            onClick={() => setActiveTab('history')}
          >
            <span className="nav-icon">📜</span>
            History
          </button>
          <button
            className={`nav-button ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            <span className="nav-icon">📈</span>
            Analytics
          </button>
          <button
            className={`nav-button ${activeTab === 'system' ? 'active' : ''}`}
            onClick={() => setActiveTab('system')}
          >
            <span className="nav-icon">⚙️</span>
            System Status
          </button>
        </nav>
      </header>

      <main className="dashboard-content">
        <div className="container">
          {activeTab === 'overview' && (
            <AccountOverview account={accountData} />
          )}
          {activeTab === 'transactions' && (
            <TransactionForm
              accountNumber={user.accountNumber}
              onComplete={handleTransactionComplete}
              showNotification={showNotification}
            />
          )}
          {activeTab === 'history' && (
            <TransactionHistory transactions={transactions} />
          )}
          {activeTab === 'analytics' && (
            <Analytics accountNumber={user.accountNumber} transactions={transactions} />
          )}
          {activeTab === 'system' && (
            <SystemStatus status={systemStatus} />
          )}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;




