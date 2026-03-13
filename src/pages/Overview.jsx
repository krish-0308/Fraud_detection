import React from 'react';
import { StatCard, Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { useTransactionStream } from '../data/liveStream';
import { useNavigate } from 'react-router-dom';
import { 
  CreditCard,
  Activity, 
  ShieldAlert, 
  Lock, 
  SearchAlert,
  Terminal,
  BarChart2,
  MapPin,
  FileWarning,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip as RTooltip
} from 'recharts';

const formatCurrency = (val) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

const formatCompactCurrency = (number) => {
  if (number >= 10000000) return '₹' + (number / 10000000).toFixed(2) + ' Cr';
  if (number >= 100000) return '₹' + (number / 100000).toFixed(2) + ' L';
  return '₹' + number.toLocaleString('en-IN');
};

const getTrendIcon = (trend) => {
  if(trend === 'Increasing') return <span style={{ color: 'var(--status-error)', fontWeight: 'bold' }}>↑ Increasing</span>;
  if(trend === 'Decreasing') return <span style={{ color: 'var(--status-success)', fontWeight: 'bold' }}>↓ Decreasing</span>;
  return <span style={{ color: 'var(--text-muted)' }}>→ Stable</span>;
};

const Overview = () => {
  const { transactions, logs, metrics, flagged, blocked, potential } = useTransactionStream(true);
  const navigate = useNavigate();

  // Derive charts
  const riskLocations = [...transactions].reduce((acc, t) => {
    if(t.status === 'Blocked' || t.status === 'Flagged') acc[t.city] = (acc[t.city] || 0) + 1;
    return acc;
  }, {});
  const topRiskLocations = Object.entries(riskLocations).sort((a,b) => b[1] - a[1]).slice(0, 3);

  const triggeredStats = [...transactions].reduce((acc, t) => {
    t.triggeredRules?.forEach(r => acc[r] = (acc[r] || 0) + 1);
    return acc;
  }, {});
  const topRules = Object.entries(triggeredStats).sort((a,b) => b[1] - a[1]).slice(0,3);

  const mockTrendChart = [
    { time: '10:00', alerts: 5 }, { time: '10:10', alerts: 12 }, { time: '10:20', alerts: 8 },
    { time: '10:30', alerts: 24 }, { time: '10:40', alerts: 6 }, { time: '10:50', alerts: transactions.filter(t => t.status === 'Blocked').length }
  ];

  // Global High Risk Warning Banner logic
  const topRiskTx = transactions.find(t => t.riskScore >= 80);

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* High Alert Warning Banner */}
      {topRiskTx && (
        <div style={{ 
          background: 'linear-gradient(90deg, rgba(255,0,85,0.1) 0%, rgba(255,0,85,0.02) 100%)', 
          border: '1px solid rgba(255,0,85,0.3)', 
          borderLeft: '4px solid var(--neon-red)',
          borderRadius: '8px', 
          padding: '1rem 1.5rem', 
          display: 'flex', 
          alignItems: 'center', 
          gap: '1rem',
          boxShadow: '0 4px 15px rgba(255,0,85,0.05)'
        }}>
          <div style={{ background: 'var(--neon-red)', borderRadius: '50%', padding: '0.4rem', color: '#fff', display: 'flex' }}>
            <AlertTriangle size={24} />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--neon-red)', fontWeight: 700 }}>High Fraud Risk Detected</h3>
            <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-main)', fontSize: '0.95rem' }}>
              Transaction <strong>{topRiskTx.id}</strong> from <strong>{topRiskTx.city}</strong> has a risk score of <strong>{topRiskTx.riskScore}</strong> and may be fraudulent.
            </p>
          </div>
          <button 
            className="btn" 
            style={{ background: '#fff', color: 'var(--neon-red)', border: '1px solid rgba(255,0,85,0.2)', padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            onClick={() => navigate(`/case/${topRiskTx.id}`)}
          >
            Investigate Case <ArrowRight size={16} />
          </button>
        </div>
      )}

      <div style={{ marginBottom: '0.25rem' }}>
        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.25rem', color: 'var(--text-main)', fontWeight: 700 }}>Command Center</h1>
        <p style={{ color: 'var(--text-muted)' }}>Live fraud monitoring and system analytics.</p>
      </div>

      {/* Primary Metrics Layer */}
      <div className="grid-cols-5">
        <StatCard title="Transactions Today" value={metrics.totalToday.toLocaleString('en-IN')} trend="+4.2%" icon={<CreditCard size={24} />} />
        <StatCard title="Flagged Transactions" value={metrics.flaggedCount} trend="+12" icon={<Activity size={24} color="var(--status-warning)" />} />
        <StatCard title="Blocked Transactions" value={metrics.blockedCount} trend="+2" icon={<Lock size={24} color="var(--status-error)" />} />
        <StatCard title="Potential Fraud" value={metrics.potentialCount} trend="-5" icon={<SearchAlert size={24} color="var(--status-info)" />} />
        <StatCard title="Transaction Volume" value={formatCompactCurrency(metrics.totalVolume)} trend="+₹4L" icon={<Activity size={24} color="var(--primary-blue)" />} />
      </div>

      <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
        
        {/* Left Column (Main Data Tables) (approx 65% width) */}
        <div style={{ flex: 65, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Fraud Risk Alerts Panel */}
          <Card title="Fraud Risk Alerts" action={<Badge status="error">{transactions.filter(t => t.riskScore >= 80).length} High Risk</Badge>}>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr><th>Transaction ID</th><th>User ID</th><th>Location</th><th>Risk Score</th><th>Fraud Reason</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {transactions.filter(t => t.riskScore >= 80).slice(0,4).map(t => (
                    <tr key={t.id}>
                      <td style={{ fontWeight: 600 }}>{t.id}</td>
                      <td>{t.user_id}</td>
                      <td>{t.city}</td>
                      <td style={{ color: t.riskScore > 90 ? 'var(--neon-red)' : 'var(--neon-orange)', fontWeight: 600 }}>{t.riskScore}</td>
                      <td>{t.triggeredRules?.join(', ') || 'Heuristic Match'}</td>
                      <td>
                        <span style={{ color: t.status === 'Blocked' ? 'var(--status-error)' : 'var(--status-warning)', fontWeight: 600 }}>
                          {t.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {transactions.filter(t => t.riskScore >= 80).length === 0 && <tr><td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No high risk alerts.</td></tr>}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Flagged Panel */}
          <Card title="Flagged Transactions (Not Blocked)" action={<Badge status="warning">{flagged.length} Active</Badge>}>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr><th>Transaction ID</th><th>User ID</th><th>Amount</th><th>Location</th><th>Risk Score</th><th>Triggered Rule</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {flagged.slice(0,4).map(t => (
                    <tr key={t.id}>
                      <td style={{ fontWeight: 600 }}>{t.id}</td>
                      <td>{t.user_id}</td>
                      <td style={{ fontWeight: 600 }}>{formatCurrency(t.amount)}</td>
                      <td>{t.city}</td>
                      <td style={{ color: 'var(--status-warning)', fontWeight: 600 }}>{t.riskScore}</td>
                      <td>{t.triggeredRules.join(', ') || 'Heuristic Match'}</td>
                      <td><Badge status="warning">Flagged</Badge></td>
                    </tr>
                  ))}
                  {flagged.length === 0 && <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No flagged activities.</td></tr>}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Blocked Panel */}
          <Card title="Blocked Transactions (System Handled)" action={<Badge status="error">{blocked.length} Blocked</Badge>}>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr><th>Transaction ID</th><th>User ID</th><th>Amount</th><th>Location</th><th>Fraud Reason</th><th>Blocked Time</th></tr>
                </thead>
                <tbody>
                  {blocked.slice(0,4).map(t => (
                    <tr key={t.id}>
                      <td style={{ fontWeight: 600 }}>{t.id}</td>
                      <td style={{ color: 'var(--primary-blue)' }}>{t.user_id}</td>
                      <td style={{ fontWeight: 600 }}>{formatCurrency(t.amount)}</td>
                      <td>{t.city}</td>
                      <td style={{ color: 'var(--status-error)', fontWeight: 500 }}>{t.triggeredRules.join(', ')}</td>
                      <td>{t.time}</td>
                    </tr>
                  ))}
                  {blocked.length === 0 && <tr><td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No blocked activities.</td></tr>}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Potential Fraud Panel */}
          <Card title="Potential Fraud (Risk Escalating)" action={<Badge status="info">Watching {potential.length}</Badge>}>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr><th>Transaction ID</th><th>User ID</th><th>Amount</th><th>Location</th><th>Risk Score</th><th>Risk Trend</th></tr>
                </thead>
                <tbody>
                  {potential.slice(0,3).map(t => (
                    <tr key={t.id}>
                      <td style={{ fontWeight: 600 }}>{t.id}</td>
                      <td>{t.user_id}</td>
                      <td style={{ fontWeight: 600 }}>{formatCurrency(t.amount)}</td>
                      <td>{t.city}</td>
                      <td style={{ fontWeight: 600, color: t.riskScore > 65 ? 'var(--status-warning)' : 'var(--text-main)' }}>{t.riskScore}</td>
                      <td>{getTrendIcon(t.trend)}</td>
                    </tr>
                  ))}
                  {potential.length === 0 && <tr><td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No potential fraud tracking.</td></tr>}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Live Stream Panel */}
          <Card title="Live Transaction Stream" action={<span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--status-success)', fontSize: '0.8rem', fontWeight: 600 }}><span style={{ height: '8px', width: '8px', borderRadius: '50%', background: 'var(--status-success)' }}></span> LIVE PIPELINE</span>}>
            <div style={{ height: '300px', overflowY: 'auto' }}>
              <table className="data-table" style={{ fontSize: '0.8rem' }}>
                <thead style={{ position: 'sticky', top: 0, zIndex: 2, background: 'var(--bg-color)' }}>
                  <tr><th>ID</th><th>User</th><th>Amount</th><th>Location</th><th>Method</th><th>Device</th><th>Score</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {transactions.slice(0, 35).map(t => (
                    <tr key={t.id} className="animate-fade-in">
                      <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{t.id}</td>
                      <td>{t.user_id}</td>
                      <td style={{ fontWeight: 600 }}>{formatCurrency(t.amount)}</td>
                      <td>{t.city}</td>
                      <td>{t.pm}</td>
                      <td>{t.device}</td>
                      <td style={{ fontWeight: 600, color: t.riskScore > 75 ? 'var(--status-error)' : (t.riskScore > 50 ? 'var(--status-warning)' : 'var(--text-main)') }}>{t.riskScore}</td>
                      <td>
                        <span style={{ 
                          color: t.status === 'Blocked' ? 'var(--status-error)' : 
                                 t.status === 'Flagged' ? 'var(--status-warning)' : 
                                 t.status === 'Approved' ? 'var(--status-success)' : 'var(--status-info)'
                        , fontWeight: 600 }}>
                          {t.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

        </div>

        {/* Right Column (Widgets) (approx 35% width) */}
        <div style={{ flex: 35, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <Card title="Real Time Activity Log" action={<Terminal size={18} color="var(--text-muted)" />}>
            <div style={{ background: '#0f172a', padding: '1rem', borderRadius: '6px', color: '#10b981', fontFamily: 'monospace', fontSize: '0.8rem', height: '280px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.5)' }}>
              {logs.map((log, i) => (
                <div key={i} className="animate-fade-in" style={{ display: 'flex', gap: '0.75rem' }}>
                  <span style={{ color: '#64748b', opacity: 0.8 }}>{log.time}</span>
                  <span style={{ color: log.message.includes('BLOCKED') ? '#ef4444' : log.message.includes('calculated') ? '#fbbf24' : '#e2e8f0' }}>{log.message}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Fraud Trend" action={<BarChart2 size={18} color="var(--text-muted)" />}>
            <div style={{ height: '180px', width: '100%', marginTop: '1rem' }}>
              <ResponsiveContainer>
                <BarChart data={mockTrendChart} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--panel-border)" />
                  <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--text-muted)' }} />
                  <RTooltip contentStyle={{ borderRadius: '8px', border: '1px solid var(--panel-border)', boxShadow: 'var(--shadow-sm)' }} cursor={{fill: '#f1f5f9'}} />
                  <Bar dataKey="alerts" fill="var(--status-error)" radius={[4, 4, 0, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card title="Top Risk Locations" action={<MapPin size={18} color="var(--text-muted)" />}>
            <div className="flex-col" style={{ gap: '0.75rem' }}>
              {topRiskLocations.length > 0 ? topRiskLocations.map(([loc, cnt], i) => (
                <div key={loc} className="flex-between" style={{ padding: '0.75rem', background: 'var(--bg-color)', borderRadius: '6px', border: '1px solid var(--panel-border)' }}>
                  <span style={{ fontWeight: 500 }}>{i+1}. {loc}</span>
                  <Badge status="error">{cnt} Alerts</Badge>
                </div>
              )) : <span style={{color:'var(--text-muted)'}}>No anomalies detected.</span>}
            </div>
          </Card>

          <Card title="Most Triggered Rules" action={<FileWarning size={18} color="var(--text-muted)" />}>
           <div className="flex-col" style={{ gap: '0.75rem' }}>
              {topRules.length > 0 ? topRules.map(([rule, cnt], i) => (
                <div key={rule} className="flex-between" style={{ padding: '0.75rem', background: 'var(--bg-color)', borderRadius: '6px', border: '1px solid var(--panel-border)' }}>
                  <span style={{ fontWeight: 500, fontSize: '0.9rem' }}>{rule}</span>
                  <span style={{ color: 'var(--status-error)', fontWeight: 600 }}>{cnt}</span>
                </div>
              )) : <span style={{color:'var(--text-muted)'}}>No rules triggered today.</span>}
            </div>
          </Card>

        </div>
      </div>
      
    </div>
  );
};

export default Overview;
