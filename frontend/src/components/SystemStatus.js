import React, { useState } from 'react';
import axios from 'axios';
import './SystemStatus.css';

const SystemStatus = ({ status, onRefresh }) => {
  const [electionLoading, setElectionLoading] = useState(false);

  if (!status) {
    return <div className="loading-spinner"><div className="spinner"></div></div>;
  }

  const getNodeStatus = (node) => {
    return node.isActive ? 'active' : 'inactive';
  };

  const triggerElection = async (algorithm) => {
    setElectionLoading(true);
    try {
      const response = await axios.post('/api/system/election', { algorithm });
      alert(`${algorithm.toUpperCase()} Election Complete!\nNew Leader: Node ${response.data.leaderId}\nMessages: ${response.data.messages || 0}`);
      if (onRefresh) onRefresh();
    } catch (error) {
      alert('Election failed: ' + (error.response?.data?.error || error.message));
    } finally {
      setElectionLoading(false);
    }
  };

  return (
    <div className="system-status">
      <div className="status-header">
        <h2>System Status & Monitoring</h2>
        <p>Real-time distributed system monitoring</p>
      </div>

      <div className="status-grid">
        <div className="status-card">
          <div className="card-icon">🖥️</div>
          <h3>Nodes Status</h3>
          <div className="nodes-list">
            {status.nodes && status.nodes.map((node, index) => (
              <div key={index} className={`node-item ${getNodeStatus(node)}`}>
                <div className="node-header">
                  <span className="node-name">Node {node.id}</span>
                  <span className={`node-status-badge ${getNodeStatus(node)}`}>
                    {node.isActive ? '🟢 Active' : '🔴 Inactive'}
                  </span>
                </div>
                <div className="node-details">
                  <div className="node-detail">
                    <span className="detail-label">Load:</span>
                    <span className="detail-value">{node.load || 0}%</span>
                  </div>
                  <div className="node-detail">
                    <span className="detail-label">Requests:</span>
                    <span className="detail-value">{node.requestCount || 0}</span>
                  </div>
                  <div className="node-detail">
                    <span className="detail-label">Port:</span>
                    <span className="detail-value">{node.port}</span>
                  </div>
                  {node.isLeader && (
                    <span className="leader-badge">👑 Leader</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="status-card">
          <div className="card-icon">🔒</div>
          <h3>Lock Synchronization</h3>
          <div className="locks-info">
            <div className="lock-stat">
              <span className="lock-label">Active Locks</span>
              <span className="lock-value">{status.activeLocks || 0}</span>
            </div>
            <div className="lock-stat">
              <span className="lock-label">Waiting Transactions</span>
              <span className="lock-value">{status.waitingTransactions || 0}</span>
            </div>
            <div className="lock-stat">
              <span className="lock-label">Deadlocks Detected</span>
              <span className="lock-value">{status.deadlocks || 0}</span>
            </div>
            <div className="lock-stat">
              <span className="lock-label">Lock Type</span>
              <span className="lock-value">Two-Phase Locking</span>
            </div>
          </div>
        </div>

        <div className="status-card">
          <div className="card-icon">🧵</div>
          <h3>Thread Pool</h3>
          <div className="thread-info">
            <div className="thread-stat">
              <span className="thread-label">Active Threads</span>
              <span className="thread-value">{status.activeThreads || 0}</span>
            </div>
            <div className="thread-stat">
              <span className="thread-label">Max Threads</span>
              <span className="thread-value">{status.maxThreads || 50}</span>
            </div>
            <div className="thread-stat">
              <span className="thread-label">Queue Size</span>
              <span className="thread-value">{status.queueSize || 0}</span>
            </div>
            <div className="thread-progress">
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${((status.activeThreads || 0) / (status.maxThreads || 50)) * 100}%` }}
                ></div>
              </div>
              <span className="progress-label">
                {Math.round(((status.activeThreads || 0) / (status.maxThreads || 50)) * 100)}% Utilization
              </span>
            </div>
          </div>
        </div>

        <div className="status-card">
          <div className="card-icon">🗳️</div>
          <h3>Leader Election</h3>
          <div className="election-info">
            <div className="election-item">
              <span className="election-label">Current Leader</span>
              <span className="election-value">Node {status.leaderId || '1'}</span>
            </div>
            <div className="election-item">
              <span className="election-label">Algorithm</span>
              <span className="election-value">{status.electionAlgorithm || 'Bully'}</span>
            </div>
            <div className="election-item">
              <span className="election-label">Last Election</span>
              <span className="election-value">
                {status.lastElection ? new Date(status.lastElection).toLocaleString() : 'N/A'}
              </span>
            </div>
            <div className="election-item">
              <span className="election-label">Elections Count</span>
              <span className="election-value">{status.electionsCount || 0}</span>
            </div>
            <div className="election-buttons">
              <button 
                className="election-btn bully-btn" 
                onClick={() => triggerElection('bully')}
                disabled={electionLoading}
              >
                🥊 Trigger Bully Election
              </button>
              <button 
                className="election-btn ring-btn" 
                onClick={() => triggerElection('ring')}
                disabled={electionLoading}
              >
                💍 Trigger Ring Election
              </button>
            </div>
          </div>
        </div>

        <div className="status-card">
          <div className="card-icon">🔄</div>
          <h3>Data Replication</h3>
          <div className="replication-info">
            <div className="replication-stat">
              <span className="replication-label">Replication Factor</span>
              <span className="replication-value">{status.replicationFactor || 3}</span>
            </div>
            <div className="replication-stat">
              <span className="replication-label">Sync Status</span>
              <span className="replication-value sync-status">
                {status.syncStatus || 'In Sync'}
              </span>
            </div>
            <div className="replication-stat">
              <span className="replication-label">Pending Replications</span>
              <span className="replication-value">{status.pendingReplications || 0}</span>
            </div>
            <div className="replication-stat">
              <span className="replication-label">Consistency Model</span>
              <span className="replication-value">Strong Consistency</span>
            </div>
          </div>
        </div>

        <div className="status-card">
          <div className="card-icon">⚖️</div>
          <h3>Load Balancer</h3>
          <div className="loadbalancer-info">
            <div className="lb-stat">
              <span className="lb-label">Algorithm</span>
              <span className="lb-value">{status.loadBalancingAlgorithm || 'Round Robin'}</span>
            </div>
            <div className="lb-stat">
              <span className="lb-label">Total Requests</span>
              <span className="lb-value">{status.totalRequests || 0}</span>
            </div>
            <div className="lb-stat">
              <span className="lb-label">Avg Response Time</span>
              <span className="lb-value">{status.avgResponseTime || 0}ms</span>
            </div>
            <div className="distribution-chart">
              <div className="chart-label">Request Distribution</div>
              {status.nodes && status.nodes.map((node, index) => (
                <div key={index} className="distribution-bar">
                  <span className="bar-label">Node {node.id}</span>
                  <div className="bar">
                    <div 
                      className="bar-fill" 
                      style={{ width: `${(node.requestCount / status.totalRequests) * 100}%` }}
                    ></div>
                  </div>
                  <span className="bar-value">{node.requestCount || 0}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="status-card">
          <div className="card-icon">📊</div>
          <h3>MapReduce Analytics</h3>
          <div className="mapreduce-info">
            <div className="mr-stat">
              <span className="mr-label">Active Jobs</span>
              <span className="mr-value">{status.activeMapReduceJobs || 0}</span>
            </div>
            <div className="mr-stat">
              <span className="mr-label">Completed Jobs</span>
              <span className="mr-value">{status.completedMapReduceJobs || 0}</span>
            </div>
            <div className="mr-stat">
              <span className="mr-label">Total Processed</span>
              <span className="mr-value">{status.totalProcessedRecords || 0}</span>
            </div>
            <div className="mr-stat">
              <span className="mr-label">Last Job Duration</span>
              <span className="mr-value">{status.lastJobDuration || 0}ms</span>
            </div>
          </div>
        </div>

        <div className="status-card full-width">
          <div className="card-icon">📈</div>
          <h3>System Metrics</h3>
          <div className="metrics-grid">
            <div className="metric-card">
              <div className="metric-icon">💾</div>
              <div className="metric-content">
                <span className="metric-label">Total Accounts</span>
                <span className="metric-value">{status.totalAccounts || 0}</span>
              </div>
            </div>
            <div className="metric-card">
              <div className="metric-icon">💸</div>
              <div className="metric-content">
                <span className="metric-label">Total Transactions</span>
                <span className="metric-value">{status.totalTransactions || 0}</span>
              </div>
            </div>
            <div className="metric-card">
              <div className="metric-icon">⚡</div>
              <div className="metric-content">
                <span className="metric-label">Transactions/sec</span>
                <span className="metric-value">{status.transactionsPerSecond || 0}</span>
              </div>
            </div>
            <div className="metric-card">
              <div className="metric-icon">⏱️</div>
              <div className="metric-content">
                <span className="metric-label">Avg. Transaction Time</span>
                <span className="metric-value">{status.avgTransactionTime || 0}ms</span>
              </div>
            </div>
            <div className="metric-card">
              <div className="metric-icon">✅</div>
              <div className="metric-content">
                <span className="metric-label">Success Rate</span>
                <span className="metric-value">{status.successRate || 100}%</span>
              </div>
            </div>
            <div className="metric-card">
              <div className="metric-icon">⏰</div>
              <div className="metric-content">
                <span className="metric-label">System Uptime</span>
                <span className="metric-value">{status.uptime || '00:00:00'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SystemStatus;




