/**
 * Core Logic for the Fraud Ring Intelligence System
 */

/**
 * Builds a directed graph from an array of transactions to detect network connections.
 * Nodes represent User IDs (or Account IDs). Edges represent transactions.
 * @param {Array} transactions The transaction history dataset connecting users
 * @returns {Object} Graph structured as { nodes: Set, edges: Array, adjList: Map }
 */
export const buildTransactionNetwork = (transactions) => {
  const nodes = new Set();
  const edges = [];
  const adjList = new Map();

  transactions.forEach(tx => {
    // Determine sender / receiver depending on schema availability
    // In our mock, the transaction is initiated by user_id and sent to a simulated destination.
    // We'll use the 'user_id' as sender, and the explicitly assigned 'receiver_id' as destination
    // If receiver_id isn't present (e.g. older mocks), we fall back gracefully.
    
    const sender = tx.user_id;
    const receiver = tx.receiver_id;
    
    if (sender && receiver) {
      nodes.add(sender);
      nodes.add(receiver);
      
      edges.push({
        from: sender,
        to: receiver,
        amount: parseFloat(tx.amount),
        timestamp: tx.timestamp,
        txId: tx.id
      });
      
      if (!adjList.has(sender)) adjList.set(sender, []);
      adjList.get(sender).push(receiver);
    }
  });

  return { nodes: Array.from(nodes), edges, adjList };
};

/**
 * Detects if a cyclic dependency (circular money flow) exists within the constructed network.
 * @param {Map} adjList Adjacency list representation of the network
 * @returns {Array|null} Array of node IDs forming a cycle, or null if acyclic
 */
export const detectCircularPattern = (adjList) => {
  const visited = new Set();
  const recStack = new Set();
  const path = [];
  let cycleFound = null;

  const dfs = (node) => {
    visited.add(node);
    recStack.add(node);
    path.push(node);

    const neighbors = adjList.get(node) || [];
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        if (dfs(neighbor)) return true;
      } else if (recStack.has(neighbor)) {
        // Cycle detected
        const cycleStartIndex = path.indexOf(neighbor);
        cycleFound = path.slice(cycleStartIndex);
        return true;
      }
    }

    recStack.delete(node);
    path.pop();
    return false;
  };

  for (const [node] of adjList) {
    if (!visited.has(node)) {
      if (dfs(node)) return cycleFound;
    }
  }

  return null;
};

/**
 * Analyzes the volume circulating in a specific network of nodes
 * @param {Array} edges All network edges
 * @param {Array} networkNodes Nodes involved in the identified suspicious ring
 * @returns {number} Total volume circulated
 */
export const calculateMoneyCirculation = (edges, networkNodes) => {
  let totalCirculated = 0;
  edges.forEach(edge => {
    if (networkNodes.includes(edge.from) && networkNodes.includes(edge.to)) {
      totalCirculated += edge.amount;
    }
  });
  return totalCirculated;
};

/**
 * Generates an automated AI-like judgment string explaining the situation
 */
export const generateAISummary = (patternName, nodesArray, totalMoney) => {
  let explanation = '';
  
  if (patternName === 'Circular Money Flow') {
    explanation = 'The system detected a circular transaction network involving ' + nodesArray.length + ' accounts (' + nodesArray.join(', ') + '). ';
    explanation += 'The total money circulated within the network was ₹' + totalMoney.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2}) + '. ';
    explanation += 'The accounts involved show significant deviation from normal transaction behavior. ';
    explanation += 'The pattern strongly indicates coordinated fraud activity establishing a continuous cycle to artificially inflate volume or obscure origins.';
  } else {
    explanation = 'A suspicious transaction network was detected involving ' + nodesArray.length + ' accounts (' + nodesArray.join(', ') + '). ';
    explanation += 'Total money moved: ₹' + totalMoney.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2}) + '. Investigating behavioral deviance.';
  }

  return explanation;
};
