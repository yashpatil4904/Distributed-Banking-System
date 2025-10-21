/**
 * Test RPC server functionality
 */
const net = require('net');

class RPCClient {
  constructor(host = 'localhost', port = 5001) {
    this.host = host;
    this.port = port;
    this.client = null;
    this.requestId = 1;
  }

  connect() {
    return new Promise((resolve, reject) => {
      this.client = net.createConnection({ host: this.host, port: this.port }, () => {
        console.log('✅ Connected to RPC server');
        resolve();
      });

      this.client.on('error', (err) => {
        reject(err);
      });
    });
  }

  async call(method, params = {}) {
    return new Promise((resolve, reject) => {
      const request = {
        jsonrpc: '2.0',
        method,
        params,
        id: this.requestId++
      };

      this.client.once('data', (data) => {
        try {
          const response = JSON.parse(data.toString());
          if (response.error) {
            reject(response.error);
          } else {
            resolve(response.result);
          }
        } catch (error) {
          reject(error);
        }
      });

      this.client.write(JSON.stringify(request) + '\n');
    });
  }

  disconnect() {
    if (this.client) {
      this.client.end();
      console.log('🔌 Disconnected from RPC server');
    }
  }
}

// Test functions
async function testPing(client) {
  console.log('\n📡 Testing ping...');
  const result = await client.call('system.ping');
  console.log('   Response:', result);
}

async function testGetBalance(client) {
  console.log('\n💰 Testing getBalance...');
  const result = await client.call('account.getBalance', {
    accountNumber: '1001'
  });
  console.log('   Response:', result);
}

async function testExecuteTransaction(client) {
  console.log('\n💳 Testing executeTransaction...');
  const result = await client.call('transaction.execute', {
    sourceAccount: '1001',
    type: 'deposit',
    amount: 50
  });
  console.log('   Response:', result);
}

async function testSystemStatus(client) {
  console.log('\n📊 Testing systemStatus...');
  const result = await client.call('system.status');
  console.log('   Response:', result);
}

// Main test runner
async function runTests() {
  const client = new RPCClient();

  try {
    await client.connect();

    await testPing(client);
    await testGetBalance(client);
    await testExecuteTransaction(client);
    await testSystemStatus(client);

    console.log('\n✅ All RPC tests passed!');
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
  } finally {
    client.disconnect();
  }
}

// Run if called directly
if (require.main === module) {
  console.log('🧪 Starting RPC Tests...');
  runTests();
}

module.exports = RPCClient;



