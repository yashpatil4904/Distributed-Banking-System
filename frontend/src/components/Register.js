import React, { useState } from 'react';
import axios from 'axios';
import './Register.css';

const Register = ({ onSwitchToLogin, onRegisterSuccess }) => {
  const [formData, setFormData] = useState({
    accountNumber: '',
    name: '',
    pin: '',
    initialBalance: '0'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await axios.post('/api/auth/register', {
        accountNumber: formData.accountNumber,
        name: formData.name,
        pin: formData.pin,
        initialBalance: parseFloat(formData.initialBalance) || 0
      });

      if (response.data.success) {
        setSuccess(`Account created successfully! Your account number is ${formData.accountNumber}`);
        setFormData({ accountNumber: '', name: '', pin: '', initialBalance: '0' });
        
        // Auto-switch to login after 2 seconds
        setTimeout(() => {
          if (onRegisterSuccess) {
            onRegisterSuccess(formData.accountNumber);
          }
          if (onSwitchToLogin) {
            onSwitchToLogin();
          }
        }, 2000);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-container">
      <div className="register-box">
        <div className="register-header">
          <h1>🏦 Distributed Banking System</h1>
          <h2>Create New Account</h2>
          <p>Register to access distributed banking services</p>
        </div>

        <form onSubmit={handleSubmit} className="register-form">
          <div className="form-group">
            <label htmlFor="accountNumber">Account Number</label>
            <input
              type="text"
              id="accountNumber"
              name="accountNumber"
              value={formData.accountNumber}
              onChange={handleChange}
              placeholder="Enter a unique account number (e.g., 1006)"
              required
              disabled={loading}
            />
            <small>Choose a 4-digit number</small>
          </div>

          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="pin">PIN (4 digits)</label>
            <input
              type="password"
              id="pin"
              name="pin"
              value={formData.pin}
              onChange={handleChange}
              placeholder="Create a 4-digit PIN"
              maxLength="4"
              pattern="[0-9]{4}"
              required
              disabled={loading}
            />
            <small>Choose a secure 4-digit PIN for login</small>
          </div>

          <div className="form-group">
            <label htmlFor="initialBalance">Initial Deposit (Optional)</label>
            <input
              type="number"
              id="initialBalance"
              name="initialBalance"
              value={formData.initialBalance}
              onChange={handleChange}
              placeholder="0"
              min="0"
              step="0.01"
              disabled={loading}
            />
            <small>Minimum: $0 (can be added later)</small>
          </div>

          {error && (
            <div className="error-message">
              ⚠️ {error}
            </div>
          )}

          {success && (
            <div className="success-message">
              ✅ {success}
            </div>
          )}

          <button type="submit" className="register-button" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>

          <div className="switch-auth">
            Already have an account?{' '}
            <span onClick={onSwitchToLogin} className="switch-link">
              Login here
            </span>
          </div>
        </form>

        <div className="register-footer">
          <p>🔒 Secured by Distributed Lock Synchronization</p>
          <p>🔄 Multi-node Replication for Data Safety</p>
        </div>
      </div>
    </div>
  );
};

export default Register;

