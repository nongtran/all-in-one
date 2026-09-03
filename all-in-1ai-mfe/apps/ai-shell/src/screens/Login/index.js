import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layers3, Eye, EyeOff } from 'lucide-react';
import { apiPost } from '@ai/shared-api';
import { setCurrentUser } from '@ai/shared-auth';
const Login = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPw, setShowPw] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await apiPost('/auth/login', { email, password });
            setCurrentUser(res.data);
            navigate('/dashboard');
        }
        catch {
            setError('Invalid email or password. Please try again.');
        }
        finally {
            setLoading(false);
        }
    };
    const inputStyle = {
        width: '100%', padding: '12px 14px', background: 'rgba(255,255,255,0.05)',
        border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8,
        color: '#F1F5F9', fontSize: 14, outline: 'none',
        boxSizing: 'border-box',
    };
    return (_jsx("div", { style: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0F0F1A', padding: 24 }, children: _jsxs("div", { style: { width: '100%', maxWidth: 400 }, children: [_jsxs("div", { style: { textAlign: 'center', marginBottom: 36 }, children: [_jsx("div", { style: { width: 56, height: 56, borderRadius: 14, background: 'linear-gradient(135deg,#7C3AED,#EC4899)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 24px rgba(124,58,237,0.4)', marginBottom: 16 }, children: _jsx(Layers3, { size: 26, color: "#fff" }) }), _jsx("h1", { style: { fontSize: 24, fontWeight: 800, color: '#F1F5F9', margin: '0 0 6px', letterSpacing: '-0.025em' }, children: "All-in-1 AI" }), _jsx("p", { style: { fontSize: 14, color: '#64748B', margin: 0 }, children: "Sign in to your creative workspace" })] }), _jsxs("form", { onSubmit: handleSubmit, style: { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, padding: 28 }, children: [error && (_jsx("div", { style: { background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#FCA5A5', marginBottom: 18 }, children: error })), _jsxs("div", { style: { marginBottom: 16 }, children: [_jsx("label", { style: { display: 'block', fontSize: 12, fontWeight: 600, color: '#94A3B8', marginBottom: 6 }, children: "Email" }), _jsx("input", { type: "email", value: email, onChange: e => setEmail(e.target.value), style: inputStyle, placeholder: "you@example.com", required: true })] }), _jsxs("div", { style: { marginBottom: 24, position: 'relative' }, children: [_jsx("label", { style: { display: 'block', fontSize: 12, fontWeight: 600, color: '#94A3B8', marginBottom: 6 }, children: "Password" }), _jsx("input", { type: showPw ? 'text' : 'password', value: password, onChange: e => setPassword(e.target.value), style: { ...inputStyle, paddingRight: 44 }, placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022", required: true }), _jsx("button", { type: "button", onClick: () => setShowPw(p => !p), style: { position: 'absolute', right: 12, top: 34, background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', display: 'flex', alignItems: 'center' }, children: showPw ? _jsx(EyeOff, { size: 16 }) : _jsx(Eye, { size: 16 }) })] }), _jsx("button", { type: "submit", disabled: loading, style: { width: '100%', padding: '13px', background: 'linear-gradient(135deg,#7C3AED,#EC4899)', border: 'none', borderRadius: 9, color: '#fff', fontSize: 14, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, transition: 'opacity 0.15s' }, children: loading ? 'Signing in...' : 'Sign In' })] })] }) }));
};
export default Login;
//# sourceMappingURL=index.js.map