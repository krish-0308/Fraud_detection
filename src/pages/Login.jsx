import React, { useState } from 'react';
import { Shield, Lock, Mail, User, Eye, EyeOff, ArrowRight } from 'lucide-react';
import homepageImg from '../assets/homepage.png';

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAuth = (e) => {
    e.preventDefault();
    if (loading) return;
    
    setLoading(true);
    setError('');

    // Simulate network delay for processing UX
    setTimeout(() => {
      // In real life, valid username structure checking goes here
      if (username === 'admin') {
        if (password === 'admin') {
          onLogin();
        } else {
          setError('Invalid credentials entered.');
          setLoading(false);
        }
      } else {
        setError('Account not found in the system.');
        setLoading(false);
      }
    }, 1200);
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#f4f4f5',
      padding: '2rem',
      fontFamily: '"Inter", sans-serif'
    }}>
      <div style={{
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'wrap',
        background: '#ffffff',
        borderRadius: '16px',
        overflow: 'hidden',
        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.08)',
        border: '1px solid #e5e7eb',
        maxWidth: '1000px',
        width: '100%',
        minHeight: '550px'
      }}>
        
        {/* Left Side - BizPay Branding & Lottie Graphic */}
        <div style={{
          flex: '1 1 400px',
          background: '#f8fafc',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '3rem',
          borderRight: '1px solid #e5e7eb',
          textAlign: 'center'
        }}>
          <img 
            src={homepageImg} 
            alt="BizPay Platform" 
            style={{ width: '100%', maxWidth: '280px', height: 'auto', objectFit: 'contain', marginBottom: '1rem' }} 
          />

          <dotlottie-wc 
            src="https://lottie.host/d5476a1c-b013-4b89-b801-7ff9dd89f7f2/ngKnnvExSl.lottie"
            style={{ width: '100%', maxWidth: '280px', height: '280px', marginBottom: '1.5rem' }}
            autoplay
            loop>
          </dotlottie-wc>

          <p style={{
            color: '#1f2937',
            fontSize: '1.1rem',
            fontWeight: 800,
            maxWidth: '300px',
            lineHeight: '1.4'
          }}>
            BizPay — Secure Every Transaction.
          </p>
        </div>

        {/* Right Side - Login Form */}
        <div style={{
          flex: '1 1 400px',
          padding: '4rem 3rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          background: '#ffffff'
        }}>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.5rem', color: '#1f2937' }}>
            Welcome back
          </h2>
          <p style={{ color: '#6b7280', marginBottom: '2.5rem', fontSize: '0.95rem' }}>
            Sign in to access your transaction monitoring dashboard.
          </p>

          <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            
            {error && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.75rem 1rem',
                background: '#fef2f2',
                border: '1px solid #fecaca',
                borderRadius: '8px',
                color: '#b91c1c',
                fontSize: '0.85rem',
                fontWeight: 500
              }}>
                {error}
              </div>
            )}

            {/* Username Field */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#374151' }}>Username</label>
              <div style={{ position: 'relative' }}>
                <User size={18} color="#9ca3af" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type="text"
                  placeholder="admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  style={{ 
                    paddingLeft: '2.75rem', 
                    width: '100%', 
                    padding: '0.75rem 1rem 0.75rem 2.75rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '0.95rem',
                    color: '#1f2937',
                    outline: 'none',
                    transition: 'border-color 0.2s ease, box-shadow 0.2s ease'
                  }}
                  onFocus={(e) => { e.target.style.borderColor = '#2563eb'; e.target.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.1)'; }}
                  onBlur={(e) => { e.target.style.borderColor = '#d1d5db'; e.target.style.boxShadow = 'none'; }}
                  required
                />
              </div>
            </div>
            
            {/* Password Field */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#374151' }}>Enter Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={18} color="#9ca3af" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ 
                    paddingLeft: '2.75rem', 
                    width: '100%', 
                    padding: '0.75rem 2.75rem 0.75rem 2.75rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '8px',
                    fontSize: '0.95rem',
                    color: '#1f2937',
                    outline: 'none',
                    transition: 'border-color 0.2s ease, box-shadow 0.2s ease'
                  }}
                  onFocus={(e) => { e.target.style.borderColor = '#2563eb'; e.target.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.1)'; }}
                  onBlur={(e) => { e.target.style.borderColor = '#d1d5db'; e.target.style.boxShadow = 'none'; }}
                  required
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ 
                    position: 'absolute', 
                    right: '1rem', 
                    top: '50%', 
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#9ca3af',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 0
                  }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Remember & Forgot Row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.25rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                <input type="checkbox" style={{ width: '16px', height: '16px', accentColor: '#2563eb', cursor: 'pointer' }} />
                <span style={{ fontSize: '0.85rem', color: '#4b5563', fontWeight: 500 }}>Remember me</span>
              </label>
              <a href="#" style={{ fontSize: '0.85rem', color: '#2563eb', fontWeight: 600, textDecoration: 'none' }}>Forgot password?</a>
            </div>

            {/* Submit Button */}
            <button 
              type="submit" 
              disabled={loading}
              style={{ 
                width: '100%', 
                marginTop: '1rem', 
                padding: '0.85rem', 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center',
                gap: '0.5rem',
                fontSize: '1rem',
                fontWeight: 600,
                color: '#ffffff',
                background: loading ? '#93c5fd' : '#2563eb',
                border: 'none',
                borderRadius: '8px',
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'background 0.2s ease'
              }}
              onMouseEnter={(e) => !loading && (e.target.style.background = '#1d4ed8')}
              onMouseLeave={(e) => !loading && (e.target.style.background = '#2563eb')}
            >
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <svg className="animate-spin" viewBox="0 0 24 24" fill="none" width="20" height="20" style={{ animation: 'spin 1s linear infinite' }}>
                    <circle cx="12" cy="12" r="10" stroke="#ffffff" strokeWidth="4" strokeOpacity="0.3"></circle>
                    <path fill="#ffffff" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing...
                </span>
              ) : (
                <>Sign in to BizPay <ArrowRight size={18} /></>
              )}
            </button>
            
            {/* Security Notice */}
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              gap: '0.5rem', 
              marginTop: '1.5rem',
              paddingTop: '1.5rem',
              borderTop: '1px solid #f3f4f6',
              color: '#6b7280' 
            }}>
              <Lock size={14} />
              <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>Protected by BizPay Security Engine</span>
            </div>

             <div style={{ textAlign: 'center', marginTop: '0.5rem' }}>
                <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Use 'admin' as both Username & Password to mock login.</span>
             </div>

          </form>

        </div>
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}} />
    </div>
  );
};

export default Login;
