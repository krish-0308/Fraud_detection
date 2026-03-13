import React, { useState, useEffect, useRef } from 'react';
import { Search, Bell, User, CheckCircle, AlertCircle, XCircle } from 'lucide-react';
import { useTransactionStream } from '../data/liveStream';

const TopHeader = ({ search, setSearch }) => {
  const { transactions } = useTransactionStream(true);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Compute Notifications from Stream (Simulated SMS Responses)
  const notifications = transactions
    .filter(t => t.status === 'Blocked' || t.status === 'Flagged')
    .slice(0, 5) // Keep top 5 latest
    .map(t => {
      const isAnomaly = t.triggeredRules?.includes('Geo Velocity Anomaly') || t.triggeredRules?.includes('Impossible Travel');
      return {
        id: t.id,
        user: t.user_id,
        time: t.time,
        type: isAnomaly ? 'disputed' : 'approved',
        message: isAnomaly ? `responded "NO, NOT ME." to SMS alert.` : `responded "YES" to SMS alert.`
      };
    });

  const unreadCount = notifications.length;

  return (
    <header className="top-header" style={{ position: 'relative', zIndex: 50 }}>
      {/* Search Layout */}
      <div style={{ flex: 1, maxWidth: '500px' }}>
        <div style={{ 
          position: 'relative', 
          display: 'flex', 
          alignItems: 'center',
          background: '#f1f5f9',
          borderRadius: '8px',
          padding: '0.4rem 1rem'
        }}>
          <Search size={18} color="var(--text-muted)" style={{ marginRight: '0.5rem' }} />
          <input 
            type="text" 
            placeholder="Search transactions, accounts, or alerts..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ 
              border: 'none', 
              background: 'transparent', 
              width: '100%', 
              outline: 'none', 
              fontSize: '0.9rem',
              color: 'var(--text-main)',
              fontFamily: 'inherit'
            }} 
          />
        </div>
      </div>

      {/* Right Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        {/* Notification Bell Dropdown */}
        <div style={{ position: 'relative' }} ref={dropdownRef}>
          <div 
            style={{ position: 'relative', cursor: 'pointer', padding: '0.25rem' }} 
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
          >
            <Bell size={20} color="var(--text-muted)" />
            {unreadCount > 0 && (
              <div style={{ position: 'absolute', top: '0px', right: '0px', width: '8px', height: '8px', background: 'var(--status-error)', borderRadius: '50%', border: '2px solid var(--panel-bg)'}}></div>
            )}
          </div>

          {/* Dropdown Menu */}
          {isNotificationsOpen && (
            <div style={{
              position: 'absolute',
              top: '120%',
              right: '-10px', // slightly offset to align nicely with icon
              width: '320px',
              background: '#ffffff',
              border: '1px solid var(--panel-border)',
              borderRadius: '8px',
              boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
              overflow: 'hidden',
              filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.05))',
            }}>
              <div style={{ padding: '0.75rem 1rem', background: '#f8fafc', borderBottom: '1px solid var(--panel-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-main)' }}>Notifications</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--primary-blue)', cursor: 'pointer' }}>Mark all read</span>
              </div>
              
              <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
                {notifications.length === 0 ? (
                  <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    No recent alerts.
                  </div>
                ) : (
                  notifications.map((notif, idx) => (
                    <div key={idx} style={{ 
                      padding: '1rem', 
                      borderBottom: '1px solid #f1f5f9',
                      display: 'flex',
                      gap: '0.75rem',
                      alignItems: 'flex-start',
                      cursor: 'pointer',
                      transition: 'background 0.2s'
                    }} className="hover:bg-slate-50">
                      
                      <div style={{ marginTop: '2px' }}>
                        {notif.type === 'disputed' ? (
                          <AlertCircle size={16} color="var(--status-error)" />
                        ) : (
                          <CheckCircle size={16} color="var(--status-success)" />
                        )}
                      </div>
                      
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: 1.4 }}>
                          <span style={{ fontWeight: 600 }}>{notif.user}</span> {notif.message}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'flex', justifyContent: 'space-between' }}>
                          <span>Txn: {notif.id}</span>
                          <span>{notif.time}</span>
                        </div>
                      </div>

                    </div>
                  ))
                )}
              </div>
              
              <div style={{ padding: '0.75rem', textAlign: 'center', borderTop: '1px solid var(--panel-border)', fontSize: '0.85rem', color: 'var(--primary-blue)', cursor: 'pointer', background: '#f8fafc' }}>
                View All Intelligence
              </div>
            </div>
          )}
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', borderLeft: '1px solid var(--panel-border)', paddingLeft: '1.5rem' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)' }}>Analyst A.</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>L3 Investigator</div>
          </div>
          <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--primary-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
            <User size={18} />
          </div>
        </div>
      </div>
    </header>
  );
};

export default TopHeader;
