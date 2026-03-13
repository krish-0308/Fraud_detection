import React, { useState, useEffect } from 'react';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { Database, Server, Zap, Brain, ShieldCheck, Activity } from 'lucide-react';

const PipelineStage = ({ title, icon: Icon, latency, throughput, status }) => {
  return (
    <Card className="flex-col pb-4 pt-4" style={{ minWidth: '220px', position: 'relative', zIndex: 2 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
        <div style={{ 
          background: status === 'Warning' ? 'rgba(255, 170, 0, 0.1)' : 'rgba(0, 240, 255, 0.1)',
          padding: '0.75rem', 
          borderRadius: '8px',
          color: status === 'Warning' ? 'var(--neon-orange)' : 'var(--neon-blue)'
        }}>
          <Icon size={24} />
        </div>
        <div>
          <h3 style={{ fontSize: '1rem', color: 'var(--text-main)', margin: 0 }}>{title}</h3>
          <Badge status={status === 'Stable' ? 'success' : 'warning'}>{status}</Badge>
        </div>
      </div>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem', borderTop: '1px solid var(--panel-border)', paddingTop: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
          <span style={{ color: 'var(--text-muted)' }}>Throughput</span>
          <span style={{ fontWeight: 600 }}>{throughput.toLocaleString()} msg/s</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
          <span style={{ color: 'var(--text-muted)' }}>Latency</span>
          <span style={{ fontWeight: 600, color: latency > 40 ? 'var(--neon-orange)' : 'inherit' }}>{latency}ms</span>
        </div>
      </div>
    </Card>
  );
};

const PipelineMonitoring = () => {
  const [metrics, setMetrics] = useState({
    kafka: { latency: 4, throughput: 8432, status: 'Stable' },
    spark: { latency: 12, throughput: 8432, status: 'Stable' },
    features: { latency: 18, throughput: 8432, status: 'Warning' },
    model: { latency: 42, throughput: 8432, status: 'Stable' },
    alerts: { latency: 5, throughput: 34, status: 'Stable' }
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => ({
        kafka: { ...prev.kafka, throughput: prev.kafka.throughput + Math.floor(Math.random() * 100) - 50, latency: Math.max(2, prev.kafka.latency + Math.floor(Math.random() * 3) - 1) },
        spark: { ...prev.spark, throughput: prev.kafka.throughput, latency: Math.max(8, prev.spark.latency + Math.floor(Math.random() * 4) - 2) },
        features: { ...prev.features, throughput: prev.kafka.throughput, latency: Math.max(12, prev.features.latency + Math.floor(Math.random() * 6) - 3) },
        model: { ...prev.model, throughput: prev.kafka.throughput, latency: Math.max(30, prev.model.latency + Math.floor(Math.random() * 10) - 5) },
        alerts: { ...prev.alerts, throughput: Math.floor(prev.kafka.throughput * 0.005), latency: Math.max(2, prev.alerts.latency + Math.floor(Math.random() * 2) - 1) },
      }));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div>
        <h1 className="text-gradient" style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Data Pipeline Topology</h1>
        <p style={{ color: 'var(--text-muted)' }}>End-to-end monitoring of the real-time AI fraud detection cluster.</p>
      </div>

      <div style={{ position: 'relative', marginTop: '2rem', padding: '2rem 0' }}>
        {/* SVG Flow Lines Behind Components */}
        <svg style={{ position: 'absolute', top: '0', left: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: 1 }}>
          <defs>
            <linearGradient id="flowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="transparent" />
              <stop offset="50%" stopColor="var(--neon-blue)" />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
            <linearGradient id="flowWarning" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="transparent" />
              <stop offset="50%" stopColor="var(--neon-orange)" />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
          </defs>
          
          <path d="M 240 120 L 300 120" stroke="rgba(100,150,255,0.2)" strokeWidth="3" fill="none" />
          <line x1="240" y1="120" x2="300" y2="120" stroke="url(#flowGrad)" strokeWidth="3" strokeDasharray="10 20" className="animate-dash" />
          
          <path d="M 520 120 L 580 120" stroke="rgba(100,150,255,0.2)" strokeWidth="3" fill="none" />
          <line x1="520" y1="120" x2="580" y2="120" stroke="url(#flowGrad)" strokeWidth="3" strokeDasharray="10 20" className="animate-dash" />

          <path d="M 800 120 L 860 120" stroke="rgba(100,150,255,0.2)" strokeWidth="3" fill="none" />
          <line x1="800" y1="120" x2="860" y2="120" stroke="url(#flowGrad)" strokeWidth="3" strokeDasharray="10 20" className="animate-dash" />

          <path d="M 1080 120 L 1140 120" stroke="rgba(100,150,255,0.2)" strokeWidth="3" fill="none" />
          <line x1="1080" y1="120" x2="1140" y2="120" stroke="url(#flowGrad)" strokeWidth="3" strokeDasharray="10 20" className="animate-dash" />
          
          <style>{`
            .animate-dash {
              animation: dashFlow 1s linear infinite;
            }
          `}</style>
        </svg>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4rem', overflowX: 'auto', paddingBottom: '2rem' }}>
          <PipelineStage title="Kafka Ingestion" icon={Server} {...metrics.kafka} />
          <PipelineStage title="Spark Stream" icon={Zap} {...metrics.spark} />
          <PipelineStage title="Feature Eng." icon={Database} {...metrics.features} />
          <PipelineStage title="Model Service" icon={Brain} {...metrics.model} />
          <PipelineStage title="Alert Engine" icon={ShieldCheck} {...metrics.alerts} />
        </div>
      </div>

      <div className="grid-cols-2" style={{ marginTop: '2rem' }}>
         <Card title="Cluster Health Logs" action={<Badge status="success">No Active Alerts</Badge>}>
           <div style={{ fontFamily: 'monospace', fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.6', background: 'rgba(0,0,0,0.3)', padding: '1rem', borderRadius: '6px' }}>
             <div>[03:04:12] INFO: Kafka consumer lag stable at 12ms.</div>
             <div>[03:04:15] INFO: Spark micro-batch processing complete: 8432 records.</div>
             <div style={{ color: 'var(--neon-orange)' }}>[03:04:18] WARN: Feature store cache miss rate increased to 4.2%.</div>
             <div>[03:04:22] INFO: Model Server replica 3 auto-scaled successfully.</div>
             <div>[03:04:25] INFO: Graph embedding module synced.</div>
           </div>
         </Card>
         <Card title="Resource Allocation">
           <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
             <div>
               <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem', fontSize: '0.85rem' }}>
                 <span style={{ color: 'var(--text-muted)' }}>Memory Usage (Spark)</span>
                 <span>72%</span>
               </div>
               <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px' }}>
                 <div style={{ width: '72%', height: '100%', background: 'var(--neon-purple)', borderRadius: '3px' }}></div>
               </div>
             </div>
             <div>
               <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem', fontSize: '0.85rem' }}>
                 <span style={{ color: 'var(--text-muted)' }}>GPU Utilization (Model Serve)</span>
                 <span>84%</span>
               </div>
               <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px' }}>
                 <div style={{ width: '84%', height: '100%', background: 'var(--neon-orange)', borderRadius: '3px' }}></div>
               </div>
             </div>
             <div>
               <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem', fontSize: '0.85rem' }}>
                 <span style={{ color: 'var(--text-muted)' }}>CPU (Ingestion)</span>
                 <span>42%</span>
               </div>
               <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px' }}>
                 <div style={{ width: '42%', height: '100%', background: 'var(--neon-blue)', borderRadius: '3px' }}></div>
               </div>
             </div>
           </div>
         </Card>
      </div>
    </div>
  );
};

export default PipelineMonitoring;
