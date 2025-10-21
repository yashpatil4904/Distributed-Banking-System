import React, { useState } from 'react';
import axios from 'axios';
import './TransactionForm.css';

const TransactionForm = ({ accountNumber, onComplete, showNotification }) => {
  const [transactionType, setTransactionType] = useState('deposit');
  const [amount, setAmount] = useState('');
  const [targetAccount, setTargetAccount] = useState('');
  const [loading, setLoading] = useState(false);
  const [concurrentTest, setConcurrentTest] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const transactionData = {
        sourceAccount: accountNumber,
        type: transactionType,
        amount: parseFloat(amount),
        timestamp: new Date().toISOString()
      };

      if (transactionType === 'transfer') {
        if (!targetAccount) {
          showNotification('Please enter target account number', 'error');
          setLoading(false);
          return;
        }
        transactionData.targetAccount = targetAccount;
      }

      const response = await axios.post('/api/transactions/execute', transactionData);

      if (response.data.success) {
        showNotification(
          `${transactionType.charAt(0).toUpperCase() + transactionType.slice(1)} of $${amount} completed successfully!`,
          'success'
        );
        setAmount('');
        setTargetAccount('');
        onComplete();
      } else {
        showNotification(response.data.message || 'Transaction failed', 'error');
      }
    } catch (error) {
      showNotification(
        error.response?.data?.message || 'Transaction failed. Please try again.',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleConcurrentTest = async () => {
    setConcurrentTest(true);
    showNotification('Starting concurrent transaction test...', 'info');

    try {
      const response = await axios.post('/api/transactions/concurrent-test', {
        accountNumber,
        transactionCount: 5
      });

      showNotification(
        `Concurrent test completed! ${response.data.successful} successful, ${response.data.failed} failed`,
        'success'
      );
      onComplete();
    } catch (error) {
      showNotification('Concurrent test failed', 'error');
    } finally {
      setConcurrentTest(false);
    }
  };

  return (
    <div className="transaction-form-container">
      <div className="form-wrapper">
        <div className="form-card">
          <div className="form-header">
            <h2>Make a Transaction</h2>
            <p>Execute deposits, withdrawals, or transfers</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Transaction Type</label>
              <div className="transaction-type-selector">
                <button
                  type="button"
                  className={`type-button ${transactionType === 'deposit' ? 'active' : ''}`}
                  onClick={() => setTransactionType('deposit')}
                >
                  <span className="type-icon">💵</span>
                  <span>Deposit</span>
                </button>
                <button
                  type="button"
                  className={`type-button ${transactionType === 'withdraw' ? 'active' : ''}`}
                  onClick={() => setTransactionType('withdraw')}
                >
                  <span className="type-icon">💳</span>
                  <span>Withdraw</span>
                </button>
                <button
                  type="button"
                  className={`type-button ${transactionType === 'transfer' ? 'active' : ''}`}
                  onClick={() => setTransactionType('transfer')}
                >
                  <span className="type-icon">🔄</span>
                  <span>Transfer</span>
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="amount">Amount ($)</label>
              <input
                type="number"
                id="amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
                min="0.01"
                step="0.01"
                required
              />
            </div>

            {transactionType === 'transfer' && (
              <div className="form-group">
                <label htmlFor="targetAccount">Target Account Number</label>
                <input
                  type="text"
                  id="targetAccount"
                  value={targetAccount}
                  onChange={(e) => setTargetAccount(e.target.value)}
                  placeholder="Enter target account number"
                  required
                />
              </div>
            )}

            <button type="submit" className="submit-button" disabled={loading}>
              {loading ? 'Processing...' : `Complete ${transactionType}`}
            </button>
          </form>

          <div className="form-divider">
            <span>Advanced Testing</span>
          </div>

          <button
            type="button"
            onClick={handleConcurrentTest}
            className="test-button"
            disabled={concurrentTest}
          >
            {concurrentTest ? 'Running Test...' : 'Run Concurrent Transaction Test'}
          </button>
        </div>

        <div className="info-panel">
          <h3>Transaction Tips</h3>
          
          <div className="info-section">
            <h4>💡 Quick & Easy</h4>
            <p>
              Complete any transaction in seconds. Our system processes
              everything instantly for your convenience.
            </p>
          </div>

          <div className="info-section">
            <h4>🔒 Secure Process</h4>
            <p>
              All transactions are encrypted and protected with bank-grade
              security to keep your money safe.
            </p>
          </div>

          <div className="info-section">
            <h4>📱 Transfer Money</h4>
            <p>
              Send money to any account instantly. Enter the account number
              and amount, and we'll handle the rest.
            </p>
          </div>

          <div className="info-section">
            <h4>💳 No Fees</h4>
            <p>
              Enjoy unlimited transactions with zero fees. Deposit, withdraw,
              or transfer as much as you need.
            </p>
          </div>

          <div className="test-accounts">
            <h4>Need Help?</h4>
            <p style={{fontSize: '13px', color: '#6b7280', lineHeight: '1.6'}}>
              Contact our 24/7 support team if you have any questions
              about your transactions or account.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TransactionForm;


