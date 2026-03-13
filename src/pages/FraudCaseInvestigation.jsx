import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTransactionStream } from '../data/liveStream';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { 
  ArrowLeft,
  MapPin, 
  Smartphone, 
  Globe, 
  CreditCard as CardIcon, 
  AlertTriangle, 
  Activity,
  MessageSquare,
  Share2,
  CheckCircle,
  XCircle,
  ShieldAlert,
  Terminal
} from 'lucide-react';

const formatCurrency = (val) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

const getChannelIcon = (ch) => {
  if (ch === 'mobile') return <Smartphone size={16} />;
  if (ch === 'web') return <Globe size={16} />;
  return <CardIcon size={16} />;
};

const FraudCaseInvestigation = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { transactions } = useTransactionStream(true);

  // Find the exact transaction case
  const caseData = transactions.find(t => t.id === id);

  if (!caseData) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '1rem' }}>
        <AlertTriangle size={48} color="var(--text-muted)" />
        <h2 style={{ color: 'var(--text-main)' }}>Case Not Found</h2>
        <p style={{ color: 'var(--text-muted)' }}>The investigation target {id} could not be located in the current ledger.</p>
        <button className="btn" onClick={() => navigate(-1)}>Go Back</button>
      </div>
    );
  }

  // Derive historical timeline for the selected user
  const userHistory = transactions
    .filter(t => t.user_id === caseData.user_id)
    .sort((a,b) => a.timestamp - b.timestamp);

  const getStatusBadge = (status) => {
    if(status === 'Blocked') return <Badge status="error">Blocked</Badge>;
    if(status === 'Flagged') return <Badge status="warning">Flagged</Badge>;
    if(status === 'Approved') return <Badge status="success">Approved</Badge>;
    return <Badge status="info">{status}</Badge>;
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', height: '100%', overflowY: 'auto', paddingRight: '1rem' }}>
      
      {/* Header Panel */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button 
            className="btn" 
            style={{ padding: '0.5rem', background: 'transparent', border: '1px solid var(--panel-border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 style={{ fontSize: '1.75rem', marginBottom: '0.25rem', color: 'var(--text-main)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              Investigation: {caseData.id} {getStatusBadge(caseData.status)}
            </h1>
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>Detailed forensic analysis for target transaction.</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-success" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><CheckCircle size={16}/> Mark as Safe</button>
          <button className="btn btn-warning" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><ShieldAlert size={16}/> Freeze Account</button>
          <button className="btn btn-danger" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><AlertTriangle size={16}/> Confirm Fraud</button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
        
        {/* Left Column */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <Card title="Case Summary" className="flex-1">
              <div className="flex-col" style={{ gap: '1rem' }}>
                <div className="flex-between">
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Transaction ID</span>
                  <span style={{ fontWeight: 600, fontSize: '0.9rem', fontFamily: 'monospace' }}>{caseData.id}</span>
                </div>
                <div className="flex-between">
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>User ID</span>
                  <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--primary-blue)' }}>{caseData.user_id}</span>
                </div>
                <div className="flex-between">
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Amount</span>
                  <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>{formatCurrency(caseData.amount)}</span>
                </div>
                <div className="flex-between">
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Location</span>
                  <span style={{ fontWeight: 500, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}><MapPin size={14} color="var(--text-muted)"/> {caseData.city}</span>
                </div>
                <div className="flex-between">
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Status</span>
                  <span>{getStatusBadge(caseData.status)}</span>
                </div>
                {caseData.triggeredRules && caseData.triggeredRules.length > 0 && (
                  <div className="flex-between" style={{ padding: '0.75rem', background: '#fef2f2', borderRadius: '6px', border: '1px solid #fecaca', marginTop: '0.5rem' }}>
                    <span style={{ color: 'var(--status-error)', fontSize: '0.9rem', fontWeight: 600 }}>Fraud Rule</span>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--status-error)' }}>{caseData.triggeredRules[0]}</span>
                  </div>
                )}
              </div>
            </Card>

            <Card title="Risk Breakdown" className="flex-1">
               <div className="flex-col" style={{ gap: '1.5rem' }}>
                 <div style={{ textAlign: 'center' }}>
                   <div style={{ fontSize: '3rem', fontWeight: 800, color: caseData.riskScore >= 80 ? 'var(--neon-red)' : 'var(--neon-orange)', lineHeight: 1 }}>{caseData.riskScore}</div>
                   <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600, marginTop: '0.25rem' }}>Cumulative Risk Score</div>
                 </div>
                 
                 <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                   <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '0.25rem' }}>Risk Factors</div>
                   {caseData.triggeredRules?.map((rule, idx) => (
                      <div key={idx} className="flex-between" style={{ padding: '0.5rem', background: 'rgba(255,0,85,0.05)', borderRadius: '4px' }}>
                        <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-main)' }}>{rule}</span>
                        <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--neon-red)' }}>+{Math.floor(Math.random() * 20) + 20}</span>
                      </div>
                   ))}
                   <div className="flex-between" style={{ padding: '0.5rem', background: 'rgba(255,165,0,0.05)', borderRadius: '4px' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-main)' }}>New IP / Device Anomaly</span>
                      <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--neon-orange)' }}>+20</span>
                   </div>
                 </div>
               </div>
            </Card>
          </div>

          <Card title="AI Investigation Summary">
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
               <div style={{ background: 'var(--primary-blue)', borderRadius: '50%', padding: '0.5rem', color: '#fff', display: 'flex' }}>
                 <Activity size={20} />
               </div>
               <div style={{ flex: 1 }}>
                 <p style={{ margin: '0 0 1rem 0', fontSize: '0.95rem', lineHeight: 1.6, color: 'var(--text-main)' }}>
                   The transaction <strong>{caseData.id}</strong> was flagged automatically. 
                   {caseData.triggeredRules?.includes('Impossible Travel') ? 
                      ` The system detected impossible travel traversing a high geographic distance in a chronologically compressed window.`
                   : caseData.triggeredRules?.includes('Velocity') ?
                      ` The system detected high transaction velocity originating from the user's account.`
                   :
                      ` The transaction deviates from the normalized historical purchasing patterns established by User ${caseData.user_id}.`
                   }
                   <br/><br/>
                   The attempt originated from a new IP Address ({caseData.ip}) using a device signature not previously associated with the account cache.
                 </p>
                 <div style={{ background: 'rgba(0,0,0,0.02)', padding: '1rem', borderRadius: '6px', borderLeft: '3px solid var(--primary-blue)' }}>
                   <strong style={{ display: 'block', fontSize: '0.85rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Recommended Action:</strong>
                   <span style={{ fontWeight: 600 }}>Block account and notify customer. Require MFA physical validation for next login attempt.</span>
                 </div>
               </div>
            </div>
          </Card>

          <Card title="Device & Network Context" style={{ display: 'flex', gap: '2rem' }}>
            <div style={{ flex: 1 }}>
              <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '1rem', fontWeight: 700 }}>Device Analysis</h4>
              <div className="flex-col" style={{ gap: '0.75rem' }}>
                  <div className="flex-between" style={{ padding: '0.75rem', border: '1px solid var(--panel-border)', borderRadius: '6px', opacity: 0.6 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Smartphone size={16} /> <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>Unknown Mobile</span>
                    </div>
                    <Badge status="success">Trusted</Badge>
                  </div>
                  <div className="flex-between" style={{ padding: '0.75rem', border: '1px solid var(--neon-red)', borderRadius: '6px', background: 'rgba(255,0,85,0.02)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      {getChannelIcon(caseData.channel)} <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{caseData.device}</span>
                    </div>
                    <Badge status="error">Suspicious</Badge>
                  </div>
              </div>
            </div>
            
            <div style={{ flex: 1, borderLeft: '1px solid var(--panel-border)', paddingLeft: '2rem' }}>
              <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '1rem', fontWeight: 700 }}>Network Fraud Link</h4>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100px', background: 'rgba(0,0,0,0.02)', borderRadius: '8px', border: '1px dashed var(--panel-border)', gap: '0.5rem' }}>
                <Share2 size={24} color="var(--primary-blue)" />
                <button className="btn" style={{ background: 'transparent', border: 'none', color: 'var(--primary-blue)', fontWeight: 600, padding: 0 }} onClick={() => navigate('/network')}>
                  View Fraud Network Map
                </button>
              </div>
            </div>
          </Card>

        </div>

        {/* Right Column (Timeline & Logs) */}
        <div style={{ flex: '0 0 400px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
           
           <Card title="Transaction History & Location Analysis">
              <div style={{ position: 'relative', marginTop: '0.5rem', paddingLeft: '1.5rem', borderLeft: '2px solid var(--panel-border)' }}>
                  {userHistory.map((hist, i) => {
                    const isFocus = hist.id === caseData.id;
                    const prevHist = i > 0 ? userHistory[i-1] : null;
                    const looksLikeTravelFraud = prevHist && prevHist.city !== hist.city; 
                    
                    return (
                      <div key={hist.id} style={{ position: 'relative', paddingBottom: i === userHistory.length-1 ? '0' : '1.5rem' }}>
                        <div style={{ position: 'absolute', left: '-29px', top: '0', width: '24px', height: '24px', borderRadius: '50%', background: isFocus ? 'var(--neon-red)' : 'var(--panel-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '4px solid var(--panel-bg)' }}></div>
                        <div style={{ display: 'flex', flexDirection: 'column', background: isFocus ? 'rgba(255,0,85,0.05)' : 'transparent', padding: isFocus ? '0.5rem' : '0 0.5rem', borderRadius: '6px', marginLeft: '-0.5rem' }}>
                           <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                             <span style={{ color: 'var(--text-muted)', fontFamily: 'monospace', fontSize: '0.85rem' }}>{hist.time}</span>
                             <span style={{ fontWeight: 600, fontSize: '0.9rem', color: isFocus ? 'var(--neon-red)' : 'var(--text-main)' }}>{hist.city}</span>
                             <span style={{ fontWeight: 600, fontSize: '0.9rem', color: hist.status === 'Blocked' ? 'var(--status-error)' : 'var(--status-success)' }}>{formatCurrency(hist.amount)}</span>
                           </div>
                           
                           {isFocus && looksLikeTravelFraud && (
                             <div style={{ marginTop: '0.5rem', padding: '0.5rem', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '4px', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                               <div style={{ fontSize: '0.8rem', color: 'var(--status-error)', fontWeight: 700, textTransform: 'uppercase' }}>Impossible Travel Detected</div>
                               <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-main)' }}>
                                 <span>Distance Jump:</span> <strong>~{(Math.random() * 8000 + 4000).toLocaleString('en-IN', {maximumFractionDigits:0})} km</strong>
                               </div>
                               <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-main)' }}>
                                 <span>Time Gap:</span> <strong>&lt; 30 minutes</strong>
                               </div>
                             </div>
                           )}
                        </div>
                      </div>
                    );
                  })}
              </div>
           </Card>

           <Card title="Real Time Case Log" action={<Terminal size={18} color="var(--text-muted)" />}>
            <div style={{ background: '#0f172a', padding: '1rem', borderRadius: '6px', color: '#10b981', fontFamily: 'monospace', fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.5)' }}>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <span style={{ color: '#64748b', opacity: 0.8 }}>08:49:14</span>
                <span style={{ color: '#e2e8f0' }}>Transaction {caseData.id} payload received.</span>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <span style={{ color: '#64748b', opacity: 0.8 }}>08:49:15</span>
                <span style={{ color: '#fbbf24' }}>Risk score calculated globally: {caseData.riskScore}</span>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <span style={{ color: '#64748b', opacity: 0.8 }}>08:49:16</span>
                <span style={{ color: '#ef4444' }}>Fraud rule triggered: {caseData.triggeredRules?.[0] || 'Anomaly'}</span>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <span style={{ color: '#64748b', opacity: 0.8 }}>08:49:17</span>
                <span style={{ color: '#ef4444' }}>{caseData.status === 'Blocked' ? 'Transaction forcefully blocked by gateway.' : 'Transaction flagged for secondary review.'}</span>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                <span style={{ color: '#64748b', opacity: 0.8 }}>08:49:18</span>
                <span style={{ color: '#10b981' }}>SMS alert dispatched to User {caseData.user_id}.</span>
              </div>
            </div>
          </Card>

        </div>
      </div>
      
    </div>
  );
};

export default FraudCaseInvestigation;
