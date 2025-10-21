import React from 'react';
import './AccountOverview.css';

const AccountOverview = ({ account }) => {
  if (!account) {
    return <div>Loading account data...</div>;
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <div className="account-overview">
      <div className="overview-grid">
        <div className="overview-card main-card">
          <div className="card-header">
            <h2>Account Balance</h2>
            <span className="card-icon">💰</span>
          </div>
          <div className="balance-display">
            <span className="balance-amount">{formatCurrency(account.balance)}</span>
            <span className="balance-label">Available Balance</span>
          </div>
          <div className="account-details">
            <div className="detail-item">
              <span className="detail-label">Account Number</span>
              <span className="detail-value">{account.accountNumber}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Account Type</span>
              <span className="detail-value">{account.type || 'Savings'}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Status</span>
              <span className="status-badge active">Active</span>
            </div>
          </div>
        </div>

        <div className="overview-card">
          <div className="card-header">
            <h3>Account Holder</h3>
            <span className="card-icon">👤</span>
          </div>
          <div className="info-list">
            <div className="info-item">
              <span className="info-label">Name</span>
              <span className="info-value">{account.name}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Email</span>
              <span className="info-value">{account.email || 'N/A'}</span>
            </div>
            <div className="info-item">
              <span className="info-label">Phone</span>
              <span className="info-value">{account.phone || 'N/A'}</span>
            </div>
          </div>
        </div>

        <div className="overview-card">
          <div className="card-header">
            <h3>Account Activity</h3>
            <span className="card-icon">📊</span>
          </div>
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-value">{account.total_transactions || 0}</span>
              <span className="stat-label">Total Transactions</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">Active</span>
              <span className="stat-label">Account Status</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">Protected</span>
              <span className="stat-label">Security Level</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">24/7</span>
              <span className="stat-label">Support</span>
            </div>
          </div>
        </div>

        <div className="overview-card">
          <div className="card-header">
            <h3>Recent Updates</h3>
            <span className="card-icon">🕐</span>
          </div>
          <div className="info-list">
            <div className="info-item">
              <span className="info-label">Last Transaction</span>
              <span className="info-value">
                {account.last_sync ? new Date(account.last_sync).toLocaleString() : 'N/A'}
              </span>
            </div>
            <div className="info-item">
              <span className="info-label">Account Since</span>
              <span className="info-value">
                {account.created_at ? new Date(account.created_at).toLocaleDateString() : 'N/A'}
              </span>
            </div>
            <div className="info-item">
              <span className="info-label">Last Login</span>
              <span className="info-value">Just now</span>
            </div>
          </div>
        </div>
      </div>

      <div className="features-section">
        <h3>Your Banking Benefits</h3>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🔐</div>
            <h4>Secure Transactions</h4>
            <p>Bank-grade security for all your transactions</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🔄</div>
            <h4>Always Available</h4>
            <p>24/7 access to your account from anywhere</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h4>Lightning Fast</h4>
            <p>Instant processing of all transactions</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🛡️</div>
            <h4>Protected Funds</h4>
            <p>Your money is safe and insured</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📱</div>
            <h4>Mobile Ready</h4>
            <p>Access your account on any device</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">💳</div>
            <h4>Easy Transfers</h4>
            <p>Send money to anyone instantly</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountOverview;


