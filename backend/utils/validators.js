/**
 * Validation utilities
 */

const validateTransaction = (transaction) => {
  const errors = [];

  if (!transaction.sourceAccount) {
    errors.push('Source account is required');
  }

  if (!transaction.type) {
    errors.push('Transaction type is required');
  }

  if (!['deposit', 'withdraw', 'transfer'].includes(transaction.type)) {
    errors.push('Invalid transaction type');
  }

  if (!transaction.amount || transaction.amount <= 0) {
    errors.push('Amount must be greater than 0');
  }

  if (transaction.type === 'transfer' && !transaction.targetAccount) {
    errors.push('Target account is required for transfers');
  }

  if (transaction.type === 'transfer' && transaction.sourceAccount === transaction.targetAccount) {
    errors.push('Cannot transfer to the same account');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

const validateAccount = (account) => {
  const errors = [];

  if (!account.accountNumber) {
    errors.push('Account number is required');
  }

  if (!account.name) {
    errors.push('Account name is required');
  }

  if (account.balance === undefined || account.balance < 0) {
    errors.push('Balance must be 0 or greater');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

const validateAmount = (amount, maxAmount = Infinity) => {
  if (typeof amount !== 'number') {
    return { isValid: false, error: 'Amount must be a number' };
  }

  if (amount <= 0) {
    return { isValid: false, error: 'Amount must be greater than 0' };
  }

  if (amount > maxAmount) {
    return { isValid: false, error: `Amount exceeds maximum of ${maxAmount}` };
  }

  return { isValid: true };
};

module.exports = {
  validateTransaction,
  validateAccount,
  validateAmount
};



