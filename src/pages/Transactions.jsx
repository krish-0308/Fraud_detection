import React, { useState } from 'react';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { useTransactionStream } from '../data/liveStream';
import { Filter, X, Smartphone, Globe, CreditCard as CardIcon, SearchAlert, AlertTriangle, ArrowRight } from 'lucide-react';

const formatCurrency = (val) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

const getStatusBadge = (status) => {
  if (status === 'Blocked') return <Badge status="error">Blocked</Badge>;
  if (status === 'Flagged') return <Badge status="warning">Flagged</Badge>;
  if (status === 'Under Investigation') return <Badge status="info">Under Investigation</Badge>;
  if (status === 'Pending Review') return <Badge status="warning">Pending Review</Badge>;
  return <Badge status="success">Approved</Badge>;
};

const getChannelIcon = (ch) => {
  if (ch === 'mobile') return <Smartphone size={16} />;
  if (ch === 'web') return <Globe size={16} />;
  return <CardIcon size={16} />;
};

const Transactions = () => {
  const { transactions } = useTransactionStream(true);
  const [selectedTx, setSelectedTx] = useState(null);
  
  // Filtering & Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [methodFilter, setMethodFilter] = useState('All Methods');

  // Derived filtered array
  const filteredTransactions = transactions.filter(tx => {
    // 1. Check Search Query (matches Transaction ID, User ID, or Location)
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (!tx.id.toLowerCase().includes(q) && !tx.user_id.toLowerCase().includes(q) && !tx.city.toLowerCase().includes(q)) {
        return false;
      }
    }
    
    // 2. Check Status Filter
    if (statusFilter !== 'All Statuses') {
      // Map dropdown values realistically
      if (statusFilter === 'Approved' && tx.status !== 'Approved') return false;
      if (statusFilter === 'Blocked' && tx.status !== 'Blocked') return false;
      if (statusFilter === 'Flagged' && (tx.status !== 'Flagged' && tx.status !== 'Under Investigation' && tx.status !== 'Pending Review')) return false; 
    }

    // 3. Check Method
    if (methodFilter !== 'All Methods' && tx.pm !== methodFilter) {
      return false;
    }

    return true;
  });

  // Derive historical timeline for the selected user
  const userHistory = selectedTx ? transactions.filter(t => t.user_id === selectedTx.user_id).sort((a,b) => a.timestamp - b.timestamp) : [];

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', height: '100%' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.25rem', color: 'var(--text-main)', fontWeight: 700 }}>Transactions</h1>
          <p style={{ color: 'var(--text-muted)' }}>Search and filter the global transaction authorization ledger.</p>
        </div>
        <div style={{ position: 'relative', width: '300px' }}>
           <input 
             type="text" 
             className="input-field" 
             placeholder="Search by ID, User, or Location..." 
             value={searchQuery}
             onChange={(e) => setSearchQuery(e.target.value)}
             style={{ width: '100%', paddingLeft: '2.5rem' }}
           />
           <SearchAlert size={16} color="var(--text-muted)" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
        </div>
      </div>

      {/* Filter Bar */}
      <div className="glass-panel" style={{ padding: '1rem 1.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <Filter size={18} color="var(--text-muted)" />
        <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Filters:</span>
        <select className="input-field" style={{ width: '150px' }} defaultValue="Today">
          <option>Today</option>
          <option>Last 7 Days</option>
          <option>Last 30 Days</option>
        </select>
        <select className="input-field" style={{ width: '150px' }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option>All Statuses</option>
          <option>Approved</option>
          <option>Blocked</option>
          <option>Flagged</option>
        </select>
        <select className="input-field" style={{ width: '150px' }} value={methodFilter} onChange={(e) => setMethodFilter(e.target.value)}>
          <option>All Methods</option>
          <option>UPI</option>
          <option>Credit Card</option>
          <option>Debit Card</option>
          <option>Wallet</option>
          <option>Net Banking</option>
        </select>
      </div>

      {/* Main Layout containing Table and Side Drawer */}
      <div style={{ display: 'flex', gap: '1.5rem', flex: 1, minHeight: 0, overflow: 'hidden' }}>
        
        {/* Table Column */}
        <div className="glass-panel" style={{ flex: 1, overflowY: 'auto' }}>
          <table className="data-table">
            <thead style={{ position: 'sticky', top: 0, zIndex: 2 }}>
              <tr>
                <th>Transaction ID</th>
                <th>User ID</th>
                <th>Amount</th>
                <th>Location</th>
                <th>Method</th>
                <th>Device</th>
                <th>IP Address</th>
                <th>Risk Score</th>
                <th>Status</th>
                <th>Time</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map(tx => (
                <tr 
                  key={tx.id} 
                  onClick={() => setSelectedTx(tx)} 
                  style={{ background: selectedTx?.id === tx.id ? '#eff6ff' : '' }}
                  className="animate-fade-in"
                >
                  <td style={{ fontWeight: 600, fontFamily: 'monospace' }}>{tx.id}</td>
                  <td style={{ color: 'var(--primary-blue)', fontWeight: 500 }}>{tx.user_id}</td>
                  <td style={{ fontWeight: 600 }}>{formatCurrency(tx.amount)}</td>
                  <td>{tx.city}</td>
                  <td>{tx.pm}</td>
                  <td>{tx.device}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--text-muted)' }}>{tx.ip}</td>
                  <td>
                    <span style={{ 
                      color: tx.riskScore > 75 ? 'var(--status-error)' : tx.riskScore > 40 ? 'var(--status-warning)' : 'var(--status-success)',
                      fontWeight: 700
                    }}>
                      {tx.riskScore}
                    </span>
                  </td>
                  <td>{getStatusBadge(tx.status)}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{tx.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Transaction Details Flyout / Sidebar */}
        {selectedTx && (
          <div className="glass-panel animate-fade-in" style={{ width: '400px', display: 'flex', flexDirection: 'column', flexShrink: 0, borderLeft: '1px solid var(--panel-border)' }}>
            <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--panel-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Investigation View</h3>
              <button onClick={() => setSelectedTx(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>
            
            <div style={{ padding: '1.5rem', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              <div style={{ textAlign: 'center', paddingBottom: '1.5rem', borderBottom: '1px solid var(--panel-border)' }}>
                <div style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.5rem' }}>
                  {formatCurrency(selectedTx.amount)}
                </div>
                {getStatusBadge(selectedTx.status)}
              </div>

              <div className="flex-col" style={{ gap: '1rem' }}>
                <div className="flex-between">
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Transaction ID</span>
                  <span style={{ fontWeight: 600, fontSize: '0.9rem', fontFamily: 'monospace' }}>{selectedTx.id}</span>
                </div>
                <div className="flex-between">
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>User ID</span>
                  <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--primary-blue)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    {selectedTx.user_id}
                  </span>
                </div>
                <div className="flex-between">
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Timestamp</span>
                  <span style={{ fontWeight: 500, fontSize: '0.9rem' }}>{selectedTx.time}</span>
                </div>
                <div className="flex-between">
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Payment Method</span>
                  <span style={{ fontWeight: 500, fontSize: '0.9rem' }}>{selectedTx.pm}</span>
                </div>
              </div>

              {selectedTx.triggeredRules && selectedTx.triggeredRules.length > 0 && (
                <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '1rem' }}>
                  <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: 'var(--status-error)', marginBottom: '0.75rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <AlertTriangle size={16} /> Fraud Rules Triggered
                  </h4>
                  <ul style={{ margin: 0, paddingLeft: '1.5rem', color: 'var(--status-error)', fontSize: '0.9rem', fontWeight: 500 }}>
                    {selectedTx.triggeredRules.map(rule => (
                      <li key={rule}>{rule}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid var(--panel-border)' }}>
                <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.75rem', fontWeight: 700 }}>Device & Location Context</h4>
                <div className="flex-col" style={{ gap: '0.75rem' }}>
                  <div className="flex-between">
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Location</span>
                    <span style={{ fontWeight: 500, fontSize: '0.9rem' }}>{selectedTx.city}</span>
                  </div>
                  <div className="flex-between">
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>IP Address</span>
                    <span style={{ fontWeight: 500, fontSize: '0.9rem', fontFamily: 'monospace' }}>{selectedTx.ip}</span>
                  </div>
                  <div className="flex-between">
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Device</span>
                    <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', fontSize: '0.9rem', fontWeight: 500 }}>
                      {getChannelIcon(selectedTx.channel)} {selectedTx.device}
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Transaction Flow Visualization */}
              <div>
                <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '1rem', fontWeight: 700 }}>User Transaction Flow Visualization</h4>
                <div style={{ position: 'relative', paddingLeft: '1.5rem', borderLeft: '2px solid var(--panel-border)' }}>
                  {userHistory.map((hist, i) => {
                    const isFocus = hist.id === selectedTx.id;
                    const prevHist = i > 0 ? userHistory[i-1] : null;
                    const looksLikeTravelFraud = prevHist && prevHist.city !== hist.city && (hist.timestamp - prevHist.timestamp < 3600000); // simplistic < 1 hr jump check
                    
                    return (
                      <div key={hist.id} style={{ position: 'relative', paddingBottom: i === userHistory.length-1 ? '0' : '1.5rem' }}>
                        <div style={{ position: 'absolute', left: '-29px', top: '0', width: '24px', height: '24px', borderRadius: '50%', background: isFocus ? 'var(--primary-blue)' : 'var(--panel-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '4px solid var(--panel-bg)' }}></div>
                        <div style={{ display: 'flex', flexDirection: 'column', background: isFocus ? '#eff6ff' : 'transparent', padding: isFocus ? '0.5rem' : '0 0.5rem', borderRadius: '6px', marginLeft: '-0.5rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                            <span style={{ color: 'var(--text-muted)', fontFamily: 'monospace' }}>{hist.time}</span>
                            <ArrowRight size={14} color="var(--text-muted)" />
                            <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{hist.city}</span>
                            <ArrowRight size={14} color="var(--text-muted)" />
                            <span style={{ fontWeight: 600, color: hist.status === 'Blocked' ? 'var(--status-error)' : 'var(--status-success)' }}>{formatCurrency(hist.amount)}</span>
                          </div>
                          {looksLikeTravelFraud && hist.status === 'Blocked' && (
                            <span style={{ color: 'var(--status-error)', fontSize: '0.8rem', fontWeight: 600, marginTop: '0.25rem', background: '#fef2f2', padding: '2px 6px', borderRadius: '4px', display: 'inline-block', width: 'fit-content' }}>
                              Impossible Travel Detected
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {userHistory.length === 0 && <div style={{color:'var(--text-muted)'}}>No history found.</div>}
                </div>
              </div>

            </div>
          </div>
        )}
      </div>

    </div>
  );
};

export default Transactions;
