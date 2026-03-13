import React from 'react';

// Light-theme strict Card component replacing the glassmorphism setup
export const Card = ({ title, children, action, className = '' }) => {
  return (
    <div className={'glass-panel ' + className} style={{ display: 'flex', flexDirection: 'column' }}>
      {title && (
        <div className="card-header">
          <h2 className="card-title">{title}</h2>
          {action && <div>{action}</div>}
        </div>
      )}
      <div className="card-body" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {children}
      </div>
    </div>
  );
};

// Simple Stat block for the new Overview page
export const StatCard = ({ title, value, trend, icon }) => {
  const isPos = trend && trend.startsWith('+');
  return (
    <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div className="stat-label">{title}</div>
          <div className="stat-value">{value}</div>
        </div>
        {icon && (
          <div style={{ padding: '0.75rem', borderRadius: '8px', background: 'var(--bg-color)', color: 'var(--primary-blue)' }}>
            {icon}
          </div>
        )}
      </div>
      {trend && (
        <div style={{ marginTop: '1rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem', color: isPos ? 'var(--status-success)' : 'var(--text-muted)' }}>
          <span style={{ fontWeight: 600 }}>{trend}</span>
          <span style={{ color: 'var(--text-muted)' }}>vs last week</span>
        </div>
      )}
    </div>
  );
};
