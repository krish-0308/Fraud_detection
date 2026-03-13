import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  ShieldAlert, 
  LayoutDashboard,
  CreditCard,
  AlertTriangle,
  FileCheck,
  Users,
  Share2,
  Cpu,
  FileText,
  Activity,
  Settings
} from 'lucide-react';

const Sidebar = () => {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <ShieldAlert size={28} color="var(--primary-blue)" />
        <span>BizPay</span>
      </div>
      
      <nav className="flex-col w-full" style={{ gap: '0.25rem' }}>
        <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.5rem', marginTop: '0.5rem' }}>Monitoring</div>
        
        <NavLink to="/" className={({ isActive }) => 'nav-link ' + (isActive ? 'active' : '')} end>
          <LayoutDashboard size={18} />
          <span>Overview</span>
        </NavLink>
        
        <NavLink to="/transactions" className={({ isActive }) => 'nav-link ' + (isActive ? 'active' : '')}>
          <CreditCard size={18} />
          <span>Transactions</span>
        </NavLink>
        
        <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.5rem', marginTop: '1.5rem' }}>Investigation</div>

        <NavLink to="/investigate" className={({ isActive }) => 'nav-link ' + (isActive ? 'active' : '')}>
          <AlertTriangle size={18} />
          <span>Fraud Alerts</span>
        </NavLink>

        <NavLink to="/accounts" className={({ isActive }) => 'nav-link ' + (isActive ? 'active' : '')}>
          <Users size={18} />
          <span>Accounts</span>
        </NavLink>

        <NavLink to="/network" className={({ isActive }) => 'nav-link ' + (isActive ? 'active' : '')}>
          <Share2 size={18} />
          <span>Network Analysis</span>
        </NavLink>

        <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.5rem', marginTop: '1.5rem' }}>System</div>

        <NavLink to="/insights" className={({ isActive }) => 'nav-link ' + (isActive ? 'active' : '')}>
          <Cpu size={18} />
          <span>Risk Models</span>
        </NavLink>

        <NavLink to="/reports" className={({ isActive }) => 'nav-link ' + (isActive ? 'active' : '')}>
          <FileText size={18} />
          <span>Reports</span>
        </NavLink>

        <NavLink to="/pipeline" className={({ isActive }) => 'nav-link ' + (isActive ? 'active' : '')}>
          <Activity size={18} />
          <span>Audit Logs</span>
        </NavLink>

        <NavLink to="/settings" className={({ isActive }) => 'nav-link ' + (isActive ? 'active' : '')} style={{ marginTop: 'auto' }}>
          <Settings size={18} />
          <span>Settings</span>
        </NavLink>
      </nav>
    </aside>
  );
};

export default Sidebar;
