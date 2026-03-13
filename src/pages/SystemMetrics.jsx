import React, { useState, useEffect } from 'react';
import { Card, StatCard } from '../components/Card';
import { Badge } from '../components/Badge';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, Server } from 'lucide-react';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-panel" style={{ padding: '0.5rem 1rem' }}>
        <p style={{ margin: 0, color: 'var(--text-main)', fontSize: '0.85rem' }}>{label}</p>
        <p style={{ margin: 0, color: payload[0].color, fontWeight: 'bold' }}>
          {payload[0].name}: {payload[0].value} ms
        </p>
      </div>
    );
  }
  return null;
};

const SystemMetrics = () => {
  const [latencyData, setLatencyData] = useState(
    Array(20).fill(0).map((_, i) => ({
      time: '-' + (20-i) + 's',
      kafka: 4 + Math.random() * 2,
      spark: 12 + Math.random() * 4,
      model: 42 + Math.random() * 10,
      api: 65 + Math.random() * 15
    }))
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setLatencyData(prev => {
        const newPoint = {
          time: new Date().toLocaleTimeString([], { hour12: false, second: '2-digit', minute: '2-digit' }),
          kafka: Math.max(2, 4 + Math.random() * 5 - 2),
          spark: Math.max(8, 12 + Math.random() * 8 - 4),
          model: Math.max(30, 42 + Math.random() * 15 - 5),
          api: Math.max(50, 65 + Math.random() * 20 - 10)
        };
        return [...prev.slice(1), newPoint];
      });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="text-gradient" style={{ fontSize: '2rem', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Activity size={28} /> Infrastructure Operations
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>Hardware telemetry, end-to-end latency tracking, and system health.</p>
        </div>
        <Badge status="success"><Server size={14} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} /> All Systems Operational</Badge>
      </div>

      <section className="grid-cols-4">
        <StatCard title="Kafka Throughput" value="8,432 msg/s" status="up" trend="4%" />
        <StatCard title="Spark Compute Time" value="12 ms" status="none" trend="0%" />
        <StatCard title="Model Inference Time" value="42 ms" status="down" trend="2%" />
        <StatCard title="Total API Latency" value="65 ms" status="down" trend="1%" />
      </section>

      <div className="grid-cols-2">
        <Card title="End-to-End Latency Tracking (ms)">
          <div style={{ height: '300px', width: '100%', marginTop: '1rem' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={latencyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colModel" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--neon-purple)" stopOpacity={0.5}/>
                    <stop offset="95%" stopColor="var(--neon-purple)" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colAPI" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--neon-blue)" stopOpacity={0.5}/>
                    <stop offset="95%" stopColor="var(--neon-blue)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="api" stackId="1" stroke="var(--neon-blue)" fill="url(#colAPI)" name="Overall API" animationDuration={500} />
                <Area type="monotone" dataKey="model" stackId="2" stroke="var(--neon-purple)" fill="url(#colModel)" name="ML Inference" animationDuration={500} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Active Pods & Microservices">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' }}>
            
            <div style={{ padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.25rem' }}>auth-ingress-gateway</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>4 instances • Load: 45%</div>
              </div>
              <Badge status="success">Healthy</Badge>
            </div>

            <div style={{ padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.25rem' }}>kafka-broker-cluster</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>12 nodes • CPU: 65%</div>
              </div>
              <Badge status="success">Healthy</Badge>
            </div>

            <div style={{ padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.25rem' }}>spark-streaming-workers</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>32 executors • Mem: 82%</div>
              </div>
              <Badge status="success">Healthy</Badge>
            </div>

            <div style={{ padding: '1rem', background: 'rgba(255,170,0,0.1)', border: '1px solid rgba(255,170,0,0.2)', borderRadius: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '0.25rem' }}>tf-serving-model-api</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--neon-orange)' }}>8 instances • GPU: 94%</div>
              </div>
              <Badge status="warning">Scaling</Badge>
            </div>

          </div>
        </Card>
      </div>
    </div>
  );
};

export default SystemMetrics;
