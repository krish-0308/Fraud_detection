import React, { useState, useEffect } from 'react';
import { Card, StatCard } from '../components/Card';
import { Badge } from '../components/Badge';
import { 
  ArrowRight, 
  Database, 
  Zap, 
  Brain, 
  ShieldCheck, 
  LayoutDashboard,
  Server
} from 'lucide-react';

const PipelineNode = ({ icon: Icon, title, status, isActive }) => {
  return (
    <div className={`flex-col flex-row justify-center pb-4 pt-4 px-6 rounded-lg border \${isActive ? 'bg-blue-900/20 border-blue-500/50' : 'bg-gray-900/50 border-gray-700'} transition-all duration-300`} 
         style={{ 
           background: isActive ? 'rgba(0, 240, 255, 0.1)' : 'var(--panel-bg)',
           borderColor: isActive ? 'var(--neon-blue)' : 'var(--panel-border)',
           boxShadow: isActive ? '0 0 15px rgba(0, 240, 255, 0.2)' : 'none',
           borderRadius: '8px',
           padding: '1.5rem',
           display: 'flex',
           flexDirection: 'column',
           alignItems: 'center',
           gap: '1rem',
           width: '160px'
         }}>
      <div style={{ color: isActive ? 'var(--neon-blue)' : 'var(--text-muted)' }}>
        <Icon size={32} />
      </div>
      <div style={{ textAlign: 'center' }}>
        <h4 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: 'var(--text-main)' }}>{title}</h4>
        <Badge status={status === 'Stable' ? 'success' : 'warning'}>{status}</Badge>
      </div>
    </div>
  );
};

const LandingPage = () => {
  const [metrics, setMetrics] = useState({
    tps: 8432,
    fraudToday: 1420,
    latency: 18,
    accuracy: 99.98
  });
  
  const [activeNode, setActiveNode] = useState(0);

  // Simulate real-time updates
  useEffect(() => {
    const metricsInterval = setInterval(() => {
      setMetrics(prev => ({
        tps: prev.tps + Math.floor(Math.random() * 100) - 50,
        fraudToday: prev.fraudToday + (Math.random() > 0.8 ? 1 : 0),
        latency: Math.max(12, Math.min(25, prev.latency + Math.floor(Math.random() * 5) - 2)),
        accuracy: 99.98
      }));
    }, 2000);

    const pipelineInterval = setInterval(() => {
      setActiveNode(prev => (prev + 1) % 6);
    }, 1000);

    return () => {
      clearInterval(metricsInterval);
      clearInterval(pipelineInterval);
    };
  }, []);

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
      
      {/* Header Section */}
      <section>
        <Badge status="success">System Online</Badge>
        <h1 className="text-gradient" style={{ fontSize: '3rem', margin: '1rem 0', fontWeight: '800' }}>
          BizPay — Real-Time AI Fraud Detection
        </h1>
        <p style={{ fontSize: '1.2rem', color: 'var(--text-muted)', maxWidth: '900px', lineHeight: '1.6' }}>
          Monitoring millions of transactions per second. Powered by an enterprise-grade data pipeline: Kafka ingestion, Spark streaming, and advanced Machine Learning models to detect and block fraud before it happens.
        </p>
      </section>

      {/* Metrics Row */}
      <section className="grid-cols-4">
        <StatCard title="Transactions / Sec" value={metrics.tps.toLocaleString()} status="up" trend="4.2%" />
        <StatCard title="Fraud Prevented (Today)" value={metrics.fraudToday.toLocaleString()} status="up" trend="12.5%" />
        <StatCard title="Avg Latency (ms)" value={`${metrics.latency} ms`} status="down" trend="2.1%" />
        <StatCard title="Model Accuracy" value={`${metrics.accuracy}%`} status="up" trend="0.01%" />
      </section>

      {/* Pipeline Visualization */}
      <section>
        <Card title="Live Platform Architecture" action={<div className="stream-pulse" style={{ marginRight: '1rem' }}>Streaming Data</div>}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '2rem 0', overflowX: 'auto' }}>
            
            <PipelineNode icon={Database} title="Transaction Stream" status="Stable" isActive={activeNode === 0} />
            <ArrowRight size={24} style={{ color: activeNode === 0 ? 'var(--neon-blue)' : 'var(--panel-border)' }} />
            
            <PipelineNode icon={Server} title="Kafka Ingestion" status="Stable" isActive={activeNode === 1} />
            <ArrowRight size={24} style={{ color: activeNode === 1 ? 'var(--neon-blue)' : 'var(--panel-border)' }} />
            
            <PipelineNode icon={Zap} title="Spark Processing" status="Stable" isActive={activeNode === 2} />
            <ArrowRight size={24} style={{ color: activeNode === 2 ? 'var(--neon-blue)' : 'var(--panel-border)' }} />
            
            <PipelineNode icon={Brain} title="ML Fraud Model" status="Stable" isActive={activeNode === 3} />
            <ArrowRight size={24} style={{ color: activeNode === 3 ? 'var(--neon-blue)' : 'var(--panel-border)' }} />
            
            <PipelineNode icon={ShieldCheck} title="Alert Engine" status="Stable" isActive={activeNode === 4} />
            <ArrowRight size={24} style={{ color: activeNode === 4 ? 'var(--neon-blue)' : 'var(--panel-border)' }} />
            
            <PipelineNode icon={LayoutDashboard} title="Dashboard" status="Stable" isActive={activeNode === 5} />

          </div>
        </Card>
      </section>

      {/* Feature Highlights */}
      <section className="grid-cols-3">
        <Card title="Sub-50ms Latency">
          <p style={{ color: 'var(--text-muted)', lineHeight: '1.5' }}>
            Ultra-low latency decisioning ensures seamless checkout experiences while maintaining bank-grade security perimeters.
          </p>
        </Card>
        <Card title="Adaptive ML Models">
          <p style={{ color: 'var(--text-muted)', lineHeight: '1.5' }}>
            Graph neural networks and deep-learning ensembles continually evolve to spot new syndicates and emerging attack vectors.
          </p>
        </Card>
        <Card title="Enterprise Readiness">
          <p style={{ color: 'var(--text-muted)', lineHeight: '1.5' }}>
            Built for extreme throughput with distributed stream processing frameworks, resilient to zone failures and sudden volume spikes.
          </p>
        </Card>
      </section>

    </div>
  );
};

export default LandingPage;
