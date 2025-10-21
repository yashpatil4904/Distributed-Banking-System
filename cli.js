#!/usr/bin/env node
/**
 * CLI tool for Distributed Banking System
 * Usage: node cli.js <command> [options]
 */

const axios = require('axios');
const readline = require('readline');

const BASE_URL = 'http://localhost:5000';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

const log = (msg, color = 'reset') => console.log(`${colors[color]}${msg}${colors.reset}`);

// Commands
const commands = {
  async balance(accountNumber) {
    try {
      const res = await axios.get(`${BASE_URL}/api/accounts/${accountNumber}`);
      log(`\n💰 Account ${accountNumber}:`, 'cyan');
      log(`   Name: ${res.data.name}`, 'green');
      log(`   Balance: $${res.data.balance.toFixed(2)}`, 'green');
      log(`   Node: ${res.data.primaryNode}\n`, 'blue');
    } catch (error) {
      log(`❌ Error: ${error.response?.data?.error || error.message}`, 'red');
    }
  },

  async deposit(accountNumber, amount) {
    try {
      const res = await axios.post(`${BASE_URL}/api/transactions/execute`, {
        sourceAccount: accountNumber,
        type: 'deposit',
        amount: parseFloat(amount)
      });
      log(`✅ Deposit successful! Transaction ID: ${res.data.transaction.transactionId}`, 'green');
    } catch (error) {
      log(`❌ Error: ${error.response?.data?.message || error.message}`, 'red');
    }
  },

  async withdraw(accountNumber, amount) {
    try {
      const res = await axios.post(`${BASE_URL}/api/transactions/execute`, {
        sourceAccount: accountNumber,
        type: 'withdraw',
        amount: parseFloat(amount)
      });
      log(`✅ Withdrawal successful! Transaction ID: ${res.data.transaction.transactionId}`, 'green');
    } catch (error) {
      log(`❌ Error: ${error.response?.data?.message || error.message}`, 'red');
    }
  },

  async transfer(sourceAccount, targetAccount, amount) {
    try {
      const res = await axios.post(`${BASE_URL}/api/transactions/execute`, {
        sourceAccount,
        targetAccount,
        type: 'transfer',
        amount: parseFloat(amount)
      });
      log(`✅ Transfer successful! Transaction ID: ${res.data.transaction.transactionId}`, 'green');
    } catch (error) {
      log(`❌ Error: ${error.response?.data?.message || error.message}`, 'red');
    }
  },

  async history(accountNumber, limit = 10) {
    try {
      const res = await axios.get(`${BASE_URL}/api/transactions/${accountNumber}`);
      const transactions = res.data.transactions.slice(0, parseInt(limit));
      
      log(`\n📜 Transaction History for ${accountNumber}:\n`, 'cyan');
      transactions.forEach(txn => {
        const sign = txn.type === 'withdraw' ? '-' : '+';
        const color = txn.type === 'withdraw' ? 'red' : 'green';
        log(`   ${txn.timestamp} | ${txn.type.padEnd(10)} | ${sign}$${txn.amount.toFixed(2)}`, color);
      });
      log('');
    } catch (error) {
      log(`❌ Error: ${error.response?.data?.error || error.message}`, 'red');
    }
  },

  async status() {
    try {
      const res = await axios.get(`${BASE_URL}/api/system/status`);
      const status = res.data;
      
      log('\n📊 System Status:\n', 'cyan');
      log(`   Nodes: ${status.nodes.length}`, 'green');
      log(`   Leader: Node ${status.leaderId}`, 'yellow');
      log(`   Active Locks: ${status.activeLocks}`, 'blue');
      log(`   Active Threads: ${status.activeThreads}/${status.maxThreads}`, 'blue');
      log(`   Total Transactions: ${status.totalTransactions}`, 'green');
      log(`   Success Rate: ${status.successRate}%`, 'green');
      log(`   Uptime: ${status.uptime}\n`, 'blue');
    } catch (error) {
      log(`❌ Error: ${error.message}`, 'red');
    }
  },

  async election(algorithm = 'bully') {
    try {
      const res = await axios.post(`${BASE_URL}/api/system/election`, { algorithm });
      log(`\n🗳️  Election triggered (${algorithm})`, 'yellow');
      log(`   New Leader: Node ${res.data.leaderId}`, 'green');
      log(`   Participants: ${res.data.participants.join(', ')}\n`, 'blue');
    } catch (error) {
      log(`❌ Error: ${error.response?.data?.error || error.message}`, 'red');
    }
  },

  async concurrent(accountNumber, count = 5) {
    try {
      log(`\n🧵 Starting ${count} concurrent transactions...`, 'yellow');
      const res = await axios.post(`${BASE_URL}/api/transactions/concurrent-test`, {
        accountNumber,
        transactionCount: parseInt(count)
      });
      log(`✅ Test completed!`, 'green');
      log(`   Successful: ${res.data.successful}`, 'green');
      log(`   Failed: ${res.data.failed}\n`, 'red');
    } catch (error) {
      log(`❌ Error: ${error.response?.data?.error || error.message}`, 'red');
    }
  },

  async nodes() {
    try {
      const res = await axios.get(`${BASE_URL}/api/system/status`);
      log('\n🖥️  Node Status:\n', 'cyan');
      res.data.nodes.forEach(node => {
        const status = node.isActive ? '🟢' : '🔴';
        const leader = node.isLeader ? '👑' : '  ';
        log(`   ${leader} ${status} Node ${node.id} - Load: ${node.load}% - Requests: ${node.requestCount}`, 'blue');
      });
      log('');
    } catch (error) {
      log(`❌ Error: ${error.message}`, 'red');
    }
  },

  help() {
    console.log(`
${colors.cyan}Distributed Banking System CLI${colors.reset}

${colors.yellow}Commands:${colors.reset}

  ${colors.green}balance <account>${colors.reset}
      Get account balance
      Example: node cli.js balance 1001

  ${colors.green}deposit <account> <amount>${colors.reset}
      Deposit money
      Example: node cli.js deposit 1001 100

  ${colors.green}withdraw <account> <amount>${colors.reset}
      Withdraw money
      Example: node cli.js withdraw 1001 50

  ${colors.green}transfer <from> <to> <amount>${colors.reset}
      Transfer money between accounts
      Example: node cli.js transfer 1001 1002 200

  ${colors.green}history <account> [limit]${colors.reset}
      View transaction history
      Example: node cli.js history 1001 5

  ${colors.green}status${colors.reset}
      View system status
      Example: node cli.js status

  ${colors.green}nodes${colors.reset}
      View node information
      Example: node cli.js nodes

  ${colors.green}election [bully|ring]${colors.reset}
      Trigger leader election
      Example: node cli.js election bully

  ${colors.green}clocksync [berkeley|cristian]${colors.reset}
      Trigger clock synchronization
      Example: node cli.js clocksync berkeley

  ${colors.green}clockdrift${colors.reset}
      Introduce clock drift for testing
      Example: node cli.js clockdrift

  ${colors.green}clockstate${colors.reset}
      View current clock state of all nodes
      Example: node cli.js clockstate

  ${colors.green}concurrent <account> [count]${colors.reset}
      Run concurrent transaction test
      Example: node cli.js concurrent 1001 5

  ${colors.green}help${colors.reset}
      Show this help message

${colors.yellow}Demo Accounts:${colors.reset}
  1001, 1002, 1003, 1004, 1005 (all PIN: 1234)
`);
  }
};

// Parse command line arguments
async function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    commands.help();
    process.exit(0);
  }

  const command = args[0];
  const params = args.slice(1);

  if (!commands[command]) {
    log(`❌ Unknown command: ${command}`, 'red');
    log(`Run "node cli.js help" for available commands\n`, 'yellow');
    process.exit(1);
  }

  try {
    await commands[command](...params);
    rl.close();
    process.exit(0);
  } catch (error) {
    log(`❌ Error: ${error.message}`, 'red');
    rl.close();
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = commands;

