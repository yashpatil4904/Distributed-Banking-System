# 🏦 Distributed Banking System

A comprehensive distributed banking system showcasing advanced distributed computing principles including RPC/RMI, multithreading, lock synchronization, leader election algorithms, data replication, load balancing, and MapReduce analytics.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Technologies](#technologies)
- [Installation](#installation)
- [Usage](#usage)
- [Distributed Systems Concepts](#distributed-systems-concepts)
- [API Documentation](#api-documentation)
- [Demo](#demo)

## 🎯 Overview

This project simulates a real-world distributed banking environment where millions of transactions occur across geographically distributed branches, ATMs, and online platforms. The system ensures data consistency, accuracy, and security while supporting concurrent multi-account transactions through effective concurrency control mechanisms.

## ✨ Features

### Frontend
- 🎨 Modern, responsive React UI
- 📊 Real-time dashboard with account overview
- 💳 Transaction management (deposits, withdrawals, transfers)
- 📈 Analytics and reporting with visualizations
- ⚙️ System status monitoring
- 🔐 Secure authentication

### Backend - Distributed Systems Implementation

#### 1. **RPC/RMI (Remote Procedure Call)**
- JSON-RPC protocol implementation
- Socket-based inter-node communication
- Support for distributed transaction execution
- Method registration and invocation system

#### 2. **Multithreading**
- Concurrent transaction processing
- Thread pool management
- Asynchronous operation handling
- Promise-based concurrency model

#### 3. **Lock Synchronization**
- **Two-Phase Locking (2PL)** protocol
  - Growing phase: Acquire locks
  - Shrinking phase: Release locks
- **Optimistic Locking** support
- Deadlock detection and prevention
- Lock timeout mechanisms

#### 4. **Election Algorithms**
- **Bully Algorithm**
  - Higher priority nodes take leadership
  - Fast convergence
  - Automatic failover
- **Ring Algorithm**
  - Election message passes in ring topology
  - Fair election process
  - Lower message overhead

#### 5. **Data Consistency & Replication**
- Primary-backup replication model
- Quorum-based consistency
- Synchronous replication
- Read repair mechanism
- 3-way replication by default

#### 6. **Load Balancing**
- **Round Robin** algorithm
- **Least Connections** algorithm
- **Weighted Round Robin** algorithm
- Health check monitoring
- Automatic failover

#### 7. **MapReduce Analytics**
- Distributed transaction analytics
- Map-Shuffle-Reduce pipeline
- Parallel processing across nodes
- Real-time data aggregation

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Client Layer (React)                     │
│  - Dashboard  - Transactions  - Analytics  - System Status   │
└───────────────────────────┬─────────────────────────────────┘
                            │
                            │ HTTP/REST
                            │
┌───────────────────────────▼─────────────────────────────────┐
│                      API Gateway                             │
│                   (Express Server)                           │
└───────────────────────────┬─────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
┌───────▼────────┐  ┌───────▼────────┐  ┌───────▼────────┐
│   Node 1       │  │   Node 2       │  │   Node 3       │
│  (Leader)      │  │                │  │                │
│                │  │                │  │                │
│ - Transactions │  │ - Transactions │  │ - Transactions │
│ - Locks        │  │ - Locks        │  │ - Locks        │
│ - Replicas     │  │ - Replicas     │  │ - Replicas     │
└────────────────┘  └────────────────┘  └────────────────┘
        │                   │                   │
        └───────────────────┼───────────────────┘
                            │
                            │ RPC
                            │
┌───────────────────────────▼─────────────────────────────────┐
│                   Core Components                            │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ Transaction  │  │    Lock      │  │ Replication  │     │
│  │   Manager    │  │   Manager    │  │   Manager    │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │    Load      │  │   Election   │  │  MapReduce   │     │
│  │  Balancer    │  │   Manager    │  │   Engine     │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└──────────────────────────────────────────────────────────────┘
```

## 🛠️ Technologies

### Frontend
- React 18
- React Router
- Axios
- CSS3 (Flexbox & Grid)

### Backend
- Node.js
- Express.js
- Native net module (for RPC)
- UUID for unique identifiers

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd DC-prototype
   ```

2. **Install backend dependencies**
   ```bash
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd frontend
   npm install
   cd ..
   ```

4. **Start the backend server**
   ```bash
   npm start
   ```
   The backend will run on `http://localhost:5000`
   RPC server will run on port `5001`

5. **Start the frontend (in a new terminal)**
   ```bash
   cd frontend
   npm start
   ```
   The frontend will run on `http://localhost:3000`

## 🚀 Usage

### Demo Accounts

Use these credentials to log in:

| Account Number | PIN  | Name            | Initial Balance |
|---------------|------|-----------------|-----------------|
| 1001          | 1234 | John Doe        | $5,000          |
| 1002          | 1234 | Jane Smith      | $7,500          |
| 1003          | 1234 | Bob Johnson     | $3,000          |
| 1004          | 1234 | Alice Williams  | $10,000         |
| 1005          | 1234 | Charlie Brown   | $2,500          |

### Features to Test

1. **Login & Dashboard**
   - Use any demo account to login
   - View account overview and statistics

2. **Transactions**
   - Deposit money
   - Withdraw money
   - Transfer between accounts
   - Run concurrent transaction test

3. **System Monitoring**
   - View node status
   - Monitor lock activity
   - Track thread pool usage
   - Observe replication status

4. **Analytics**
   - View MapReduce-powered analytics
   - Transaction distribution charts
   - Performance metrics

5. **Leader Election**
   - Trigger manual elections
   - Test Bully vs Ring algorithms
   - Simulate node failures

## 🔬 Distributed Systems Concepts

### 1. RPC/RMI (Remote Procedure Call)

**Implementation**: `backend/rpc/RPCServer.js`

The system implements a JSON-RPC protocol over TCP sockets for inter-node communication.

**Example RPC Methods**:
- `transaction.execute` - Execute remote transaction
- `account.lock` - Acquire lock on remote node
- `replica.sync` - Synchronize replica data

**Usage**:
```javascript
// RPC Request
{
  "jsonrpc": "2.0",
  "method": "transaction.execute",
  "params": { "accountId": "1001", "amount": 100 },
  "id": 1
}

// RPC Response
{
  "jsonrpc": "2.0",
  "result": { "success": true, "transactionId": "..." },
  "id": 1
}
```

### 2. Multithreading

**Implementation**: `backend/core/TransactionManager.js`

- Uses Node.js event loop and Promises for concurrency
- Thread pool with configurable max threads (default: 50)
- Queue management for pending transactions
- Concurrent transaction testing endpoint

**Key Features**:
- Parallel transaction execution
- Thread-safe operations
- Resource pooling

### 3. Lock Synchronization

**Implementation**: `backend/core/LockManager.js`

#### Two-Phase Locking (2PL)
- **Phase 1 (Growing)**: Transaction acquires all needed locks
- **Phase 2 (Shrinking)**: Transaction releases all locks after commit

**Features**:
- Exclusive and shared locks
- Deadlock detection
- Lock timeout (5 seconds)
- Wait queue management
- Lock ordering to prevent circular wait

**Example**:
```javascript
// Acquire lock
const lockId = await lockManager.acquireLock(accountId, transactionId);

// Perform operations
// ...

// Release lock
await lockManager.releaseLock(accountId, lockId);
```

### 4. Election Algorithms

**Implementation**: `backend/core/ElectionManager.js`

#### Bully Algorithm
1. Process sends ELECTION to higher priority nodes
2. Higher nodes respond with OK
3. Highest priority node announces as COORDINATOR

**Characteristics**:
- Fast convergence
- O(n²) message complexity
- Aggressive takeover

#### Ring Algorithm
1. Initiator starts election message
2. Message passes around ring collecting IDs
3. Highest ID is elected
4. Coordinator message announces leader

**Characteristics**:
- Fair election
- O(n) message complexity
- Maintains ring topology

**API**:
```bash
# Trigger election
POST /api/system/election
{
  "algorithm": "bully"  # or "ring"
}
```

### 5. Data Consistency & Replication

**Implementation**: `backend/core/ReplicationManager.js`

**Replication Strategy**:
- Primary-backup model
- Synchronous replication
- Quorum-based consistency (majority)
- 3-way replication by default

**Features**:
- Automatic replica placement
- Read repair mechanism
- Consistency checking
- Failover handling

**Consistency Model**: **Strong Consistency**
- All replicas updated before commit
- Quorum reads/writes
- Linearizability guaranteed

### 6. Load Balancing

**Implementation**: `backend/core/LoadBalancer.js`

**Algorithms**:

1. **Round Robin**: Cycles through nodes sequentially
2. **Least Connections**: Routes to node with fewest active connections
3. **Weighted**: Distributes based on node capacity

**Features**:
- Health checking
- Automatic node discovery
- Request distribution statistics
- Dynamic load adjustment

### 7. MapReduce Analytics

**Implementation**: `backend/core/MapReduceEngine.js`

**Pipeline**:

1. **MAP Phase**: Parallel processing of transaction records
   ```javascript
   map(transaction) → { type, amount, timestamp }
   ```

2. **SHUFFLE Phase**: Group by transaction type
   ```javascript
   shuffle() → { deposit: [...], withdraw: [...], transfer: [...] }
   ```

3. **REDUCE Phase**: Aggregate statistics
   ```javascript
   reduce(type, values) → { total, count, average }
   ```

**API**:
```bash
POST /api/analytics/mapreduce
{
  "accountNumber": "1001"
}
```

## 📡 API Documentation

### Authentication

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "accountNumber": "1001",
  "pin": "1234"
}
```

### Accounts

#### Get Account Details
```http
GET /api/accounts/:accountNumber
```

### Transactions

#### Execute Transaction
```http
POST /api/transactions/execute
Content-Type: application/json

{
  "sourceAccount": "1001",
  "targetAccount": "1002",  // Optional for transfers
  "type": "deposit",         // deposit, withdraw, transfer
  "amount": 100
}
```

#### Get Transaction History
```http
GET /api/transactions/:accountNumber
```

#### Concurrent Transaction Test
```http
POST /api/transactions/concurrent-test
Content-Type: application/json

{
  "accountNumber": "1001",
  "transactionCount": 5
}
```

### System

#### Get System Status
```http
GET /api/system/status
```

#### Trigger Election
```http
POST /api/system/election
Content-Type: application/json

{
  "algorithm": "bully"  // or "ring"
}
```

### Analytics

#### MapReduce Analytics
```http
POST /api/analytics/mapreduce
Content-Type: application/json

{
  "accountNumber": "1001"
}
```

## 🎮 Demo Scenarios

### Scenario 1: Concurrent Transactions
1. Login to account 1001
2. Navigate to Transactions tab
3. Click "Run Concurrent Transaction Test"
4. Observe lock management and thread synchronization

### Scenario 2: Leader Election
1. Navigate to System Status tab
2. Note the current leader node
3. Use API: `POST /api/system/election` with `{"algorithm": "bully"}`
4. Observe election process in backend logs
5. Verify new leader in System Status

### Scenario 3: Distributed Transfer
1. Login to account 1001
2. Transfer $500 to account 1002
3. Observe:
   - Lock acquisition on both accounts
   - Replication across nodes
   - Load balancing in action
   - Transaction appears in both account histories

### Scenario 4: MapReduce Analytics
1. Perform multiple transactions (deposits, withdrawals, transfers)
2. Navigate to Analytics tab
3. Click "Refresh Analytics"
4. Observe MapReduce processing in backend logs
5. View aggregated statistics

## 📊 Performance Metrics

The system tracks and displays:

- **Transaction Throughput**: Transactions per second
- **Average Response Time**: Transaction completion time
- **Success Rate**: Percentage of successful transactions
- **Lock Utilization**: Active locks vs capacity
- **Replication Lag**: Time to achieve consistency
- **Load Distribution**: Requests per node
- **MapReduce Job Duration**: Analytics processing time

## 🔐 Security Features

- PIN-based authentication
- Transaction validation
- Account locking during operations
- Timeout-based deadlock prevention
- Audit logging of all operations

## 🐛 Known Limitations

1. In-memory storage (data lost on restart)
2. Simulated network latency
3. Simplified RPC protocol
4. No persistent storage layer
5. Single-server deployment (simulates distributed)

## 🚀 Future Enhancements

- [ ] Persistent database (MongoDB/PostgreSQL)
- [ ] Real distributed deployment (Docker/Kubernetes)
- [ ] Advanced deadlock detection algorithms
- [ ] Snapshot isolation
- [ ] Consensus algorithms (Raft/Paxos)
- [ ] Byzantine fault tolerance
- [ ] WebSocket for real-time updates
- [ ] Comprehensive testing suite

## 📚 References

- **Two-Phase Locking**: Database Systems Concepts (Silberschatz)
- **Bully Algorithm**: Garcia-Molina (1982)
- **Ring Algorithm**: Chang & Roberts (1979)
- **MapReduce**: Dean & Ghemawat (2004)
- **Distributed Systems**: Tanenbaum & van Steen

## 👨‍💻 Development

### Project Structure
```
DC-prototype/
├── frontend/                # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── App.js          # Main app component
│   │   └── index.js        # Entry point
│   └── package.json
├── backend/                 # Node.js backend
│   ├── core/               # Core distributed system components
│   │   ├── TransactionManager.js
│   │   ├── LockManager.js
│   │   ├── ReplicationManager.js
│   │   ├── LoadBalancer.js
│   │   ├── ElectionManager.js
│   │   └── MapReduceEngine.js
│   ├── rpc/                # RPC implementation
│   │   └── RPCServer.js
│   └── server.js           # Main server file
├── package.json
└── README.md
```

## 📝 License

This project is for educational purposes.

## 🤝 Contributing

This is a case study project. Feel free to fork and modify for your learning purposes.

---

**Built with ❤️ for learning Distributed Systems**




