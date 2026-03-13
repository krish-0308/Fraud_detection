import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { PlayCircle, ShieldAlert, GitCommit, Activity, FileText, AlertTriangle } from 'lucide-react';
import { MOCK_USER_ID } from '../data/mockData';
import { 
  buildTransactionNetwork, 
  detectCircularPattern, 
  calculateMoneyCirculation,
  generateAISummary
} from '../utils/fraudRingEngine';

import { 
  ReactFlow, 
  MiniMap, 
  Controls, 
  Background, 
  useNodesState, 
  useEdgesState,
  MarkerType
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

// Simulation data generator for the Ring
const getRingSimulationSequence = () => {
  const d1 = new Date(); d1.setMinutes(d1.getMinutes() - 10);
  const d2 = new Date(); d2.setMinutes(d2.getMinutes() - 8);
  const d3 = new Date(); d3.setMinutes(d3.getMinutes() - 5);
  const d4 = new Date(); d4.setMinutes(d4.getMinutes() - 1);
  
  return [
    { id: 'TXN-R1', user_id: 'AC102', receiver_id: 'AC204', amount: 50000, timestamp: d1.toISOString() },
    { id: 'TXN-R2', user_id: 'AC204', receiver_id: 'AC309', amount: 30000, timestamp: d2.toISOString() },
    { id: 'TXN-R3', user_id: 'AC309', receiver_id: 'AC451', amount: 40000, timestamp: d3.toISOString() },
    { id: 'TXN-R4', user_id: 'AC451', receiver_id: 'AC102', amount: 30000, timestamp: d4.toISOString() }
  ];
};

const FraudNetworkInvestigation = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [analysis, setAnalysis] = useState(null);
  const [timeline, setTimeline] = useState([]);
  
  const triggerSimulation = () => {
    // 1. Get raw sequence
    const txns = getRingSimulationSequence();
    
    // 2. Engine processing
    const network = buildTransactionNetwork(txns);
    const cycleNodes = detectCircularPattern(network.adjList);
    
    let isFraud = false;
    let circulated = 0;
    
    if (cycleNodes) {
      isFraud = true;
      circulated = calculateMoneyCirculation(network.edges, cycleNodes);
    }
    
    // 3. Build UI State
    const initialNodes = [];
    const layoutConfig = [
      { id: 'AC102', pos: { x: 250, y: 50 }, label: 'AC102' },
      { id: 'AC204', pos: { x: 450, y: 150 }, label: 'AC204' },
      { id: 'AC309', pos: { x: 450, y: 300 }, label: 'AC309' },
      { id: 'AC451', pos: { x: 250, y: 400 }, label: 'AC451' }
    ];
    
    layoutConfig.forEach(n => {
      const isBad = cycleNodes?.includes(n.id);
      initialNodes.push({
        id: n.id,
        position: n.pos,
        data: { 
          label: (
            <div style={{ padding: '0.5rem', textAlign: 'center', minWidth: '80px' }}>
              <div style={{ fontWeight: 'bold' }}>{n.id}</div>
              <div style={{ fontSize: '0.75rem', marginTop: '0.25rem', color: isBad ? '#ffcccc' : '#ccc' }}>
                Risk: {isBad ? 92 : 12}
              </div>
            </div>
          )
        },
        style: {
          background: isBad ? '#fef2f2' : 'var(--panel-bg)',
          color: isBad ? 'var(--status-error)' : 'var(--text-main)',
          border: '1px solid ' + (isBad ? '#fca5a5' : 'var(--panel-border)'),
          borderRadius: '8px',
          boxShadow: isBad ? '0 0 10px rgba(239, 68, 68, 0.2)' : 'var(--shadow-sm)'
        }
      });
    });

    const initialEdges = network.edges.map(e => ({
      id: e.txId,
      source: e.from,
      target: e.to,
      animated: true,
      label: '₹' + e.amount.toLocaleString(),
      labelStyle: { fill: 'var(--text-main)', fontWeight: 600 },
      labelBgStyle: { fill: 'var(--panel-bg)', fillOpacity: 0.9 },
      style: { stroke: 'var(--status-warning)', strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed, color: 'var(--status-warning)' }
    }));

    setNodes(initialNodes);
    setEdges(initialEdges);
    
    // Set Analysis Dashboard Data
    setAnalysis({
      pattern: cycleNodes ? 'Circular Money Flow' : 'None',
      nodes: network.nodes,
      circulated: circulated,
      score: cycleNodes ? 92 : 15,
      summary: generateAISummary(cycleNodes ? 'Circular Money Flow' : 'Standard', network.nodes, circulated),
      flagId: 'FRD-' + Math.floor(Math.random() * 9000 + 1000)
    });

    // Generate Timeline
    const now = new Date();
    setTimeline([
      { time: new Date(now.getTime() - 4000).toLocaleTimeString(), event: 'Transaction Network Created' },
      { time: new Date(now.getTime() - 3000).toLocaleTimeString(), event: 'Circular Pattern Detected' },
      { time: new Date(now.getTime() - 2000).toLocaleTimeString(), event: 'Behavior Analysis Completed' },
      { time: new Date(now.getTime() - 1000).toLocaleTimeString(), event: 'Fraud Flag Generated' }
    ]);
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', height: '100%' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '0.5rem' }}>
        <div>
          <h1 className="text-gradient" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Fraud Network Investigation</h1>
          <p style={{ color: 'var(--text-muted)' }}>Advanced multi-node relationship tracking and behavioral analysis.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button className="btn btn-primary" onClick={triggerSimulation}>
            <PlayCircle size={16} /> Simulate Fraud Ring
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '1.5rem', flex: 1, minHeight: '600px' }}>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Summary Banner */}
          {analysis && (
            <div className="animate-fade-in" style={{ display: 'flex', gap: '1.5rem', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '1.5rem', alignItems: 'center' }}>
              <div style={{ background: '#fee2e2', padding: '1rem', borderRadius: '50%' }}>
                <ShieldAlert size={32} color="var(--status-error)" />
              </div>
              <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h3 style={{ color: 'var(--status-error)', fontSize: '1.3rem', marginBottom: '0.25rem' }}>Flag ID: {analysis.flagId}</h3>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', color: 'var(--text-muted)' }}>
                    <Badge status="error">Active Investigation</Badge>
                    <span>Severity: <strong style={{color: 'var(--status-error)'}}>Critical</strong></span>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Network Risk Score</div>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--status-error)' }}>{analysis.score}</div>
                </div>
              </div>
            </div>
          )}

          {/* Graph Visualization */}
          <Card title="Interactive Graph Visualization" className="flex-1" style={{ minHeight: '400px' }}>
            <div style={{ height: '500px', width: '100%', border: '1px solid var(--panel-border)', borderRadius: '8px', background: '#f8fafc' }}>
              {nodes.length > 0 ? (
                <ReactFlow 
                  nodes={nodes} 
                  edges={edges} 
                  onNodesChange={onNodesChange} 
                  onEdgesChange={onEdgesChange}
                  fitView
                  colorMode="light"
                >
                  <Background color="#cbd5e1" gap={20} />
                  <Controls style={{ background: 'var(--panel-bg)', fill: 'var(--primary-blue)' }} />
                </ReactFlow>
              ) : (
                <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                  Click 'Simulate Fraud Ring' to generate a network.
                </div>
              )}
            </div>
          </Card>
          
          {/* AI Evidence Conclusion */}
          {analysis && (
            <Card title="Investigation Conclusion" action={<Badge status="warning">AI Generated</Badge>}>
              <p style={{ margin: 0, lineHeight: 1.6, color: 'var(--text-main)', fontSize: '1rem' }}>
                {analysis.summary}
              </p>
            </Card>
          )}

        </div>

        {/* Right Sidebar - Analytics */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <Card title="Fraud Ring Summary">
            {analysis ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Detected Pattern</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--status-warning)' }}>
                    <GitCommit size={16} style={{ display: 'inline', marginRight: '6px' }} />
                    {analysis.pattern}
                  </div>
                </div>
                
                <div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Accounts Involved</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {analysis.nodes.map(n => <span key={n} style={{ background: '#f1f5f9', padding: '2px 8px', borderRadius: '4px', fontSize: '0.85rem', border: '1px solid var(--panel-border)' }}>{n}</span>)}
                  </div>
                </div>

                <div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Total Money Circulated</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--status-success)' }}>
                    ₹{analysis.circulated.toLocaleString()}
                  </div>
                </div>
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>Awaiting graph construction...</p>
            )}
          </Card>

          <Card title="Fraud Evidence">
            {analysis ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {[
                  { icon: <GitCommit size={14} color="var(--status-error)" />, text: 'Circular transaction loop detected' },
                  { icon: <AlertTriangle size={14} color="var(--status-warning)" />, text: 'Large transaction deviation detected' },
                  { icon: <FileText size={14} color="var(--primary-blue)" />, text: 'Multiple linked accounts detected' },
                  { icon: <Activity size={14} color="var(--status-error)" />, text: 'Rapid transfers within 10 minutes' }
                ].map((ev, i) => (
                  <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', background: '#f8fafc', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--panel-border)' }}>
                    <div style={{ marginTop: '2px' }}>{ev.icon}</div>
                    <div style={{ fontSize: '0.9rem' }}>{ev.text}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', margin: 0 }}>Awaiting evidence collection...</p>
            )}
          </Card>

          <Card title="Investigation Timeline">
             <div style={{ position: 'relative', marginTop: '1rem', paddingLeft: '1.5rem', borderLeft: '2px solid var(--panel-border)' }}>
              {timeline.length > 0 ? timeline.map((dt, i) => (
                <div key={i} style={{ position: 'relative', paddingBottom: i === timeline.length-1 ? '0' : '1.5rem' }}>
                  <div style={{ position: 'absolute', left: '-29px', top: '0', width: '24px', height: '24px', borderRadius: '50%', background: i === timeline.length-1 ? 'var(--status-error)' : 'var(--panel-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '4px solid var(--panel-bg)' }}></div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>{dt.time}</span>
                    <strong style={{ fontSize: '0.95rem', color: i === timeline.length-1 ? 'var(--status-error)' : 'var(--text-main)' }}>{dt.event}</strong>
                  </div>
                </div>
              )) : (
                <p style={{ color: 'var(--text-muted)', margin: 0, paddingBottom: '1rem' }}>Timeline idle...</p>
              )}
             </div>
          </Card>

        </div>
      </div>
    </div>
  );
};

export default FraudNetworkInvestigation;
