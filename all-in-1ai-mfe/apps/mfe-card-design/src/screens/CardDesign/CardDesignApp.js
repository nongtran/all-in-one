import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect, useRef } from 'react';
import { CreditCard, Download, RotateCw, Palette, Type, Layout, QrCode, Phone, Mail, Globe, MapPin, Sparkles, RotateCcw, } from 'lucide-react';
import { apiClient } from '@ai/shared-api';
import { TransformableElement } from '@ai/shared-editor-core';
const DEFAULT_ELEMENTS = {
    brand: { id: 'brand', type: 'brand', x: 28, y: 24, width: 340, height: 40 },
    person: { id: 'person', type: 'person', x: 28, y: 105, width: 420, height: 70 },
    contact: { id: 'contact', type: 'contact', x: 28, y: 215, width: 500, height: 80 },
    qrcode: { id: 'qrcode', type: 'qrcode', x: 210, y: 60, width: 140, height: 180 },
};
const THEMES = [
    { name: 'Royal Indigo', gradient: 'linear-gradient(135deg, #1E1B4B 0%, #312E81 50%, #4338CA 100%)', accent: '#818CF8', text: '#F8FAFC' },
    { name: 'Emerald Luxe', gradient: 'linear-gradient(135deg, #022C22 0%, #064E3B 50%, #047857 100%)', accent: '#34D399', text: '#F0FDF4' },
    { name: 'Cyberpunk Neon', gradient: 'linear-gradient(135deg, #4A044E 0%, #701A75 50%, #86198F 100%)', accent: '#F472B6', text: '#FDF2F8' },
    { name: 'Solar Sunset', gradient: 'linear-gradient(135deg, #7C2D12 0%, #9A3412 50%, #C2410C 100%)', accent: '#FB923C', text: '#FFF7ED' },
    { name: 'Obsidian Modern', gradient: 'linear-gradient(135deg, #09090B 0%, #18181B 50%, #27272A 100%)', accent: '#38BDF8', text: '#FAFAFA' },
    { name: 'Clean Platinum', gradient: 'linear-gradient(135deg, #1E293B 0%, #334155 50%, #475569 100%)', accent: '#CBD5E1', text: '#FFFFFF' },
];
export const CardDesignApp = () => {
    const [card, setCard] = useState({
        fullName: 'Alex Morgan',
        jobTitle: 'Chief AI Architect & Designer',
        companyName: 'NEXUS AI LABS',
        tagline: 'Building the next generation of autonomous creative intelligence',
        email: 'alex.morgan@nexus-ai.studio',
        phone: '+1 (555) 019-2834',
        website: 'https://nexus-ai.studio',
        location: 'San Francisco, CA',
        themeGradient: THEMES[0].gradient,
        accentColor: THEMES[0].accent,
        textColor: THEMES[0].text,
        borderRadius: 16,
        elements: { ...DEFAULT_ELEMENTS },
    });
    const [activeSide, setActiveSide] = useState('front');
    const [selectedElementId, setSelectedElementId] = useState(null);
    const [editingField, setEditingField] = useState(null);
    const [templates, setTemplates] = useState([]);
    const [activeTab, setActiveTab] = useState('content');
    const cardRef = useRef(null);
    useEffect(() => {
        fetchCardTemplates();
    }, []);
    const fetchCardTemplates = async () => {
        try {
            const res = await apiClient.get('/templates?type=card');
            if (res.data?.data) {
                setTemplates(res.data.data);
            }
        }
        catch (err) {
            console.error('Failed to load card templates', err);
        }
    };
    const handleApplyTheme = (theme) => {
        setCard((prev) => ({
            ...prev,
            themeGradient: theme.gradient,
            accentColor: theme.accent,
            textColor: theme.text,
        }));
    };
    const handleElementChange = (id, updates) => {
        setCard((prev) => ({
            ...prev,
            elements: {
                ...prev.elements,
                [id]: {
                    ...prev.elements[id],
                    ...updates,
                },
            },
        }));
    };
    const handleResetLayout = () => {
        setCard((prev) => ({
            ...prev,
            elements: { ...DEFAULT_ELEMENTS },
        }));
    };
    const handleExportPNG = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 1120;
        canvas.height = 640;
        const ctx = canvas.getContext('2d');
        if (!ctx)
            return;
        ctx.fillStyle = '#1E1B4B';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = card.accentColor;
        ctx.font = 'bold 44px Inter, sans-serif';
        ctx.fillText(card.fullName, 80, 160);
        ctx.fillStyle = card.textColor;
        ctx.font = '500 24px Inter, sans-serif';
        ctx.fillText(card.jobTitle, 80, 210);
        ctx.fillStyle = card.accentColor;
        ctx.font = 'bold 22px Inter, sans-serif';
        ctx.fillText(card.companyName, 80, 300);
        ctx.fillStyle = '#CBD5E1';
        ctx.font = '20px Inter, sans-serif';
        ctx.fillText(`✉ ${card.email}`, 80, 380);
        ctx.fillText(`☎ ${card.phone}`, 80, 420);
        ctx.fillText(`🌐 ${card.website}`, 80, 460);
        const link = document.createElement('a');
        link.download = `${card.fullName.toLowerCase().replace(/\s+/g, '-')}-card.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    };
    return (_jsxs("div", { style: {
            display: 'flex',
            flexDirection: 'column',
            height: '100vh',
            background: '#090914',
            fontFamily: '"Inter", system-ui, sans-serif',
            color: '#F1F5F9',
        }, children: [_jsxs("header", { style: {
                    height: 52,
                    background: '#121226',
                    borderBottom: '1px solid rgba(255,255,255,0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0 20px',
                    justifyContent: 'space-between',
                }, children: [_jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 10 }, children: [_jsx("div", { style: {
                                    width: 30,
                                    height: 30,
                                    borderRadius: 8,
                                    background: 'linear-gradient(135deg, #F59E0B, #D97706)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }, children: _jsx(CreditCard, { size: 16, color: "#fff" }) }), _jsxs("div", { children: [_jsx("div", { style: { fontSize: 14, fontWeight: 700 }, children: "AI Card & Stationery Studio" }), _jsx("div", { style: { fontSize: 10, color: '#FBBF24' }, children: "Click to Select \u00B7 Double-Click to Edit Text Directly" })] })] }), _jsxs("div", { style: { display: 'flex', gap: 10 }, children: [_jsxs("button", { onClick: handleResetLayout, title: "Reset layout positions", style: {
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 6,
                                    padding: '6px 12px',
                                    background: 'rgba(255,255,255,0.06)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: 8,
                                    color: '#94A3B8',
                                    fontSize: 12,
                                    cursor: 'pointer',
                                }, children: [_jsx(RotateCcw, { size: 13 }), " Reset Positions"] }), _jsxs("button", { onClick: () => {
                                    setActiveSide((s) => (s === 'front' ? 'back' : 'front'));
                                    setSelectedElementId(null);
                                }, style: {
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 6,
                                    padding: '6px 14px',
                                    background: 'rgba(255,255,255,0.06)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: 8,
                                    color: '#E2E8F0',
                                    fontSize: 12,
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                }, children: [_jsx(RotateCw, { size: 13 }), " View ", activeSide === 'front' ? 'Back' : 'Front'] }), _jsxs("button", { onClick: handleExportPNG, style: {
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 6,
                                    padding: '7px 16px',
                                    background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
                                    border: 'none',
                                    borderRadius: 8,
                                    color: '#fff',
                                    fontSize: 13,
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    boxShadow: '0 4px 16px rgba(245,158,11,0.3)',
                                }, children: [_jsx(Download, { size: 14 }), " Export Card (PNG)"] })] })] }), _jsxs("div", { style: { display: 'flex', flex: 1, overflow: 'hidden' }, children: [_jsxs("aside", { style: {
                            width: 320,
                            background: '#121226',
                            borderRight: '1px solid rgba(255,255,255,0.08)',
                            display: 'flex',
                            flexDirection: 'column',
                        }, children: [_jsx("div", { style: { display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.06)', padding: 6, gap: 4 }, children: [
                                    { id: 'content', label: 'Card Content', icon: Type },
                                    { id: 'style', label: 'Theme & Style', icon: Palette },
                                    { id: 'templates', label: 'Templates', icon: Layout },
                                ].map(({ id, label, icon: Icon }) => (_jsxs("button", { onClick: () => setActiveTab(id), style: {
                                        flex: 1,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: 6,
                                        padding: '8px',
                                        background: activeTab === id ? 'rgba(245,158,11,0.15)' : 'transparent',
                                        border: 'none',
                                        borderRadius: 6,
                                        color: activeTab === id ? '#FBBF24' : '#64748B',
                                        fontSize: 11,
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                    }, children: [_jsx(Icon, { size: 14 }), label] }, id))) }), _jsxs("div", { style: { flex: 1, padding: 16, overflowY: 'auto' }, children: [_jsx("div", { style: { fontSize: 10, color: '#64748B', marginBottom: 12 }, children: "\uD83D\uDCA1 Click to select and drag. Double-click any text directly on the card to edit." }), activeTab === 'content' && (_jsxs("div", { children: [_jsxs("div", { style: { marginBottom: 12 }, children: [_jsx("label", { style: { fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }, children: "Full Name" }), _jsx("input", { type: "text", value: card.fullName, onChange: (e) => setCard({ ...card, fullName: e.target.value }), style: { width: '100%', padding: '7px 10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, color: '#F1F5F9', fontSize: 12, outline: 'none', boxSizing: 'border-box' } })] }), _jsxs("div", { style: { marginBottom: 12 }, children: [_jsx("label", { style: { fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }, children: "Job Title / Role" }), _jsx("input", { type: "text", value: card.jobTitle, onChange: (e) => setCard({ ...card, jobTitle: e.target.value }), style: { width: '100%', padding: '7px 10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, color: '#F1F5F9', fontSize: 12, outline: 'none', boxSizing: 'border-box' } })] }), _jsxs("div", { style: { marginBottom: 12 }, children: [_jsx("label", { style: { fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }, children: "Company / Organization" }), _jsx("input", { type: "text", value: card.companyName, onChange: (e) => setCard({ ...card, companyName: e.target.value }), style: { width: '100%', padding: '7px 10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, color: '#F1F5F9', fontSize: 12, outline: 'none', boxSizing: 'border-box' } })] }), _jsxs("div", { style: { marginBottom: 12 }, children: [_jsx("label", { style: { fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }, children: "Email Address" }), _jsx("input", { type: "email", value: card.email, onChange: (e) => setCard({ ...card, email: e.target.value }), style: { width: '100%', padding: '7px 10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, color: '#F1F5F9', fontSize: 12, outline: 'none', boxSizing: 'border-box' } })] }), _jsxs("div", { style: { marginBottom: 12 }, children: [_jsx("label", { style: { fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }, children: "Phone Number" }), _jsx("input", { type: "text", value: card.phone, onChange: (e) => setCard({ ...card, phone: e.target.value }), style: { width: '100%', padding: '7px 10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, color: '#F1F5F9', fontSize: 12, outline: 'none', boxSizing: 'border-box' } })] }), _jsxs("div", { style: { marginBottom: 12 }, children: [_jsx("label", { style: { fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }, children: "Website URL" }), _jsx("input", { type: "text", value: card.website, onChange: (e) => setCard({ ...card, website: e.target.value }), style: { width: '100%', padding: '7px 10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, color: '#F1F5F9', fontSize: 12, outline: 'none', boxSizing: 'border-box' } })] })] })), activeTab === 'style' && (_jsxs("div", { children: [_jsx("div", { style: { fontSize: 12, fontWeight: 700, color: '#94A3B8', marginBottom: 10 }, children: "Palette Themes" }), _jsx("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginBottom: 20 }, children: THEMES.map((theme) => (_jsx("div", { onClick: () => handleApplyTheme(theme), style: {
                                                        padding: 10,
                                                        background: theme.gradient,
                                                        borderRadius: 8,
                                                        cursor: 'pointer',
                                                        border: card.themeGradient === theme.gradient ? '2px solid #FBBF24' : '1px solid rgba(255,255,255,0.1)',
                                                    }, children: _jsx("div", { style: { fontSize: 11, fontWeight: 700, color: theme.accent }, children: theme.name }) }, theme.name))) }), _jsxs("div", { style: { marginBottom: 16 }, children: [_jsxs("label", { style: { fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }, children: ["Corner Radius (", card.borderRadius, "px)"] }), _jsx("input", { type: "range", min: 0, max: 28, value: card.borderRadius, onChange: (e) => setCard({ ...card, borderRadius: Number(e.target.value) }), style: { width: '100%' } })] })] })), activeTab === 'templates' && (_jsxs("div", { children: [_jsx("div", { style: { fontSize: 12, fontWeight: 700, color: '#94A3B8', marginBottom: 10 }, children: "Preset Layouts" }), templates.map((tpl, i) => (_jsxs("div", { onClick: () => {
                                                    setCard((prev) => ({
                                                        ...prev,
                                                        companyName: tpl.name,
                                                    }));
                                                }, style: {
                                                    padding: 10,
                                                    background: 'rgba(255,255,255,0.03)',
                                                    border: '1px solid rgba(255,255,255,0.08)',
                                                    borderRadius: 8,
                                                    marginBottom: 8,
                                                    cursor: 'pointer',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 10,
                                                }, children: [_jsx(CreditCard, { size: 18, color: "#FBBF24" }), _jsxs("div", { children: [_jsx("div", { style: { fontSize: 12, fontWeight: 600, color: '#E2E8F0' }, children: tpl.name }), _jsx("div", { style: { fontSize: 10, color: '#64748B' }, children: "Click to apply layout" })] })] }, tpl.id || i)))] }))] })] }), _jsx("main", { onClick: (e) => {
                            if (e.target === e.currentTarget || e.target === cardRef.current) {
                                setSelectedElementId(null);
                                setEditingField(null);
                            }
                        }, style: {
                            flex: 1,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: '#070710',
                            padding: 32,
                        }, children: _jsxs("div", { ref: cardRef, onClick: (e) => {
                                if (e.target === e.currentTarget) {
                                    setSelectedElementId(null);
                                    setEditingField(null);
                                }
                            }, style: {
                                width: 560,
                                height: 320,
                                background: card.themeGradient,
                                borderRadius: card.borderRadius,
                                boxShadow: '0 25px 60px rgba(0,0,0,0.8), 0 0 35px rgba(245,158,11,0.15)',
                                border: '1px solid rgba(255,255,255,0.15)',
                                position: 'relative',
                                overflow: 'hidden',
                                boxSizing: 'border-box',
                            }, children: [_jsx("div", { style: {
                                        position: 'absolute',
                                        top: -50,
                                        right: -50,
                                        width: 220,
                                        height: 220,
                                        borderRadius: '50%',
                                        background: 'rgba(255,255,255,0.03)',
                                        pointerEvents: 'none',
                                    } }), activeSide === 'front' ? (_jsxs(_Fragment, { children: [_jsx(TransformableElement, { id: "brand", isSelected: selectedElementId === 'brand', isEditing: editingField === 'brand', x: card.elements.brand?.x ?? 28, y: card.elements.brand?.y ?? 24, accentColor: "#FBBF24", onSelect: (id) => setSelectedElementId(id), onDoubleClick: () => setEditingField('brand'), onChange: handleElementChange, children: _jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 10 }, children: [_jsx("div", { style: {
                                                            width: 32,
                                                            height: 32,
                                                            borderRadius: 8,
                                                            background: 'rgba(255,255,255,0.08)',
                                                            border: '1px solid rgba(255,255,255,0.15)',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                        }, children: _jsx(Sparkles, { size: 16, color: card.accentColor }) }), _jsxs("div", { children: [editingField === 'brand' ? (_jsx("input", { autoFocus: true, type: "text", value: card.companyName, onChange: (e) => setCard({ ...card, companyName: e.target.value }), onBlur: () => setEditingField(null), onKeyDown: (e) => e.key === 'Enter' && setEditingField(null), style: {
                                                                    fontSize: 13,
                                                                    fontWeight: 800,
                                                                    letterSpacing: '0.15em',
                                                                    color: card.accentColor,
                                                                    textTransform: 'uppercase',
                                                                    background: 'rgba(0,0,0,0.4)',
                                                                    border: '1px dashed #FBBF24',
                                                                    borderRadius: 4,
                                                                    padding: '2px 4px',
                                                                    outline: 'none',
                                                                } })) : (_jsx("div", { style: { fontSize: 13, fontWeight: 800, letterSpacing: '0.15em', color: card.accentColor, textTransform: 'uppercase' }, children: card.companyName })), _jsx("div", { style: { fontSize: 10, color: 'rgba(255,255,255,0.5)' }, children: card.tagline })] })] }) }), _jsx(TransformableElement, { id: "person", isSelected: selectedElementId === 'person', isEditing: editingField === 'person', x: card.elements.person?.x ?? 28, y: card.elements.person?.y ?? 105, accentColor: "#FBBF24", onSelect: (id) => setSelectedElementId(id), onDoubleClick: () => setEditingField('person'), onChange: handleElementChange, children: _jsx("div", { children: editingField === 'person' ? (_jsxs("div", { style: { display: 'flex', flexDirection: 'column', gap: 4 }, children: [_jsx("input", { autoFocus: true, type: "text", value: card.fullName, onChange: (e) => setCard({ ...card, fullName: e.target.value }), onKeyDown: (e) => e.key === 'Enter' && setEditingField(null), style: {
                                                                fontSize: 24,
                                                                fontWeight: 800,
                                                                color: card.textColor,
                                                                background: 'rgba(0,0,0,0.4)',
                                                                border: '1px dashed #FBBF24',
                                                                borderRadius: 4,
                                                                padding: '2px 6px',
                                                                outline: 'none',
                                                            } }), _jsx("input", { type: "text", value: card.jobTitle, onChange: (e) => setCard({ ...card, jobTitle: e.target.value }), onBlur: () => setEditingField(null), onKeyDown: (e) => e.key === 'Enter' && setEditingField(null), style: {
                                                                fontSize: 13,
                                                                fontWeight: 600,
                                                                color: card.accentColor,
                                                                background: 'rgba(0,0,0,0.4)',
                                                                border: '1px dashed #FBBF24',
                                                                borderRadius: 4,
                                                                padding: '2px 6px',
                                                                outline: 'none',
                                                            } })] })) : (_jsxs(_Fragment, { children: [_jsx("div", { style: { fontSize: 26, fontWeight: 800, color: card.textColor, letterSpacing: '-0.02em', marginBottom: 2 }, children: card.fullName }), _jsx("div", { style: { fontSize: 13, fontWeight: 600, color: card.accentColor }, children: card.jobTitle })] })) }) }), _jsx(TransformableElement, { id: "contact", isSelected: selectedElementId === 'contact', x: card.elements.contact?.x ?? 28, y: card.elements.contact?.y ?? 215, accentColor: "#FBBF24", onSelect: (id) => setSelectedElementId(id), onChange: handleElementChange, children: _jsxs("div", { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 16px', fontSize: 11, color: 'rgba(255,255,255,0.75)' }, children: [_jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 6 }, children: [_jsx(Mail, { size: 12, color: card.accentColor }), _jsx("span", { children: card.email })] }), _jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 6 }, children: [_jsx(Phone, { size: 12, color: card.accentColor }), _jsx("span", { children: card.phone })] }), _jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 6 }, children: [_jsx(Globe, { size: 12, color: card.accentColor }), _jsx("span", { children: card.website })] }), _jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 6 }, children: [_jsx(MapPin, { size: 12, color: card.accentColor }), _jsx("span", { children: card.location })] })] }) })] })) : (
                                /* BACK SIDE */
                                _jsx(TransformableElement, { id: "qrcode", isSelected: selectedElementId === 'qrcode', x: card.elements.qrcode?.x ?? 210, y: card.elements.qrcode?.y ?? 60, accentColor: "#FBBF24", onSelect: (id) => setSelectedElementId(id), onChange: handleElementChange, children: _jsxs("div", { style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }, children: [_jsx("div", { style: { fontSize: 18, fontWeight: 800, color: card.textColor, letterSpacing: '0.1em' }, children: card.companyName }), _jsx("div", { style: { padding: 12, background: '#FFFFFF', borderRadius: 8, boxShadow: '0 8px 20px rgba(0,0,0,0.4)' }, children: _jsx(QrCode, { size: 70, color: "#0F172A" }) }), _jsx("div", { style: { fontSize: 10, color: 'rgba(255,255,255,0.6)' }, children: "Scan to view contact details" })] }) }))] }) })] })] }));
};
export default CardDesignApp;
//# sourceMappingURL=CardDesignApp.js.map