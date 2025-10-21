-- Distributed Banking System Database Schema
-- Run this in Supabase SQL Editor

-- Accounts table
CREATE TABLE IF NOT EXISTS accounts (
  id SERIAL PRIMARY KEY,
  account_number VARCHAR(20) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(20),
  balance DECIMAL(15, 2) DEFAULT 0.00,
  pin VARCHAR(4) NOT NULL,
  primary_node INTEGER DEFAULT 1,
  replica_count INTEGER DEFAULT 3,
  total_transactions INTEGER DEFAULT 0,
  active_threads INTEGER DEFAULT 0,
  locks_held INTEGER DEFAULT 0,
  pending_txns INTEGER DEFAULT 0,
  last_sync TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id SERIAL PRIMARY KEY,
  transaction_id VARCHAR(100) UNIQUE NOT NULL,
  source_account VARCHAR(20) NOT NULL,
  target_account VARCHAR(20),
  type VARCHAR(20) NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  status VARCHAR(20) DEFAULT 'completed',
  node_id INTEGER,
  lock_type VARCHAR(20) DEFAULT '2PL',
  timestamp TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (source_account) REFERENCES accounts(account_number)
);

-- System logs table
CREATE TABLE IF NOT EXISTS system_logs (
  id SERIAL PRIMARY KEY,
  log_type VARCHAR(50) NOT NULL,
  message TEXT NOT NULL,
  details JSONB,
  node_id INTEGER,
  timestamp TIMESTAMP DEFAULT NOW()
);

-- Locks table (for tracking active locks)
CREATE TABLE IF NOT EXISTS active_locks (
  id SERIAL PRIMARY KEY,
  lock_id VARCHAR(100) UNIQUE NOT NULL,
  account_number VARCHAR(20) NOT NULL,
  transaction_id VARCHAR(100) NOT NULL,
  lock_type VARCHAR(20) DEFAULT 'exclusive',
  acquired_at TIMESTAMP DEFAULT NOW(),
  expires_at TIMESTAMP,
  FOREIGN KEY (account_number) REFERENCES accounts(account_number)
);

-- Elections table (for tracking leader elections)
CREATE TABLE IF NOT EXISTS elections (
  id SERIAL PRIMARY KEY,
  election_id VARCHAR(100) UNIQUE NOT NULL,
  algorithm VARCHAR(20) NOT NULL,
  winner_node_id INTEGER NOT NULL,
  participants JSONB,
  timestamp TIMESTAMP DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_transactions_source ON transactions(source_account);
CREATE INDEX IF NOT EXISTS idx_transactions_target ON transactions(target_account);
CREATE INDEX IF NOT EXISTS idx_transactions_timestamp ON transactions(timestamp);
CREATE INDEX IF NOT EXISTS idx_active_locks_account ON active_locks(account_number);
CREATE INDEX IF NOT EXISTS idx_system_logs_type ON system_logs(log_type);
CREATE INDEX IF NOT EXISTS idx_system_logs_timestamp ON system_logs(timestamp);

-- Insert demo accounts
INSERT INTO accounts (account_number, name, email, phone, balance, pin, primary_node)
VALUES 
  ('1001', 'John Doe', 'john@example.com', '+1-234-567-8901', 5000.00, '1234', 1),
  ('1002', 'Jane Smith', 'jane@example.com', '+1-234-567-8902', 7500.00, '1234', 2),
  ('1003', 'Bob Johnson', 'bob@example.com', '+1-234-567-8903', 3000.00, '1234', 3),
  ('1004', 'Alice Williams', 'alice@example.com', '+1-234-567-8904', 10000.00, '1234', 1),
  ('1005', 'Charlie Brown', 'charlie@example.com', '+1-234-567-8905', 2500.00, '1234', 2)
ON CONFLICT (account_number) DO NOTHING;

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger for accounts table
DROP TRIGGER IF EXISTS update_accounts_updated_at ON accounts;
CREATE TRIGGER update_accounts_updated_at
  BEFORE UPDATE ON accounts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

