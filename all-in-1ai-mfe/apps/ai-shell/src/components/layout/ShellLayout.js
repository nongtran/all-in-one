import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Video, Sparkles, Paintbrush2, CreditCard, Globe, LogOut, ChevronLeft, ChevronRight, Layers3, } from 'lucide-react';
import { getCurrentUser, clearAuthData } from '@ai/shared-auth';
const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, desc: 'Overview', color: '#7C3AED' },
    { label: 'AI Video', path: '/studio/video', icon: Video, desc: 'Video Creator', color: '#EC4899' },
    { label: 'Images AI', path: '/studio/images', icon: Sparkles, desc: 'AI Image Gen', color: '#06B6D4' },
    { label: 'Image Editor', path: '/studio/editor', icon: Paintbrush2, desc: 'Canvas Editor', color: '#10B981' },
    { label: 'Card Design', path: '/studio/cards', icon: CreditCard, desc: 'Business Cards', color: '#F59E0B' },
    { label: 'Web Builder', path: '/studio/web-builder', icon: Globe, desc: 'Visual Builder', color: '#EF4444' },
];
export const ShellLayout = ({ children }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const user = getCurrentUser();
    const [isCollapsed, setIsCollapsed] = useState(() => {
        return typeof window !== 'undefined' && localStorage.getItem('ai_sidebar_collapsed') === 'true';
    });
    useEffect(() => {
        localStorage.setItem('ai_sidebar_collapsed', String(isCollapsed));
    }, [isCollapsed]);
    const handleLogout = () => {
        clearAuthData();
        navigate('/login');
    };
    const W = isCollapsed ? '68px' : '248px';
    return (_jsxs("div", { style: { display: 'flex', minHeight: '100vh', fontFamily: '"Inter",system-ui,sans-serif', background: '#0F0F1A' }, children: [_jsxs("aside", { style: {
                    width: W, minWidth: W,
                    background: 'linear-gradient(180deg,#12122A 0%,#0D0D1F 100%)',
                    borderRight: '1px solid rgba(255,255,255,0.06)',
                    display: 'flex', flexDirection: 'column',
                    transition: 'width 0.25s cubic-bezier(0.4,0,0.2,1), min-width 0.25s cubic-bezier(0.4,0,0.2,1)',
                    position: 'relative', zIndex: 40,
                    boxShadow: '4px 0 32px rgba(0,0,0,0.4)',
                }, children: [_jsxs("div", { style: { height: 68, padding: isCollapsed ? '0 14px' : '0 18px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: isCollapsed ? 'center' : 'space-between' }, children: [_jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 10, overflow: 'hidden' }, children: [_jsx("div", { style: { width: 36, height: 36, minWidth: 36, borderRadius: 10, background: 'linear-gradient(135deg,#7C3AED,#EC4899)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(124,58,237,0.4)' }, children: _jsx(Layers3, { size: 18, color: "#fff" }) }), !isCollapsed && (_jsxs("div", { children: [_jsx("div", { style: { fontWeight: 800, fontSize: 14, letterSpacing: '-0.02em', color: '#F1F5F9' }, children: "All-in-1 AI" }), _jsx("div", { style: { fontSize: 11, color: '#7C3AED', fontWeight: 500 }, children: "Creative Platform" })] }))] }), !isCollapsed && (_jsx("button", { onClick: () => setIsCollapsed(true), style: { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, width: 26, height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748B', cursor: 'pointer' }, children: _jsx(ChevronLeft, { size: 15 }) }))] }), _jsxs("nav", { style: { padding: isCollapsed ? '14px 8px' : '14px 10px', flex: 1, overflowY: 'auto' }, children: [!isCollapsed && _jsx("div", { style: { padding: '0 6px 8px', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#3D3D5C' }, children: "Tools" }), navItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = location.pathname.startsWith(item.path);
                                return (_jsxs(Link, { to: item.path, title: isCollapsed ? item.label : undefined, style: {
                                        display: 'flex', alignItems: 'center', justifyContent: isCollapsed ? 'center' : 'flex-start',
                                        gap: 10, padding: isCollapsed ? '11px 0' : '9px 12px',
                                        borderRadius: 8, marginBottom: 3, textDecoration: 'none',
                                        fontSize: 13, fontWeight: isActive ? 600 : 400,
                                        color: isActive ? '#F1F5F9' : '#64748B',
                                        background: isActive ? `linear-gradient(90deg,${item.color}22,${item.color}11)` : 'transparent',
                                        borderLeft: isActive ? `2px solid ${item.color}` : '2px solid transparent',
                                        transition: 'all 0.15s ease',
                                    }, onMouseEnter: e => { if (!isActive) {
                                        e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                                        e.currentTarget.style.color = '#CBD5E1';
                                    } }, onMouseLeave: e => { if (!isActive) {
                                        e.currentTarget.style.background = 'transparent';
                                        e.currentTarget.style.color = '#64748B';
                                    } }, children: [_jsx("div", { style: { color: isActive ? item.color : '#64748B', minWidth: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }, children: _jsx(Icon, { size: 18 }) }), !isCollapsed && _jsx("span", { style: { flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }, children: item.label })] }, item.path));
                            })] }), isCollapsed ? (_jsx("div", { style: { padding: '12px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'center' }, children: _jsx("button", { onClick: () => setIsCollapsed(false), style: { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 7, width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748B', cursor: 'pointer' }, children: _jsx(ChevronRight, { size: 16 }) }) })) : (_jsxs("div", { style: { padding: '12px 14px', borderTop: '1px solid rgba(255,255,255,0.06)' }, children: [_jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }, children: [_jsx("div", { style: { width: 30, height: 30, borderRadius: 8, background: 'linear-gradient(135deg,#7C3AED,#EC4899)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#fff' }, children: user?.name?.[0] ?? user?.email?.[0]?.toUpperCase() ?? 'U' }), _jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [_jsx("div", { style: { fontSize: 12, fontWeight: 600, color: '#E2E8F0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }, children: user?.name ?? user?.email ?? 'User' }), _jsx("div", { style: { fontSize: 11, color: '#475569' }, children: "Studio" })] })] }), _jsxs("button", { onClick: handleLogout, style: { width: '100%', display: 'flex', alignItems: 'center', gap: 6, padding: '7px 10px', borderRadius: 7, border: '1px solid rgba(239,68,68,0.2)', background: 'rgba(239,68,68,0.06)', color: '#EF4444', fontSize: 12, fontWeight: 600, cursor: 'pointer' }, children: [_jsx(LogOut, { size: 13 }), _jsx("span", { children: "Sign Out" })] })] }))] }), _jsxs("div", { style: { flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }, children: [_jsxs("header", { style: { height: 56, background: 'rgba(15,15,26,0.9)', borderBottom: '1px solid rgba(255,255,255,0.06)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', position: 'sticky', top: 0, zIndex: 30 }, children: [_jsx("div", { style: { display: 'flex', alignItems: 'center', gap: 8 }, children: navItems.map(i => location.pathname.startsWith(i.path) ? (_jsxs("span", { style: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: '#E2E8F0' }, children: [_jsx(i.icon, { size: 15, style: { color: i.color } }), i.label] }, i.path)) : null) }), _jsx("div", { style: { fontSize: 12, color: '#475569' }, children: "All-in-1 AI Platform" })] }), _jsx("main", { style: { flex: 1, overflowY: 'auto' }, children: children })] })] }));
};
//# sourceMappingURL=ShellLayout.js.map