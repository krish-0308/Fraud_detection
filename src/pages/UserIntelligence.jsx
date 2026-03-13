import React, { useState } from 'react';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { useTransactionStream } from '../data/liveStream';
import { Search, ShieldAlert, CreditCard, Crosshair, MapPin, Smartphone, Activity, CheckCircle, XCircle, AlertTriangle, ArrowRight } from 'lucide-react';

const formatCurrency = (val) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

const getStatusBadge = (status) => {
  if (status === 'Blocked') return <Badge status="error">Blocked</Badge>;
  if (status === 'Flagged') return <Badge status="warning">Flagged</Badge>;
  if (status === 'Under Investigation') return <Badge status="info">Under Investigation</Badge>;
  if (status === 'Pending Review') return <Badge status="warning">Pending</Badge>;
  return <Badge status="success">Completed</Badge>;
};

const UserIntelligence = () => {
  const { transactions } = useTransactionStream(true);
  const [searchInput, setSearchInput] = useState('');
  const [activeUserId, setActiveUserId] = useState(null);

  const [adminOverrides, setAdminOverrides] = useState({});

  const handleSearch = (e) => {
    e.preventDefault();
    if(searchInput.trim()) {
      setActiveUserId(searchInput.trim().toUpperCase());
    }
  };

  // 1) Apply Admin Overrides to global stream first
  const mappedTransactions = transactions.map(t => {
    if (adminOverrides[t.user_id]) {
      const override = adminOverrides[t.user_id];
      if (override.action === 'TERMINATE') {
        return { ...t, status: 'Blocked', trend: 'Increasing' }; // Retroactively fail all
      } else if (override.action === 'APPROVE' && t.id === override.targetTx) {
        return { ...t, status: 'Approved', trend: 'Stable', riskScore: 10 }; // Retroactively trust the specifically disputed tx
      }
    }
    return t;
  });

  // Derive User Data
  const userHistory = activeUserId ? mappedTransactions.filter(t => t.user_id === activeUserId).sort((a,b) => a.timestamp - b.timestamp) : [];
  
  // Aggregate Metrics
  const totalTxs = userHistory.length;
  const totalVolume = userHistory.reduce((acc, t) => acc + parseFloat(t.amount), 0);
  const avgValue = totalTxs > 0 ? (totalVolume / totalTxs) : 0;
  
  const completedCount = userHistory.filter(t => t.status === 'Approved').length;
  const blockedCount = userHistory.filter(t => t.status === 'Blocked').length;
  const flaggedCount = userHistory.filter(t => t.status === 'Flagged' || t.status === 'Under Investigation').length;
  const pendingCount = userHistory.filter(t => t.status === 'Pending Review').length;

  // Behavior Mappings
  const locCounts = {};
  const deviceCounts = {};
  const methodCounts = {};
  
  userHistory.forEach(t => {
    locCounts[t.city] = (locCounts[t.city] || 0) + 1;
    deviceCounts[t.device] = (deviceCounts[t.device] || 0) + 1;
    methodCounts[t.pm] = (methodCounts[t.pm] || 0) + 1;
  });

  const getTop = (obj) => Object.entries(obj).sort((a,b) => b[1] - a[1])[0]?.[0] || 'N/A';
  const topLoc = getTop(locCounts);
  const topDevice = getTop(deviceCounts);
  const topMethod = getTop(methodCounts);

  // Anomaly checks
  const hasGeoAnomaly = userHistory.some(t => t.triggeredRules?.includes('Geo Velocity Anomaly') || t.triggeredRules?.includes('Impossible Travel'));
  const hasHighAmount = userHistory.some(t => t.triggeredRules?.includes('High Amount Deviation') || parseFloat(t.amount) > (avgValue * 3));

  // --- Master Dashboard Computations (No User Selected) ---
  const userVolumes = {};
  const userTxCounts = {};
  const blockedUsersMap = new Map();

  mappedTransactions.forEach(t => {
    // Volume & Counts
    if (!userVolumes[t.user_id]) {
      userVolumes[t.user_id] = 0;
      userTxCounts[t.user_id] = 0;
    }
    userVolumes[t.user_id] += parseFloat(t.amount);
    userTxCounts[t.user_id] += 1;

    // Blocked Accounts
    if (t.status === 'Blocked') {
      if (!blockedUsersMap.has(t.user_id)) {
        blockedUsersMap.set(t.user_id, { id: t.user_id, amount: parseFloat(t.amount), time: t.time, reason: t.triggeredRules?.[0] || 'High Risk Score', score: t.riskScore });
      }
    }
  });

  const topTransactors = Object.keys(userVolumes)
    .map(uid => ({ id: uid, volume: userVolumes[uid], count: userTxCounts[uid] }))
    .sort((a, b) => b.volume - a.volume)
    .slice(0, 5);

  const recentlyBlocked = Array.from(blockedUsersMap.values()).slice(0, 5);


  return (
    <div className="animate-fade-in flex-col" style={{ gap: '1.5rem', height: '100%' }}>
      
      <div>
        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.25rem', color: 'var(--text-main)', fontWeight: 700 }}>User Transaction Intelligence</h1>
        <p style={{ color: 'var(--text-muted)' }}>Retrieve and analyze complete behavior histories for specific accounts.</p>
      </div>

      {/* Global Search Bar */}
      <Card>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1, maxWidth: '600px' }}>
            <Search size={20} color="var(--primary-blue)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
            <input 
              type="text" 
              className="input-field" 
              placeholder="Search User ID (e.g. U145, U301)..." 
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              style={{ paddingLeft: '3rem', fontSize: '1.1rem', padding: '0.8rem 1rem 0.8rem 3rem' }}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ padding: '0.8rem 1.5rem', fontSize: '1rem' }}>
            Analyze User
          </button>
        </form>
      </Card>

      {!activeUserId && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginTop: '1rem' }}>
          
          <Card title="Top Transacting Accounts (Today)">
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>User ID</th>
                    <th>Total Volume</th>
                    <th>Txn Count</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {topTransactors.map(u => (
                    <tr key={u.id}>
                      <td style={{ fontWeight: 600, fontFamily: 'monospace' }}>{u.id}</td>
                      <td style={{ color: 'var(--primary-blue)', fontWeight: 600 }}>{formatCurrency(u.volume)}</td>
                      <td>{u.count}</td>
                      <td>
                        <button 
                          className="btn" 
                          style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem', background: '#f8fafc', border: '1px solid var(--panel-border)' }}
                          onClick={() => { setSearchInput(u.id); setActiveUserId(u.id); }}
                        >
                          Analyze
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card title="Recently Blocked Accounts">
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>User ID</th>
                    <th>Attempted</th>
                    <th>Reason</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentlyBlocked.map(u => (
                    <tr key={u.id}>
                      <td style={{ fontWeight: 600, fontFamily: 'monospace', color: 'var(--status-error)' }}>{u.id}</td>
                      <td style={{ fontWeight: 600 }}>{formatCurrency(u.amount)}</td>
                      <td style={{ fontSize: '0.85rem' }}>{u.reason}</td>
                      <td>
                        <button 
                          className="btn" 
                          style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem', background: '#fef2f2', color: 'var(--status-error)', border: '1px solid #fca5a5' }}
                          onClick={() => { setSearchInput(u.id); setActiveUserId(u.id); }}
                        >
                          Investigate
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

        </div>
      )}

      {activeUserId && userHistory.length === 0 && (
        <Card>
          <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <Search size={48} style={{ opacity: 0.2, margin: '0 auto 1rem auto' }} />
            <h3>No transaction history found for {activeUserId}</h3>
            <p>Ensure the ID is correct or wait for pipeline ingestion.</p>
          </div>
        </Card>
      )}

      {activeUserId && userHistory.length > 0 && (
        <div className="animate-fade-in flex-col" style={{ gap: '1.5rem' }}>
          
          {/* Top Info Ribbon */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
            <div className="glass-panel" style={{ padding: '1.25rem', borderLeft: '4px solid var(--status-success)' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Completed</span>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)' }}>{completedCount}</div>
            </div>
            <div className="glass-panel" style={{ padding: '1.25rem', borderLeft: '4px solid var(--status-error)' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Blocked</span>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--status-error)' }}>{blockedCount}</div>
            </div>
            <div className="glass-panel" style={{ padding: '1.25rem', borderLeft: '4px solid var(--status-warning)' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Flagged</span>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--status-warning)' }}>{flaggedCount}</div>
            </div>
            <div className="glass-panel" style={{ padding: '1.25rem', borderLeft: '4px solid var(--text-muted)' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Pending</span>
              <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-muted)' }}>{pendingCount}</div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '1.5rem', alignItems: 'flex-start' }}>
            
            {/* Left Column (Table & Vis) */}
            <div className="flex-col" style={{ gap: '1.5rem' }}>
              
              <Card title={`Transaction History: ${activeUserId}`}>
                <div className="table-wrapper" style={{ maxHeight: '400px' }}>
                  <table className="data-table">
                    <thead style={{ position: 'sticky', top: 0 }}>
                      <tr><th>ID</th><th>Amount</th><th>Location</th><th>Device</th><th>Method</th><th>Score</th><th>Status</th><th>Time</th></tr>
                    </thead>
                    <tbody>
                      {userHistory.slice().reverse().map(tx => (
                        <tr key={tx.id}>
                          <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{tx.id}</td>
                          <td style={{ fontWeight: 600 }}>{formatCurrency(tx.amount)}</td>
                          <td>{tx.city}</td>
                          <td>{tx.device}</td>
                          <td>{tx.pm}</td>
                          <td style={{ fontWeight: 600, color: tx.riskScore > 75 ? 'var(--status-error)' : 'var(--text-main)' }}>{tx.riskScore}</td>
                          <td>{getStatusBadge(tx.status)}</td>
                          <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{tx.time}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>

              <Card title="Linear Transaction Flow Visualization" action={<Activity size={18} color="var(--text-muted)"/>}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center', padding: '1rem', background: '#f8fafc', borderRadius: '6px', border: '1px solid var(--panel-border)' }}>
                  {userHistory.map((h, i) => {
                    const isFraudly = h.status === 'Blocked';
                    return (
                      <React.Fragment key={h.id}>
                        <div style={{ 
                          background: isFraudly ? '#fef2f2' : '#ffffff', 
                          border: `1px solid ${isFraudly ? '#fecaca' : 'var(--panel-border)'}`,
                          padding: '0.5rem 0.75rem', 
                          borderRadius: '6px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.2rem'
                        }}>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{h.time}</span>
                          <span style={{ fontWeight: 600, fontSize: '0.9rem', color: isFraudly ? 'var(--status-error)' : 'var(--text-main)' }}>{h.city}</span>
                          <span style={{ fontWeight: 600, fontSize: '0.8rem', color: isFraudly ? 'var(--status-error)' : 'var(--status-success)' }}>{formatCurrency(h.amount)}</span>
                        </div>
                        {i < userHistory.length - 1 && (
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                            <ArrowRight size={16} />
                            {isFraudly && <span style={{ fontSize: '0.7rem', color: 'var(--status-error)', fontWeight: 700, marginTop: '2px' }}>IMPOSSIBLE TRAVEL</span>}
                          </div>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              </Card>

            </div>

            {/* Right Column (Behavior & Actions) */}
            <div className="flex-col" style={{ gap: '1.5rem' }}>
              
              <Card title="Customer Overview" action={<Crosshair size={18} color="var(--primary-blue)" />}>
                <div className="flex-col" style={{ gap: '0.75rem' }}>
                  <div className="flex-between" style={{ paddingBottom: '0.5rem', borderBottom: '1px solid var(--panel-border)' }}>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Account Created</span>
                    <span style={{ fontWeight: 500, fontSize: '0.9rem' }}>Jan 2023</span>
                  </div>
                  <div className="flex-between" style={{ paddingBottom: '0.5rem', borderBottom: '1px solid var(--panel-border)' }}>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Total Transactions</span>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{totalTxs}</span>
                  </div>
                  <div className="flex-between" style={{ paddingBottom: '0.5rem', borderBottom: '1px solid var(--panel-border)' }}>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Total Volume</span>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--primary-blue)' }}>{formatCurrency(totalVolume)}</span>
                  </div>
                  <div className="flex-between">
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Average Txn</span>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{formatCurrency(avgValue)}</span>
                  </div>
                </div>
              </Card>

              <Card title="Behavior Analysis" action={<Activity size={18} color="var(--status-warning)" />}>
                 <div className="flex-col" style={{ gap: '0.75rem' }}>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#f8fafc', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--panel-border)' }}>
                     <MapPin size={16} color="var(--text-muted)" />
                     <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Common Location: <strong style={{ color: 'var(--text-main)'}}>{topLoc}</strong></span>
                   </div>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#f8fafc', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--panel-border)' }}>
                     <Smartphone size={16} color="var(--text-muted)" />
                     <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Most Used Device: <strong style={{ color: 'var(--text-main)'}}>{topDevice}</strong></span>
                   </div>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#f8fafc', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--panel-border)' }}>
                     <CreditCard size={16} color="var(--text-muted)" />
                     <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Top Payment Method: <strong style={{ color: 'var(--text-main)'}}>{topMethod}</strong></span>
                   </div>
                   <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#f8fafc', padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--panel-border)' }}>
                     <Activity size={16} color="var(--text-muted)" />
                     <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Typical Range: <strong style={{ color: 'var(--text-main)'}}>₹500 - ₹{(avgValue * 1.5).toFixed(0)}</strong></span>
                   </div>
                 </div>
              </Card>

              {(hasGeoAnomaly || hasHighAmount || blockedCount > 0) && (
                <Card title="Suspicious Patterns" action={<ShieldAlert size={18} color="var(--status-error)" />}>
                  <div className="flex-col" style={{ gap: '0.5rem' }}>
                    {hasGeoAnomaly && <div style={{ color: 'var(--status-error)', fontSize: '0.85rem', fontWeight: 600, background: '#fef2f2', padding: '0.5rem', borderRadius: '4px' }}>⚠️ Geo location anomaly detected</div>}
                    {hasHighAmount && <div style={{ color: 'var(--status-error)', fontSize: '0.85rem', fontWeight: 600, background: '#fef2f2', padding: '0.5rem', borderRadius: '4px' }}>⚠️ Unusual transaction amount deviation</div>}
                    {blockedCount > 1 && <div style={{ color: 'var(--status-error)', fontSize: '0.85rem', fontWeight: 600, background: '#fef2f2', padding: '0.5rem', borderRadius: '4px' }}>⚠️ High frequency of blocked attempts</div>}
                  </div>
                </Card>
              )}

              <Card title="Customer Response Workflow">
                <div className="flex-col" style={{ gap: '1rem' }}>
                  
                  {/* SMS Status Simulation */}
                  <div style={{ background: '#f8fafc', padding: '0.75rem', borderRadius: '6px', border: '1px solid var(--panel-border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Automated Alert SMS</span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--status-success)', fontWeight: 600 }}>Delivered</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Customer Response:</span>
                      {hasGeoAnomaly ? (
                         <span style={{ fontSize: '0.85rem', color: 'var(--status-error)', fontWeight: 600 }}>"NO, NOT ME." (Disputed)</span>
                      ) : (
                         <span style={{ fontSize: '0.85rem', color: 'var(--status-success)', fontWeight: 600 }}>"YES" (Approved)</span>
                      )}
                    </div>
                  </div>

                  {/* Contextual Actions */}
                  <div className="flex-col" style={{ gap: '0.5rem' }}>
                    
                    {adminOverrides[activeUserId]?.action === 'TERMINATE' ? (
                      <button className="btn" disabled style={{ background: '#f1f5f9', color: '#94a3b8', borderColor: '#e2e8f0', width: '100%', justifyContent: 'center' }}>
                        <XCircle size={16} /> Account Terminated
                      </button>
                    ) : (
                      <>
                        {adminOverrides[activeUserId]?.action === 'APPROVE' ? (
                          <button className="btn" disabled style={{ background: '#f1f5f9', color: '#94a3b8', borderColor: '#e2e8f0', width: '100%', justifyContent: 'center' }}>
                            <CheckCircle size={16} /> Transaction Approved
                          </button>
                        ) : (
                          <button 
                            className="btn" 
                            disabled={hasGeoAnomaly} 
                            style={{ background: hasGeoAnomaly ? '#f1f5f9' : '#dcfce7', color: hasGeoAnomaly ? '#94a3b8' : '#15803d', borderColor: hasGeoAnomaly ? '#e2e8f0' : '#86efac', width: '100%', justifyContent: 'center' }}
                            onClick={() => {
                              const latestIssue = userHistory.filter(t => t.status !== 'Approved').reverse()[0];
                              if(latestIssue) {
                                setAdminOverrides(prev => ({...prev, [activeUserId]: { action: 'APPROVE', targetTx: latestIssue.id }}));
                              }
                            }}
                          >
                            <CheckCircle size={16} /> Admin: Approve Transaction
                          </button>
                        )}
                        
                        <button 
                          className="btn" 
                          style={{ background: '#fee2e2', color: '#b91c1c', borderColor: '#fca5a5', width: '100%', justifyContent: 'center' }}
                          onClick={() => {
                            setAdminOverrides(prev => ({...prev, [activeUserId]: { action: 'TERMINATE' }}));
                          }}
                        >
                          <XCircle size={16} /> Admin: Terminate Account
                        </button>
                        
                        <button className="btn" style={{ background: '#fef3c7', color: '#b45309', borderColor: '#fcd34d', width: '100%', justifyContent: 'center' }}>
                          <AlertTriangle size={16} /> Escalate to Tier 2 Fraud
                        </button>
                      </>
                    )}
                    
                  </div>

                </div>
              </Card>

            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default UserIntelligence;
