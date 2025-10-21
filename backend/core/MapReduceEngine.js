/**
 * MapReduce Engine for distributed analytics processing
 * Processes transaction data in parallel across nodes
 */
class MapReduceEngine {
  constructor() {
    this.activeJobs = 0;
    this.completedJobs = 0;
    this.totalProcessedRecords = 0;
    this.jobHistory = [];
    this.lastJobDuration = 0;
    
    // Simulated worker nodes
    this.workers = [
      { id: 1, status: 'idle', currentJob: null },
      { id: 2, status: 'idle', currentJob: null },
      { id: 3, status: 'idle', currentJob: null }
    ];
  }

  /**
   * Analyze transactions using MapReduce paradigm
   */
  async analyzeTransactions(transactions) {
    const startTime = Date.now();
    this.activeJobs++;
    
    try {
      console.log('\n📊 MapReduce Job Started');
      console.log(`   Input: ${transactions.length} transaction records`);
      
      // Step 1: MAP phase - partition data across workers
      const mapResults = await this.mapPhase(transactions);
      console.log(`   MAP phase: Processed ${mapResults.length} partitions`);
      
      // Step 2: SHUFFLE phase - group by key
      const shuffled = this.shufflePhase(mapResults);
      console.log(`   SHUFFLE phase: Grouped into ${Object.keys(shuffled).length} categories`);
      
      // Step 3: REDUCE phase - aggregate results
      const reduceResults = await this.reducePhase(shuffled);
      console.log(`   REDUCE phase: Generated final analytics`);
      
      const endTime = Date.now();
      const duration = endTime - startTime;
      
      this.completedJobs++;
      this.activeJobs--;
      this.totalProcessedRecords += transactions.length;
      this.lastJobDuration = duration;
      
      // Store job history
      this.jobHistory.push({
        jobId: `job-${this.completedJobs}`,
        startTime,
        endTime,
        duration,
        recordsProcessed: transactions.length,
        mapTasks: mapResults.length,
        reduceGroups: Object.keys(shuffled).length
      });
      
      console.log(`✅ MapReduce Job Completed in ${duration}ms\n`);
      
      return {
        ...reduceResults,
        mapRecordsProcessed: transactions.length,
        mapTasks: mapResults.length,
        reduceGroups: Object.keys(shuffled).length,
        reduceTasks: 1,
        mapTime: Math.round(duration * 0.6),
        reduceTime: Math.round(duration * 0.3),
        totalProcessingTime: duration,
        nodesUsed: this.workers.length,
        dataShuffled: `${(transactions.length * 0.1).toFixed(1)}KB`
      };
      
    } catch (error) {
      this.activeJobs--;
      throw error;
    }
  }

  /**
   * MAP Phase: Process transactions in parallel
   * Each worker processes a partition of data
   */
  async mapPhase(transactions) {
    const partitionSize = Math.ceil(transactions.length / this.workers.length);
    const partitions = [];
    
    // Partition data
    for (let i = 0; i < transactions.length; i += partitionSize) {
      partitions.push(transactions.slice(i, i + partitionSize));
    }
    
    // Map function: Extract key-value pairs
    const mapFunction = (transaction) => {
      return {
        type: transaction.type,
        amount: transaction.amount,
        timestamp: transaction.timestamp
      };
    };
    
    // Process partitions in parallel (simulate with promises)
    const mapPromises = partitions.map((partition, index) => {
      return this.executeMapTask(partition, mapFunction, index);
    });
    
    const results = await Promise.all(mapPromises);
    
    // Flatten results
    return results.flat();
  }

  /**
   * Execute map task on a worker
   */
  async executeMapTask(partition, mapFunction, workerId) {
    return new Promise((resolve) => {
      // Simulate processing time
      const processingTime = Math.random() * 30 + 20; // 20-50ms
      
      setTimeout(() => {
        const mapped = partition.map(mapFunction);
        resolve(mapped);
      }, processingTime);
    });
  }

  /**
   * SHUFFLE Phase: Group mapped data by key
   */
  shufflePhase(mapResults) {
    const grouped = {};
    
    mapResults.forEach(item => {
      const key = item.type;
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(item);
    });
    
    return grouped;
  }

  /**
   * REDUCE Phase: Aggregate grouped data
   */
  async reducePhase(shuffledData) {
    // Reduce function: Aggregate statistics
    const reduceFunction = (key, values) => {
      const total = values.reduce((sum, item) => sum + item.amount, 0);
      const count = values.length;
      const avg = count > 0 ? total / count : 0;
      
      return {
        type: key,
        total,
        count,
        average: avg
      };
    };
    
    // Process each group
    const reducePromises = Object.entries(shuffledData).map(([key, values]) => {
      return this.executeReduceTask(key, values, reduceFunction);
    });
    
    const results = await Promise.all(reducePromises);
    
    // Format final output
    const analytics = {
      totalDeposits: 0,
      totalWithdrawals: 0,
      totalTransfers: 0,
      depositCount: 0,
      withdrawalCount: 0,
      transferCount: 0,
      totalTransactions: 0,
      avgTransactionAmount: 0
    };
    
    results.forEach(result => {
      if (result.type === 'deposit') {
        analytics.totalDeposits = result.total;
        analytics.depositCount = result.count;
      } else if (result.type === 'withdraw') {
        analytics.totalWithdrawals = result.total;
        analytics.withdrawalCount = result.count;
      } else if (result.type === 'transfer') {
        analytics.totalTransfers = result.total;
        analytics.transferCount = result.count;
      }
    });
    
    analytics.totalTransactions = analytics.depositCount + analytics.withdrawalCount + analytics.transferCount;
    
    if (analytics.totalTransactions > 0) {
      const totalAmount = analytics.totalDeposits + analytics.totalWithdrawals + analytics.totalTransfers;
      analytics.avgTransactionAmount = totalAmount / analytics.totalTransactions;
    }
    
    return analytics;
  }

  /**
   * Execute reduce task
   */
  async executeReduceTask(key, values, reduceFunction) {
    return new Promise((resolve) => {
      // Simulate processing time
      const processingTime = Math.random() * 20 + 10; // 10-30ms
      
      setTimeout(() => {
        const result = reduceFunction(key, values);
        resolve(result);
      }, processingTime);
    });
  }

  /**
   * Word Count example (classic MapReduce demo)
   */
  async wordCount(documents) {
    const startTime = Date.now();
    
    // MAP: Emit (word, 1) for each word
    const mapFunction = (doc) => {
      const words = doc.split(/\s+/);
      return words.map(word => ({ key: word.toLowerCase(), value: 1 }));
    };
    
    const mapped = documents.map(mapFunction).flat();
    
    // SHUFFLE: Group by word
    const grouped = {};
    mapped.forEach(item => {
      if (!grouped[item.key]) {
        grouped[item.key] = [];
      }
      grouped[item.key].push(item.value);
    });
    
    // REDUCE: Sum counts
    const reduced = {};
    Object.entries(grouped).forEach(([key, values]) => {
      reduced[key] = values.reduce((sum, val) => sum + val, 0);
    });
    
    const duration = Date.now() - startTime;
    
    return {
      wordCounts: reduced,
      totalWords: mapped.length,
      uniqueWords: Object.keys(reduced).length,
      processingTime: duration
    };
  }

  /**
   * Statistics and monitoring
   */
  getActiveJobsCount() {
    return this.activeJobs;
  }

  getCompletedJobsCount() {
    return this.completedJobs;
  }

  getTotalProcessedRecords() {
    return this.totalProcessedRecords;
  }

  getLastJobDuration() {
    return this.lastJobDuration;
  }

  getJobHistory(limit = 10) {
    return this.jobHistory.slice(-limit);
  }

  getWorkerStatus() {
    return this.workers.map(w => ({ ...w }));
  }

  /**
   * Get performance metrics
   */
  getPerformanceMetrics() {
    if (this.jobHistory.length === 0) {
      return {
        avgJobDuration: 0,
        throughput: 0,
        totalRecords: 0
      };
    }
    
    const totalDuration = this.jobHistory.reduce((sum, job) => sum + job.duration, 0);
    const avgDuration = totalDuration / this.jobHistory.length;
    const throughput = this.totalProcessedRecords / (totalDuration / 1000); // records per second
    
    return {
      avgJobDuration: Math.round(avgDuration),
      throughput: Math.round(throughput),
      totalRecords: this.totalProcessedRecords,
      totalJobs: this.completedJobs
    };
  }
}

module.exports = MapReduceEngine;




