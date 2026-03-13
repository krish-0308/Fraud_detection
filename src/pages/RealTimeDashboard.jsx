import React, { useState, useEffect } from 'react';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar, Cell
} from 'recharts';
import { Activity, PlayCircle, MapPin, AlertTriangle } from 'lucide-react';
import { ComposableMap, Geographies, Geography, Marker } from 'react-simple-maps';
import { 
  generateRandomTransaction, 
  getSimulationSequence, 
  MOCK_USER_ID 
} from '../data/mockData';
import { evaluateGeoVelocity } from '../utils/geoVelocity';

// Map Topology
const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-panel" style={{ padding: '0.5rem 1rem' }}>
        <p style={{ margin: 0, color: 'var(--text-main)', fontSize: '0.85rem' }}>{label}</p>
        <p style={{ margin: 0, color: payload[0].color, fontWeight: 'bold' }}>
          {payload[0].name}: {payload[0].value}
        </p>
      </div>
    );
  }
  return null;
};

const RealTimeDashboard = () => {
  const [transactions, setTransactions] = useState([]);
  const [userHistories, setUserHistories] = useState({}); // { [userId]: [txns...] }
  const [activeAlert, setActiveAlert] = useState(null);
  const [hoveredMarker, setHoveredMarker] = useState(null);
  const [chartData, setChartData] = useState(Array(15).fill(0).map((_, i) => ({
    time: '-' + (15-i) + 's',
    volume: Math.floor(Math.random() * 5000) + 1000,
    fraud: Math.floor(Math.random() * 50)
  })));

  // Initialize data
  useEffect(() => {
    const initialTxs = Array(8).fill(0).map(() => {
      const tx = generateRandomTransaction(null, true);
      tx.isNew = false;
      return tx;
    });
    setTransactions(initialTxs);

    // Initial Histories mapping
    const initHist = {};
    initialTxs.forEach(tx => {
      if (!initHist[tx.user_id]) initHist[tx.user_id] = [];
      initHist[tx.user_id].push(tx);
    });
    setUserHistories(initHist);
  }, []);

  useEffect(() => {
    const streamInterval = setInterval(() => {
      // Create new transaction
      const newTx = generateRandomTransaction();
      
      setUserHistories(prevHist => {
        const histCopy = { ...prevHist };
        const userHist = histCopy[newTx.user_id] || [];
        
        // GEO VELOCITY ENGINE RUN:
        const fraudResult = evaluateGeoVelocity(userHist, newTx);
        
        if (fraudResult) {
          // Trigger rule
          newTx.status = 'Blocked';
          newTx.statusColor = 'error';
          newTx.riskScore = Math.max(90, newTx.riskScore + fraudResult.riskScoreAdjustment);
          newTx.fraudScore = (newTx.riskScore / 100).toFixed(2);
          newTx.fraudDetails = fraudResult;
          
          setActiveAlert({
            tx: newTx,
            history: userHist,
            details: fraudResult
          });
        }
        
        histCopy[newTx.user_id] = [...userHist, newTx].slice(-5); // Keep last 5
        return histCopy;
      });
      
      setTransactions(prev => {
        const updated = [newTx, ...prev].slice(0, 8);
        return updated.map((tx, idx) => idx === 0 ? tx : { ...tx, isNew: false });
      });
      
      setChartData(prev => {
        const newPoint = {
          time: new Date().toLocaleTimeString([], { hour12: false, second: '2-digit', minute: '2-digit' }),
          volume: Math.floor(Math.random() * 5000) + 1000,
          fraud: Math.floor(Math.random() * 50) + (newTx.status === 'Blocked' ? 10 : 0)
        };
        return [...prev.slice(1), newPoint];
      });
    }, 2500);

    return () => clearInterval(streamInterval);
  }, []);

  // Simulator
  const triggerSimulation = () => {
    setActiveAlert(null); // clear existing
    const sequence = getSimulationSequence();
    
    // Inject sequence sequentially
    sequence.forEach((tx, idx) => {
      setTimeout(() => {
        setUserHistories(prevHist => {
          const histCopy = { ...prevHist };
          const userHist = histCopy[tx.user_id] || [];
          
          // Re-evaluate fraud for the current simulated transaction using existing history
          const fraudResult = evaluateGeoVelocity(userHist, tx);
          
          if (fraudResult) {
            tx.status = 'Blocked';
            tx.statusColor = 'error';
            tx.riskScore = Math.max(90, tx.riskScore + fraudResult.riskScoreAdjustment);
            tx.fraudScore = (tx.riskScore / 100).toFixed(2);
            tx.fraudDetails = fraudResult;
            
            setActiveAlert({
              tx: tx,
              history: userHist,
              details: fraudResult
            });
          }
          
          histCopy[tx.user_id] = [...userHist, tx].slice(-5);
          return histCopy;
        });

        setTransactions(prev => {
          return [tx, ...prev.map(p => ({...p, isNew: false}))].slice(0, 8);
        });

      }, idx * 1500); // 1.5s delay between simulated transactions
    });
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '0.5rem' }}>
        <div>
          <h1 className="text-gradient" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Real-Time Stream & Velocity Track</h1>
          <p style={{ color: 'var(--text-muted)' }}>Monitoring live transaction feed and multi-point travel velocities.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button className="btn btn-primary" onClick={triggerSimulation}>
            <PlayCircle size={16} /> Simulate Impossible Travel
          </button>
          <Badge status="success"><Activity size={14} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} /> Live Connection</Badge>
        </div>
      </div>

      <div className="grid-cols-2">
        {/* World Map Component */}
        <Card title="Global Velocity Map" action={<Badge status="warning">Geo Engine Active</Badge>}>
          <div style={{ position: 'relative', height: '350px', width: '100%', background: 'var(--bg-color)', borderRadius: '8px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.05)' }}>
            <ComposableMap projectionConfig={{ scale: 120, center: [0, 20] }} width={800} height={350}>
              <Geographies geography={geoUrl}>
                {({ geographies }) =>
                  geographies.map(geo => (
                    <Geography 
                      key={geo.rsmKey} 
                      geography={geo} 
                      fill="#f1f5f9" 
                      stroke="#cbd5e1"
                      strokeWidth={0.5}
                    />
                  ))
                }
              </Geographies>
              
              {transactions.map((tx) => {
                if (!tx.longitude || !tx.latitude) return null;
                const isFraud = tx.status === 'Blocked';
                return (
                  <Marker 
                    key={tx.id} 
                    coordinates={[tx.longitude, tx.latitude]}
                    onMouseEnter={() => setHoveredMarker(tx)}
                    onMouseLeave={() => setHoveredMarker(null)}
                  >
                    <g fill="none" stroke={isFraud ? 'var(--status-error)' : 'var(--status-success)'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" transform="translate(-12, -24)">
                      <circle cx="12" cy="10" r="3" fill={isFraud ? 'var(--status-error)' : 'var(--status-success)'} />
                      <path d="M12 21.7C17.3 17 20 13 20 10a8 8 0 1 0-16 0c0 3 2.7 7 8 11.7z" />
                    </g>
                    {isFraud && (
                      <circle r="14" fill="var(--status-error)" opacity="0.3">
                        <animate attributeName="r" from="4" to="24" dur="1.5s" repeatCount="indefinite" />
                        <animate attributeName="opacity" from="0.6" to="0" dur="1.5s" repeatCount="indefinite" />
                      </circle>
                    )}
                  </Marker>
                );
              })}
            </ComposableMap>
            {hoveredMarker && (
              <div style={{
                position: 'absolute',
                background: '#ffffff',
                border: '1px solid var(--panel-border)',
                boxShadow: 'var(--shadow-md)',
                padding: '0.75rem 1rem',
                borderRadius: '8px',
                pointerEvents: 'none',
                zIndex: 10,
                top: '10px',
                right: '10px',
                minWidth: '200px'
              }}>
                <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{hoveredMarker.city}, {hoveredMarker.country}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Amount: ${hoveredMarker.amount}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Risk Score: {hoveredMarker.riskScore}</div>
                {hoveredMarker.status === 'Blocked' && hoveredMarker.fraudDetails && (
                  <div style={{ fontSize: '0.85rem', color: 'var(--status-error)', marginTop: '0.25rem' }}>
                    Reason: {hoveredMarker.fraudDetails.ruleTriggered}
                  </div>
                )}
              </div>
            )}
          </div>
        </Card>

        {/* Traffic Area Chart */}
        <Card title="Traffic & Fraud Volume (per sec)">
          <div style={{ height: '350px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorVol" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary-blue)" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="var(--primary-blue)" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorFraud" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--status-error)" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="var(--status-error)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis yAxisId="left" stroke="var(--text-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => (v/1000) + 'k'} />
                <YAxis yAxisId="right" orientation="right" stroke="var(--status-error)" fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip content={<CustomTooltip />} />
                <Area yAxisId="left" type="monotone" dataKey="volume" stroke="var(--primary-blue)" strokeWidth={2} fillOpacity={1} fill="url(#colorVol)" name="Trx Volume" animationDuration={500} />
                <Area yAxisId="right" type="step" dataKey="fraud" stroke="var(--status-error)" strokeWidth={2} fillOpacity={1} fill="url(#colorFraud)" name="Fraud Blocked" animationDuration={500} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {activeAlert && (
        <div className="animate-fade-in" style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '1.5rem', display: 'flex', gap: '2rem', alignItems: 'center' }}>
          <div style={{ background: '#fee2e2', padding: '1rem', borderRadius: '50%' }}>
            <AlertTriangle size={32} color="var(--status-error)" />
          </div>
          <div>
            <h3 style={{ color: 'var(--status-error)', fontSize: '1.2rem', marginBottom: '0.5rem' }}>Rule Triggered: Impossible Travel</h3>
            <p style={{ color: 'var(--text-main)', margin: 0, lineHeight: '1.5' }}>
              User <strong>{activeAlert.tx.user_id}</strong> jumped <strong>{activeAlert.details.distanceKm.toLocaleString()} km</strong> from {activeAlert.details.violatingTransaction.city} to {activeAlert.tx.city} in only <strong>{activeAlert.details.timeDiffMins} minutes</strong>.<br/>
              Required travel speed: <strong>{activeAlert.details.speedKmh.toLocaleString()} km/h</strong>. Transaction automatically blocked.
            </p>
          </div>
        </div>
      )}

      {/* Live Table */}
      <Card title="Live Transaction Stream" action={<div className="stream-pulse">Streaming</div>}>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Txn ID</th>
                <th>User ID</th>
                <th>Time</th>
                <th>Amount</th>
                <th>Location</th>
                <th>Channel</th>
                <th>Risk Score</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id} className={tx.isNew ? 'row-new' : ''}>
                  <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>{tx.id}</td>
                  <td style={{ fontWeight: '500' }}>{tx.user_id}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{tx.displayTime}</td>
                  <td style={{ fontWeight: '500' }}>${tx.amount}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <MapPin size={12} color="var(--text-muted)" /> {tx.city}, {tx.country}
                    </div>
                  </td>
                  <td style={{ textTransform: 'capitalize' }}>{tx.transaction_channel}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div style={{ 
                        width: '40px', height: '4px', background: '#e2e8f0', borderRadius: '2px', overflow: 'hidden'
                      }}>
                        <div style={{ 
                          height: '100%', 
                          width: tx.riskScore + '%',
                          background: tx.riskScore > 75 ? 'var(--status-error)' : tx.riskScore > 40 ? 'var(--status-warning)' : 'var(--status-success)'
                        }} />
                      </div>
                      <span style={{ fontSize: '0.85rem' }}>{tx.riskScore > 100 ? 100 : tx.riskScore}</span>
                    </div>
                  </td>
                  <td>
                    <Badge status={tx.statusColor}>{tx.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      
    </div>
  );
};

export default RealTimeDashboard;
