import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layers3, Eye, EyeOff } from 'lucide-react';
import { apiPost } from '@ai/shared-api';
import { setCurrentUser } from '@ai/shared-auth';
import type { UserProfile } from '@ai/shared-types';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await apiPost<{ data: UserProfile }>('/auth/login', { email, password });
      setCurrentUser(res.data);
      navigate('/dashboard');
    } catch {
      setError('Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '12px 14px', background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8,
    color: '#F1F5F9', fontSize: 14, outline: 'none',
    boxSizing: 'border-box',
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#0F0F1A', padding:24 }}>
      <div style={{ width:'100%', maxWidth:400 }}>
        {/* Brand */}
        <div style={{ textAlign:'center', marginBottom:36 }}>
          <div style={{ width:56, height:56, borderRadius:14, background:'linear-gradient(135deg,#7C3AED,#EC4899)', display:'inline-flex', alignItems:'center', justifyContent:'center', boxShadow:'0 8px 24px rgba(124,58,237,0.4)', marginBottom:16 }}>
            <Layers3 size={26} color="#fff" />
          </div>
          <h1 style={{ fontSize:24, fontWeight:800, color:'#F1F5F9', margin:'0 0 6px', letterSpacing:'-0.025em' }}>All-in-1 AI</h1>
          <p style={{ fontSize:14, color:'#64748B', margin:0 }}>Sign in to your creative workspace</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:16, padding:28 }}>
          {error && (
            <div style={{ background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.2)', borderRadius:8, padding:'10px 14px', fontSize:13, color:'#FCA5A5', marginBottom:18 }}>
              {error}
            </div>
          )}
          <div style={{ marginBottom:16 }}>
            <label style={{ display:'block', fontSize:12, fontWeight:600, color:'#94A3B8', marginBottom:6 }}>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} style={inputStyle} placeholder="you@example.com" required />
          </div>
          <div style={{ marginBottom:24, position:'relative' }}>
            <label style={{ display:'block', fontSize:12, fontWeight:600, color:'#94A3B8', marginBottom:6 }}>Password</label>
            <input type={showPw?'text':'password'} value={password} onChange={e => setPassword(e.target.value)} style={{ ...inputStyle, paddingRight:44 }} placeholder="••••••••" required />
            <button type="button" onClick={() => setShowPw(p=>!p)} style={{ position:'absolute', right:12, top:34, background:'none', border:'none', color:'#64748B', cursor:'pointer', display:'flex', alignItems:'center' }}>
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <button type="submit" disabled={loading} style={{ width:'100%', padding:'13px', background:'linear-gradient(135deg,#7C3AED,#EC4899)', border:'none', borderRadius:9, color:'#fff', fontSize:14, fontWeight:700, cursor: loading?'not-allowed':'pointer', opacity: loading?0.7:1, transition:'opacity 0.15s' }}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
