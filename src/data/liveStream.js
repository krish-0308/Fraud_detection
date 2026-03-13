import { useState, useEffect, useCallback } from 'react';

const CITIES = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Pune', 'Dubai', 'Singapore', 'London', 'New York'];
const METHODS = ['UPI', 'Credit Card', 'Net Banking', 'Debit Card', 'Wallet'];
const DEVICES = ['Android', 'iOS', 'Windows', 'Mac'];
const CHANNELS = ['mobile', 'web', 'POS'];
const RULES = ['Geo Velocity Anomaly', 'High Amount Deviation', 'Device Change', 'New IP Address', 'Suspicious Velocity'];

const generateIp = () => Math.floor(Math.random() * 255) + '.' + Math.floor(Math.random() * 255) + '.' + Math.floor(Math.random() * 255) + '.' + Math.floor(Math.random() * 255);

let globalTxCounter = 9000;

export const generateSingleTransaction = (forceSuspicious = false) => {
  globalTxCounter++;
  const d = new Date();
  
  const rand = Math.random();
  let status = 'Approved';
  let riskScore = 0;
  let trend = 'Stable';
  let triggeredRules = [];

  // 10% Blocked
  if (rand < 0.10) {
    status = 'Blocked';
    riskScore = Math.floor(Math.random() * 20) + 80; // 80-99
    triggeredRules.push(RULES[Math.floor(Math.random() * RULES.length)]);
    if(Math.random() > 0.5) triggeredRules.push(RULES[Math.floor(Math.random() * RULES.length)]);
    trend = 'Increasing';
  } 
  // 15% Flagged
  else if (rand < 0.25) {
    status = 'Flagged';
    riskScore = Math.floor(Math.random() * 20) + 60; // 60-79
    triggeredRules.push(RULES[Math.floor(Math.random() * RULES.length)]);
    trend = 'Increasing';
    // Small chance Flagged falls into 'Under Investigation' for UI variety, but statistically it's in the 15% non-approved bucket
    if (Math.random() > 0.8) status = 'Under Investigation';
  } 
  // 75% Approved
  else {
    status = 'Approved';
    riskScore = Math.floor(Math.random() * 40) + 5; // 5-45
    trend = Math.random() > 0.8 ? 'Decreasing' : 'Stable';
    // Very nominal chance of Pending Review for UI variety
    if (Math.random() > 0.95) status = 'Pending Review';
  }

  // Deduplicate rules
  triggeredRules = [...new Set(triggeredRules)];

  return {
    id: 'TXN' + globalTxCounter,
    user_id: 'U' + (100 + Math.floor(Math.random() * 899)),
    amount: (Math.random() * (riskScore > 75 ? 100000 : 15000) + 100).toFixed(0),
    city: CITIES[Math.floor(Math.random() * CITIES.length)],
    device: DEVICES[Math.floor(Math.random() * DEVICES.length)],
    channel: CHANNELS[Math.floor(Math.random() * CHANNELS.length)],
    pm: METHODS[Math.floor(Math.random() * METHODS.length)],
    riskScore,
    status,
    trend,
    triggeredRules,
    time: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    ip: generateIp(),
    timestamp: d.getTime()
  };
};

const generateInitialSeed = () => {
  const seed = [];
  for (let i = 0; i < 110; i++) {
    // Generate transactions backwards in time
    const tx = generateSingleTransaction(i % 15 === 0);
    tx.time = new Date(Date.now() - (i * 120000)).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    seed.push(tx);
  }
  return seed;
};

// Initial state cache to keep data persistent across renders if needed
let cachedTransactions = generateInitialSeed();
let cachedLogs = [
  { time: new Date().toLocaleTimeString(), message: 'System initialized. Connecting to stream...' },
  { time: new Date().toLocaleTimeString(), message: 'Kafka pipeline connected.' }
];

export const useTransactionStream = (isActive = true) => {
  const [transactions, setTransactions] = useState(cachedTransactions);
  const [logs, setLogs] = useState(cachedLogs);

  const addLog = useCallback((message) => {
    const newLog = { time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), message };
    setLogs(prev => {
      const updated = [newLog, ...prev].slice(0, 50);
      cachedLogs = updated;
      return updated;
    });
  }, []);

  useEffect(() => {
    if (!isActive) return;

    const interval = setInterval(() => {
      const newTx = generateSingleTransaction(Math.random() > 0.85); // 15% chance of being forced suspicious
      
      setTransactions(prev => {
        const updated = [newTx, ...prev].slice(0, 300); // keep last 300 in memory
        cachedTransactions = updated;
        return updated;
      });

      // Simulation of sequential log events for this new transaction
      addLog('Transaction ' + newTx.id + ' received from ' + newTx.city);
      
      if (newTx.status === 'Blocked' || newTx.status === 'Flagged') {
        setTimeout(() => addLog('Risk score calculated: ' + newTx.riskScore + ' for ' + newTx.id), 600);
        setTimeout(() => addLog('Fraud rule triggered: ' + newTx.triggeredRules[0] + ' on ' + newTx.id), 1200);
        
        if(newTx.status === 'Blocked') {
          setTimeout(() => addLog('Transaction ' + newTx.id + ' AUTOMATICALLY BLOCKED'), 1800);
          setTimeout(() => addLog('SMS alert dispatched to user ' + newTx.user_id), 2400);
        }
      }

    }, Math.random() * 3000 + 2000); // Every 2-5 seconds

    return () => clearInterval(interval);
  }, [isActive, addLog]);

  // Derived dashboard metrics
  const flagged = transactions.filter(t => t.status === 'Flagged');
  const blocked = transactions.filter(t => t.status === 'Blocked');
  const potential = transactions.filter(t => (t.status === 'Under Investigation' || t.status === 'Flagged') && t.trend === 'Increasing');
  
  const totalVolume = transactions.reduce((acc, t) => acc + parseFloat(t.amount), 0);

  return {
    transactions,
    logs,
    metrics: {
      totalToday: 12800 + transactions.length, // baseline + stream
      flaggedCount: 20 + flagged.length,
      blockedCount: 5 + blocked.length,
      potentialCount: potential.length,
      totalVolume: (24000000 + totalVolume), // 2.4 Cr + stream
    },
    flagged,
    blocked,
    potential
  };
};
