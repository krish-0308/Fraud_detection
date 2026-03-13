import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { ShieldAlert, CheckCircle, XCircle, AlertTriangle, User, MessageSquare, MapPin, Activity } from 'lucide-react';
import { getSimulationSequence } from '../data/mockData';
import { evaluateGeoVelocity } from '../utils/geoVelocity';

// Manually craft the simulation alert for Analyst workspace presentation
const simSequence = getSimulationSequence();
const simFraudTxn = simSequence[2];
const simHistory = [simSequence[0], simSequence[1]];
const simVelocityDetails = evaluateGeoVelocity(simHistory, simFraudTxn);

const mockAlerts = [
  { 
    id: 'TXN1003',
    type: 'geo_velocity',
    time: '2 mins ago', 
    amount: '$50,000.00', 
    risk: 100, 
    entity: '2045 (Auth: Web)', 
    status: 'Blocked',
    details: { 
      distanceKm: 2054, speedKmh: 24648, timeDiffMins: 5, ruleName: 'Impossible Travel' 
    },
    history: [
      { displayTime: '06:05 AM', city: 'Mumbai', country: 'India' },
      { displayTime: '06:15 AM', city: 'Pune', country: 'India' },
      { displayTime: '06:20 AM', city: 'Dubai', country: 'UAE' }
    ]
  },
  { 
    id: 'TXN1011', 
    type: 'geo_velocity',
    time: '4 mins ago', 
    amount: '$4,500.00', 
    risk: 85, 
    entity: 'U2451 (Auth: API)', 
    status: 'Flagged', 
    details: { distanceKm: 3200, speedKmh: 12800, timeDiffMins: 15, ruleName: 'Geo Velocity Anomaly' }, 
    history: [
      { displayTime: '08:10 AM', city: 'Bangalore', country: 'India' },
      { displayTime: '08:25 AM', city: 'Hyderabad', country: 'India' },
      { displayTime: '08:40 AM', city: 'Singapore', country: 'Singapore' }
    ]
  },
  { 
    id: 'TXN1045', 
    type: 'geo_velocity',
    time: '9 mins ago', 
    amount: '$12,050.50', 
    risk: 92, 
    entity: 'U8821 (Auth: Web)', 
    status: 'Under Review', 
    details: { distanceKm: 6700, speedKmh: 80400, timeDiffMins: 5, ruleName: 'Cross Border Fraud' }, 
    history: [
      { displayTime: '11:00 AM', city: 'Delhi', country: 'India' },
      { displayTime: '11:05 AM', city: 'London', country: 'UK' }
    ]
  },
  { 
    id: 'TXN1078', 
    type: 'geo_velocity',
    time: '14 mins ago', 
    amount: '$8,900.00', 
    risk: 78, 
    entity: 'U3302 (Auth: Mobile)', 
    status: 'Monitoring', 
    details: { distanceKm: 2900, speedKmh: 17400, timeDiffMins: 10, ruleName: 'High Risk Location' }, 
    history: [
      { displayTime: '02:15 PM', city: 'Chennai', country: 'India' },
      { displayTime: '02:30 PM', city: 'Kuala Lumpur', country: 'Malaysia' }
    ]
  }
];

const AlertsInvestigation = () => {
  const { globalSearch } = useOutletContext() || { globalSearch: '' };
  
  // Filter alerts based on ID or Entity matching globalSearch
  const filteredAlerts = mockAlerts.filter(alert => {
    if (!globalSearch) return true;
    const term = globalSearch.toLowerCase();
    return alert.id.toLowerCase().includes(term) || alert.entity.toLowerCase().includes(term);
  });

  const [activeAlert, setActiveAlert] = useState(mockAlerts[0]);

  // Heatmap Data Structure
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const riskCategories = [
    { name: 'Geo Velocity', weights: [12, 18, 45, 82, 30, 15, 8] },
    { name: 'Brute Force', weights: [5, 12, 8, 15, 60, 95, 20] },
    { name: 'Device Spoof', weights: [22, 10, 5, 42, 18, 12, 50] },
    { name: 'IP Anomaly', weights: [35, 40, 25, 10, 15, 8, 12] }
  ];

  const getHeatColor = (weight) => {
    if (weight > 80) return 'rgba(255, 0, 85, 0.8)'; // High Danger (Red)
    if (weight > 40) return 'rgba(255, 165, 0, 0.7)'; // Warning (Orange)
    if (weight > 20) return 'rgba(0, 240, 255, 0.5)'; // Active (Blue)
    if (weight > 10) return 'rgba(0, 240, 255, 0.2)'; // Low Active (Light Blue)
    return 'rgba(0, 0, 0, 0.05)'; // Quiet (Grey/Transparent)
  };

  // Simulate dynamically cycling feed every 7 seconds
  useEffect(() => {
    if (filteredAlerts.length === 0) return;
    const interval = setInterval(() => {
      setActiveAlert(current => {
        const currentIndex = filteredAlerts.findIndex(a => a.id === current?.id);
        const nextIndex = (currentIndex + 1) % filteredAlerts.length;
        return filteredAlerts[nextIndex];
      });
    }, 7000);
    return () => clearInterval(interval);
  }, [filteredAlerts]);

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', height: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="text-gradient" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Fraud Analyst Workspace</h1>
          <p style={{ color: 'var(--text-muted)' }}>Investigate flagged transactions and take immediate action.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Badge status="warning">24 Alerts Pending</Badge>
          <Badge status="error">4 Critical SLAs</Badge>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '350px 1fr', gap: '1.5rem', flex: 1, minHeight: '600px' }}>
        
        {/* Alerts Queue */}
        <Card title="Active Queue" className="h-full">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' }}>
            {filteredAlerts.length > 0 ? (
              filteredAlerts.map(alert => (
                <div 
                  key={alert.id} 
                  onClick={() => setActiveAlert(alert)}
                  style={{ 
                    padding: '1rem', 
                    borderRadius: '8px', 
                    cursor: 'pointer',
                    border: activeAlert?.id === alert.id ? '1px solid var(--neon-blue)' : '1px solid var(--panel-border)',
                    background: activeAlert?.id === alert.id ? 'rgba(0, 240, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 600 }}>{alert.id}</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{alert.time}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <span style={{ fontSize: '1.1rem', fontWeight: 700 }}>{alert.amount}</span>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{alert.entity}</span>
                    </div>
                    <Badge status={alert.risk > 80 ? 'error' : alert.risk > 60 ? 'warning' : 'success'}>
                      Score: {alert.risk}
                    </Badge>
                  </div>
                </div>
              ))
            ) : (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                No alerts matching "{globalSearch}"
              </div>
            )}
          </div>
        </Card>

        {/* Investigation Workspace */}
        {activeAlert ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            <div className="grid-cols-2">
              {/* Dynamic Investigation Profile */}
              <Card title={
                activeAlert.type === 'geo_velocity' ? "Geo Velocity Analysis" :
                activeAlert.type === 'otp_brute_force' ? "Authentication Anomaly" :
                activeAlert.type === 'device_spoofing' ? "Device Fingerprinting" :
                "IP Reputation Analysis"
              }>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                  <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--panel-border)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <User size={32} color="var(--neon-blue)" />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.2rem', marginBottom: '0.25rem' }}>User: {activeAlert.entity.split(' (')[0]}</h3>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                      Rule Triggered: {
                        activeAlert.type === 'geo_velocity' ? "Impossible Travel" :
                        activeAlert.type === 'otp_brute_force' ? "Excessive OTP Failures" :
                        activeAlert.type === 'device_spoofing' ? "Rapid Device Switching" :
                        "High-Risk Proxy/VPN"
                      }
                    </div>
                  </div>
                </div>

                {/* Geo Velocity View */}
                {activeAlert.type === 'geo_velocity' && activeAlert.details && (
                  <div style={{ background: 'rgba(0,0,0,0.03)', padding: '1rem', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Recent Transaction Path</div>
                    
                    {activeAlert.history.map((tx, idx) => (
                      <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ color: 'var(--neon-blue)', fontSize: '0.9rem', width: '70px' }}>{tx.displayTime}</div>
                        <MapPin size={16} color={idx === activeAlert.history.length-1 ? 'var(--neon-red)' : 'var(--neon-blue)'} />
                        <div style={{ fontWeight: 600 }}>{tx.city}, {tx.country}</div>
                      </div>
                    ))}

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem', borderTop: '1px solid var(--panel-border)', paddingTop: '1rem' }}>
                      <div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Distance Jump</div>
                        <div style={{ fontWeight: 600, color: 'var(--neon-orange)', fontSize: '1.1rem' }}>
                          {activeAlert.details.distanceKm.toLocaleString()} km
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Time Gap</div>
                        <div style={{ fontWeight: 600, color: 'var(--neon-orange)', fontSize: '1.1rem' }}>
                          {activeAlert.details.timeDiffMins} minutes
                        </div>
                      </div>
                    </div>
                    
                    <div style={{ background: 'rgba(255,0,85,0.1)', padding: '0.75rem', borderRadius: '6px', border: '1px solid rgba(255,0,85,0.2)' }}>
                      <div style={{ fontSize: '0.85rem', color: 'var(--neon-red)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <AlertTriangle size={14} /> Rule Triggered: Impossible Travel
                      </div>
                      <div style={{ fontSize: '0.85rem', marginTop: '0.25rem', color: 'var(--text-main)' }}>
                        Estimated required speed: <strong>{activeAlert.details.speedKmh.toLocaleString()} km/h</strong>.
                      </div>
                    </div>
                  </div>
                )}

                {/* OTP Brute Force View */}
                {activeAlert.type === 'otp_brute_force' && activeAlert.details && (
                  <div style={{ background: 'rgba(0,0,0,0.03)', padding: '1rem', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ borderLeft: '3px solid var(--neon-red)', paddingLeft: '1rem' }}>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Failed Attempts</div>
                      <div style={{ fontWeight: 700, fontSize: '1.5rem', color: 'var(--neon-red)' }}>{activeAlert.details.attempts}</div>
                    </div>
                    <div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Origin IP</div>
                      <div style={{ fontWeight: 600 }}>{activeAlert.details.ip} ({activeAlert.details.location})</div>
                    </div>
                    <div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Device Fingerprint</div>
                      <div style={{ fontWeight: 600 }}>{activeAlert.details.device}</div>
                    </div>
                  </div>
                )}

                {/* Device Spoofing View */}
                {activeAlert.type === 'device_spoofing' && activeAlert.details && (
                  <div style={{ background: 'rgba(0,0,0,0.03)', padding: '1rem', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div style={{ background: 'var(--panel-border)', padding: '0.75rem', borderRadius: '6px' }}>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Registered Device</div>
                        <div style={{ fontWeight: 600, marginTop: '0.25rem' }}>{activeAlert.details.originalDevice}</div>
                      </div>
                      <div style={{ background: 'rgba(255,0,85,0.1)', padding: '0.75rem', borderRadius: '6px', border: '1px solid rgba(255,0,85,0.2)' }}>
                        <div style={{ color: 'var(--neon-red)', fontSize: '0.8rem', fontWeight: 600 }}>Current Submitting Device</div>
                        <div style={{ fontWeight: 600, marginTop: '0.25rem' }}>{activeAlert.details.currentDevice}</div>
                      </div>
                    </div>
                    <div style={{ marginTop: '0.5rem' }}>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Time Elapsed Since Previous Auth</div>
                      <div style={{ fontWeight: 600 }}>{activeAlert.details.timeSinceChange}</div>
                    </div>
                  </div>
                )}

                {/* IP Anomaly View */}
                {activeAlert.type === 'ip_anomaly' && activeAlert.details && (
                  <div style={{ background: 'rgba(0,0,0,0.03)', padding: '1rem', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Usual Trading Region</div>
                        <div style={{ fontWeight: 600, marginTop: '0.25rem' }}>{activeAlert.details.registeredRegion}</div>
                      </div>
                      <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Suspicious Location</div>
                        <div style={{ fontWeight: 600, marginTop: '0.25rem', color: 'var(--neon-orange)' }}>{activeAlert.details.currentIpRegion}</div>
                      </div>
                    </div>
                    {activeAlert.details.vpnDetected && (
                      <div style={{ background: 'rgba(255,165,0,0.1)', padding: '0.75rem', borderRadius: '6px', border: '1px solid rgba(255,165,0,0.2)', marginTop: '0.5rem' }}>
                        <div style={{ fontSize: '0.85rem', color: 'var(--neon-orange)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <AlertTriangle size={14} /> Commercial VPN Detected
                        </div>
                        <div style={{ fontSize: '0.85rem', marginTop: '0.25rem', color: 'var(--text-main)' }}>
                          ASN Registry matches known datacenter: <strong>{activeAlert.details.asn}</strong>.
                        </div>
                      </div>
                    )}
                  </div>
                )}

              </Card>

              {/* Fraud Risk Matrix Heatmap */}
              <Card title="Fraud Risk Matrix (7-Day Distribution)" className="flex-col">
                <div style={{ padding: '0.5rem', overflowX: 'auto' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'minmax(120px, 1fr) repeat(7, 1fr)', gap: '4px' }}>
                    
                    {/* Header Row */}
                    <div style={{ padding: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Category</div>
                    {days.map(day => (
                      <div key={day} style={{ textAlign: 'center', padding: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>{day}</div>
                    ))}

                    {/* Data Rows */}
                    {riskCategories.map((cat, i) => (
                      <React.Fragment key={i}>
                        <div style={{ 
                          fontSize: '0.85rem', 
                          fontWeight: 500, 
                          color: 'var(--text-main)', 
                          display: 'flex', 
                          alignItems: 'center',
                          padding: '0.5rem'
                        }}>
                          {cat.name}
                        </div>
                        {cat.weights.map((w, j) => (
                          <div 
                            key={`${i}-${j}`} 
                            style={{ 
                              background: getHeatColor(w),
                              borderRadius: '4px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                              color: w > 40 ? '#fff' : 'var(--text-main)',
                              minHeight: '40px',
                              transition: 'transform 0.2s, filter 0.2s',
                              cursor: 'pointer'
                            }}
                            className="hover:scale-105 hover:brightness-110"
                            title={`${cat.name} on ${days[j]}: ${w} incidents`}
                          >
                            {w > 0 ? w : ''}
                          </div>
                        ))}
                      </React.Fragment>
                    ))}

                  </div>
                  
                  {/* Legend */}
                  <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', fontSize: '0.75rem', color: 'var(--text-muted)', justifyContent: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <div style={{ width: '12px', height: '12px', background: 'rgba(255, 0, 85, 0.8)', borderRadius: '2px' }}></div> Critical
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <div style={{ width: '12px', height: '12px', background: 'rgba(255, 165, 0, 0.7)', borderRadius: '2px' }}></div> Elevated
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <div style={{ width: '12px', height: '12px', background: 'rgba(0, 240, 255, 0.5)', borderRadius: '2px' }}></div> Active
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <div style={{ width: '12px', height: '12px', background: 'rgba(0, 0, 0, 0.05)', borderRadius: '2px' }}></div> Quiet
                    </div>
                  </div>
                </div>
              </Card>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Alert Mock SMS View */}
              <Card title="Customer Comm. Audit" className="flex-col">
                
                {/* Email Mock */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  <MessageSquare size={14} /> Auto-Email Dispatched Update
                </div>
                <div style={{ 
                  background: 'var(--bg-gradient)', 
                  border: '1px solid var(--panel-border)', 
                  borderRadius: '12px', 
                  padding: '1rem', 
                  marginBottom: '1rem',
                  fontSize: '0.9rem'
                }}>
                  <div style={{ marginBottom: '0.5rem', borderBottom: '1px solid var(--panel-border)', paddingBottom: '0.5rem' }}>
                    <div style={{ color: 'var(--text-muted)' }}>Subject: <strong style={{color:'var(--text-main)'}}>BizPay Fraud Warning</strong></div>
                  </div>
                  <p style={{ margin: '0 0 1rem 0' }}>We detected unusual activity on your account.</p>
                  <p style={{ margin: '0 0 1rem 0', padding: '0.75rem', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', borderLeft: '3px solid var(--neon-red)' }}>
                    A transaction attempt of {activeAlert.amount} occurred from {activeAlert.history[activeAlert.history.length-1]?.city || 'Unknown'} shortly after a login from {activeAlert.history[activeAlert.history.length-2]?.city || 'Unknown'}.
                  </p>
                  <p style={{ margin: 0 }}>The transaction has been temporarily blocked for your protection.</p>
                </div>

                {/* SMS Mock */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  <MessageSquare size={14} /> Auto-SMS Dispatch Record
                </div>
                <div style={{ 
                  background: 'var(--bg-gradient)', 
                  border: '1px solid var(--panel-border)', 
                  borderRadius: '16px 16px 16px 4px', 
                  padding: '1.2rem', 
                  position: 'relative'
                }}>
                  <p style={{ margin: 0, fontSize: '0.95rem', lineHeight: '1.5', fontFamily: 'monospace' }}>
                    ⚠ <strong>BizPay Security Alert</strong><br/><br/>
                    A transaction of {activeAlert.amount} was attempted from {activeAlert.history[activeAlert.history.length-1]?.city}.<br/><br/>
                    If this was not you, please contact your bank immediately.
                  </p>
                  <div style={{ position: 'absolute', bottom: '-20px', left: '10px', fontSize: '0.75rem', color: 'var(--neon-green)' }}>
                    ✓ Delivered (Status 200)
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: 'auto', paddingTop: '2rem' }}>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center' }}>User Action Simulation</div>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className="btn btn-success flex-1" style={{ padding: '0.8rem' }}>
                      <CheckCircle size={18} /> Confirm Transaction
                    </button>
                    <button className="btn btn-danger flex-1" style={{ padding: '0.8rem' }}>
                      <XCircle size={18} /> Report Fraud
                    </button>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          {/* Timeline */}
          {/* Timeline */}
          <Card title="Fraud Timeline Reconstruction" className="flex-1">
            <div style={{ position: 'relative', marginTop: '1rem', paddingLeft: '1.5rem', borderLeft: '2px solid var(--panel-border)' }}>
              
              <div style={{ position: 'relative', paddingBottom: '2rem' }}>
                <div style={{ position: 'absolute', left: '-31px', top: '0', width: '28px', height: '28px', borderRadius: '50%', background: 'var(--neon-green)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '4px solid var(--bg-color)' }}>
                  <MessageSquare size={12} color="#000" />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                  <strong style={{ fontSize: '1.05rem', color: 'var(--neon-green)' }}>SMS/Email alert sent</strong>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{activeAlert.time}</span>
                </div>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>BizPay notification gateway dispatched High Risk alerts to User {activeAlert.entity.split(' (')[0]}.</p>
              </div>

              <div style={{ position: 'relative', paddingBottom: '2rem' }}>
                <div style={{ position: 'absolute', left: '-31px', top: '0', width: '28px', height: '28px', borderRadius: '50%', background: 'var(--neon-red)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '4px solid var(--bg-color)' }}>
                  <AlertTriangle size={12} color="#000" />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                  <strong style={{ fontSize: '1.05rem', color: activeAlert.status === 'Blocked' ? 'var(--neon-red)' : 'var(--neon-orange)' }}>Transaction {activeAlert.status.toLowerCase()}</strong>
                </div>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>System handled the event automatically.</p>
              </div>

              <div style={{ position: 'relative', paddingBottom: '2rem' }}>
                <div style={{ position: 'absolute', left: '-31px', top: '0', width: '28px', height: '28px', borderRadius: '50%', background: 'var(--neon-orange)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '4px solid var(--bg-color)' }}>
                  <Activity size={12} color="#000" />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                  <strong style={{ fontSize: '1.05rem', color: 'var(--neon-orange)' }}>Risk score updated to {activeAlert.details?.score || 92}</strong>
                </div>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Metrics recalculated crossing the High Friction threshold.</p>
              </div>

              <div style={{ position: 'relative', paddingBottom: '2rem' }}>
                <div style={{ position: 'absolute', left: '-29px', top: '0', width: '24px', height: '24px', borderRadius: '50%', background: 'var(--status-error)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '4px solid var(--bg-color)' }}>
                   <span style={{ fontWeight: 800, color: '#000', fontSize: '14px' }}>!</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                  <strong style={{ fontSize: '1.05rem', color: 'var(--status-error)' }}>Fraud rule triggered</strong>
                </div>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  {activeAlert.type === 'geo_velocity' && `Geo Velocity Engine identified physical constraints violation.`}
                  {activeAlert.type === 'otp_brute_force' && `Authentication engine detected rapid failures.`}
                  {activeAlert.type === 'device_spoofing' && `Device fingerprinting token mismatch detected.`}
                  {activeAlert.type === 'ip_anomaly' && `Suspicious IP location detected.`}
                </p>
              </div>

              <div style={{ position: 'relative', paddingBottom: '2rem' }}>
                <div style={{ position: 'absolute', left: '-31px', top: '0', width: '28px', height: '28px', borderRadius: '50%', background: 'var(--neon-red)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '4px solid var(--bg-color)' }}>
                  <AlertTriangle size={12} color="#000" />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                  <strong style={{ fontSize: '1.05rem', color: activeAlert.status === 'Blocked' ? 'var(--neon-red)' : 'var(--neon-orange)' }}>Transaction {activeAlert.status}</strong>
                </div>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>System applied {activeAlert.status === 'Blocked' ? 'Hard Block automatically stopping' : 'Warning Flag temporarily holding'} authorized fund transfer.</p>
              </div>

              <div style={{ position: 'relative', paddingBottom: '2rem' }}>
                <div style={{ position: 'absolute', left: '-31px', top: '0', width: '28px', height: '28px', borderRadius: '50%', background: 'var(--neon-orange)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '4px solid var(--bg-color)' }}>
                  <Activity size={12} color="#000" />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                  <strong style={{ fontSize: '1.05rem', color: 'var(--neon-orange)' }}>{activeAlert.details?.ruleName || 'Suspicious Activity'} Rule Triggered</strong>
                </div>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  {activeAlert.type === 'geo_velocity' && `Geo Velocity Engine identified physical constraints violation (Speed > ${activeAlert.details.speedKmh.toLocaleString()}km/h).`}
                  {activeAlert.type === 'otp_brute_force' && `Authentication engine detected ${activeAlert.details.attempts} rapid systemic failures from ${activeAlert.details.ip}.`}
                  {activeAlert.type === 'device_spoofing' && `Device fingerprinting token mismatch detected on submission.`}
                  {activeAlert.type === 'ip_anomaly' && `Transaction originating from ${activeAlert.details.currentIpRegion} matching commercial proxy.`}
                </p>
              </div>

              <div style={{ position: 'relative', paddingBottom: '2rem' }}>
                <div style={{ position: 'absolute', left: '-31px', top: '0', width: '28px', height: '28px', borderRadius: '50%', background: 'var(--status-error)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '4px solid var(--bg-color)' }}>
                  <span style={{ fontWeight: 800, color: '#000', fontSize: '14px' }}>!</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                  <strong style={{ fontSize: '1.05rem', color: 'var(--status-error)' }}>Anomalous Action Attempted</strong>
                </div>
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  Auth request logged for Terminal ({activeAlert.history && activeAlert.history.length > 0 ? `${activeAlert.history[activeAlert.history.length-1].city}, ${activeAlert.history[activeAlert.history.length-1].country}` : 'Unknown Location'}).
                </p>
              </div>

              {/* Dynamic Legitimate History Reconstruction */}
              {activeAlert.history && activeAlert.history.slice(0, activeAlert.history.length - 1).reverse().map((tx, idx) => (
                <div key={idx} style={{ position: 'relative', paddingBottom: idx === activeAlert.history.length - 2 ? '0' : '2rem' }}>
                  <div style={{ position: 'absolute', left: '-31px', top: '0', width: '28px', height: '28px', borderRadius: '50%', background: 'var(--neon-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '4px solid var(--bg-color)' }}>
                    <CheckCircle size={12} color="#000" />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <strong style={{ fontSize: '1.05rem', color: 'var(--neon-blue)' }}>Valid User Action</strong>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{tx.displayTime}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>Legitimate transaction completed safely from {tx.city}, {tx.country} matching historical profile.</p>
                </div>
              ))}

            </div>
          </Card>
        </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', height: '100%', border: '1px dashed var(--panel-border)', borderRadius: '12px' }}>
            No investigation target selected.
          </div>
        )}
      </div>
    </div>
  );
};

export default AlertsInvestigation;
