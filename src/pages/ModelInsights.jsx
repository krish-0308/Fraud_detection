import React from 'react';
import { Card, StatCard } from '../components/Card';
import { Badge } from '../components/Badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Brain, Search, HelpCircle, Activity } from 'lucide-react';

const featureImportanceData = [
  { name: 'IP Velocity', value: 85, color: 'var(--neon-purple)' },
  { name: 'Device Fingerprint', value: 72, color: 'var(--neon-purple)' },
  { name: 'Amount Deviation', value: 68, color: 'var(--neon-blue)' },
  { name: 'Time of Day', value: 54, color: 'var(--neon-blue)' },
  { name: 'Location Graph', value: 45, color: 'var(--neon-orange)' },
  { name: 'Account Age', value: 38, color: 'var(--text-muted)' },
  { name: 'Merchant Category', value: 25, color: 'var(--text-muted)' }
];

const riskExplanation = [
  { feature: 'IP Velocity', explanation: 'Multiple high-value transactions from 5 different IPs in 10 minutes.', weight: '+42 risk pts' },
  { feature: 'Device Fingerprint', explanation: 'New device ID not seen in user history, matches known emulator signatures.', weight: '+25 risk pts' },
  { feature: 'Location Graph', explanation: 'Distance between current IP and last physical card swipe is impossible.', weight: '+18 risk pts' }
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-panel" style={{ padding: '0.5rem 1rem' }}>
        <p style={{ margin: 0, color: 'var(--text-main)', fontSize: '0.85rem' }}>{label}</p>
        <p style={{ margin: 0, color: payload[0].payload.color, fontWeight: 'bold' }}>
          Importance: {payload[0].value}%
        </p>
      </div>
    );
  }
  return null;
};

const ModelInsights = () => {
  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="text-gradient" style={{ fontSize: '2rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Brain size={28} /> AI Model Telemetry
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>Real-time performance metrics for the Production Gradient Boosted Tree ensemble.</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Active Model Version</div>
          <Badge status="success">v4.2.0-RC1 (Ensemble)</Badge>
        </div>
      </div>

      {/* Model Core Metrics */}
      <section className="grid-cols-4">
        <StatCard title="Overall Accuracy" value="99.98%" status="up" trend="0.01%" />
        <StatCard title="Precision" value="96.4%" status="up" trend="1.2%" />
        <StatCard title="Recall" value="98.1%" status="up" trend="0.8%" />
        <StatCard title="False Positive Rate" value="0.04%" status="down" trend="0.02%" />
      </section>

      {/* Charts / Explanations split */}
      <section className="grid-cols-2" style={{ alignItems: 'start' }}>
        {/* Feature Importance Chart */}
        <Card title="Feature Importance" action={<Activity size={18} style={{ color: 'var(--text-muted)' }} />}>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
            Top contributing variables for the latest model iteration.
          </div>
          <div style={{ height: '350px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={featureImportanceData} layout="vertical" margin={{ top: 0, right: 20, left: 30, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={true} vertical={false} />
                <XAxis type="number" stroke="var(--text-muted)" tickLine={false} axisLine={false} />
                <YAxis dataKey="name" type="category" stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={24}>
                  {featureImportanceData.map((entry, index) => (
                    <Cell key={'cell-' + index} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Explainability Panel */}
        <Card title="Risk Explanation (XAI)" action={<Search size={18} style={{ color: 'var(--neon-blue)' }} />}>
          <div style={{ marginBottom: '1rem', padding: '1rem', background: 'rgba(255, 170, 0, 0.1)', border: '1px solid rgba(255, 170, 0, 0.2)', borderRadius: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <strong style={{ color: 'var(--neon-orange)' }}>TxID: tx_9a8b7c6d5</strong>
              <Badge status="blocked">Blocked (Score: 85)</Badge>
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-main)', opacity: 0.9 }}>
              Why was this transaction flagged? SHAP value decomposition:
            </div>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {riskExplanation.map((item, idx) => (
              <div key={idx} style={{ 
                padding: '1rem', 
                background: 'rgba(0, 0, 0, 0.2)', 
                borderRadius: '6px',
                borderLeft: '3px solid ' + (idx === 0 ? 'var(--neon-red)' : idx === 1 ? 'var(--neon-orange)' : 'var(--neon-blue)')
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{item.feature}</span>
                  <span style={{ color: 'var(--neon-red)', fontSize: '0.85rem', fontWeight: 600 }}>{item.weight}</span>
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                  {item.explanation}
                </div>
              </div>
            ))}
            
            <button className="btn btn-primary w-full" style={{ marginTop: '1rem' }}>
              <HelpCircle size={16} /> View Full Tree Path
            </button>
          </div>
        </Card>
      </section>
    </div>
  );
};

export default ModelInsights;
