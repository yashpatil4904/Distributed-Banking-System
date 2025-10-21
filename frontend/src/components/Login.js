import React, { useState } from 'react';
import axios from 'axios';
import './Login.css';

const Login = ({ onLogin, onSwitchToRegister }) => {
  const [accountNumber, setAccountNumber] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post('/api/auth/login', {
        accountNumber,
        pin
      });

      if (response.data.success) {
        onLogin(response.data.user);
      } else {
        setError(response.data.message || 'Login failed');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = () => {
    setAccountNumber('1001');
    setPin('1234');
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="bank-logo">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
          </div>
          <h1>Distributed Banking System</h1>
          <p>Secure, Fast, Distributed</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="accountNumber">Account Number</label>
            <input
              type="text"
              id="accountNumber"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              placeholder="Enter your account number"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="pin">PIN</label>
            <input
              type="password"
              id="pin"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Enter your PIN"
              maxLength="4"
              required
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="login-button" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>

          <button type="button" onClick={handleDemoLogin} className="demo-button">
            Use Demo Account
          </button>

          {onSwitchToRegister && (
            <div className="switch-auth">
              Don't have an account?{' '}
              <span onClick={onSwitchToRegister} className="switch-link">
                Register here
              </span>
            </div>
          )}
        </form>

        <div className="login-footer">
          <div className="features">
            <div className="feature">
              <span className="feature-icon">🔒</span>
              <span>Secure Transactions</span>
            </div>
            <div className="feature">
              <span className="feature-icon">⚡</span>
              <span>Real-time Updates</span>
            </div>
            <div className="feature">
              <span className="feature-icon">🌐</span>
              <span>Distributed Architecture</span>
            </div>
          </div>
        </div>

        <div className="system-info">
          <h3>Demo Accounts:</h3>
          <div className="demo-accounts">
            <div>Account: 1001, PIN: 1234</div>
            <div>Account: 1002, PIN: 1234</div>
            <div>Account: 1003, PIN: 1234</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;




