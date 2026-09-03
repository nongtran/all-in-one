import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { Globe, Plus, Trash2, Play, Download, Copy, ArrowUp, ArrowDown, Smartphone, Tablet, Monitor, Layout, CheckCircle, Code, Sparkles, Eye, } from 'lucide-react';
import { apiClient } from '@ai/shared-api';
const INITIAL_BLOCKS = [
    {
        id: 'block-nav',
        type: 'navbar',
        title: 'AI STUDIO PRO',
        buttonText: 'Get Started',
        buttonUrl: '#get-started',
        bgColor: '#0F0F1E',
        textColor: '#F8FAFC',
        accentColor: '#7C3AED',
    },
    {
        id: 'block-hero',
        type: 'hero',
        title: 'Supercharge Your Creative Workflow with AI',
        subtitle: 'Generate stunning graphics, produce synthetic video with avatars, and publish responsive websites in seconds.',
        buttonText: 'Start Free Trial',
        buttonUrl: '#pricing',
        bgColor: '#13132B',
        textColor: '#FFFFFF',
        accentColor: '#EC4899',
        imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200',
    },
    {
        id: 'block-features',
        type: 'features',
        title: 'Powerful Creative Engines',
        subtitle: 'Everything you need in one unified AI platform.',
        bgColor: '#0A0A16',
        textColor: '#F1F5F9',
        accentColor: '#06B6D4',
        items: [
            { title: 'Generative AI Art', desc: 'Transform prompts into 8K photorealistic and anime artworks.' },
            { title: 'Smart Video Avatars', desc: 'Lifelike talking AI avatars with multi-lingual neural TTS voices.' },
            { title: 'Visual Site Builder', desc: 'Drag-and-drop landing page composer with instant HTML export.' },
        ],
    },
    {
        id: 'block-pricing',
        type: 'pricing',
        title: 'Simple, Transparent Pricing',
        subtitle: 'Choose the plan that matches your creative scale.',
        bgColor: '#101024',
        textColor: '#FFFFFF',
        accentColor: '#10B981',
        items: [
            { name: 'Starter', price: '$19/mo', desc: '100 AI Generations / mo', popular: false },
            { name: 'Professional', price: '$49/mo', desc: 'Unlimited Generations & HD Video', popular: true },
            { name: 'Enterprise', price: '$129/mo', desc: 'Dedicated GPU & Custom AI models', popular: false },
        ],
    },
    {
        id: 'block-footer',
        type: 'footer',
        title: '© 2026 All-in-1 AI Platform. All rights reserved.',
        bgColor: '#080812',
        textColor: '#64748B',
    },
];
export const WebBuilderApp = () => {
    const [blocks, setBlocks] = useState(INITIAL_BLOCKS);
    const [selectedBlockId, setSelectedBlockId] = useState('block-hero');
    const [viewportMode, setViewportMode] = useState('desktop');
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);
    const [templates, setTemplates] = useState([]);
    useEffect(() => {
        fetchWebTemplates();
    }, []);
    const fetchWebTemplates = async () => {
        try {
            const res = await apiClient.get('/templates?type=web');
            if (res.data?.data)
                setTemplates(res.data.data);
        }
        catch (err) {
            console.error('Failed to load web templates', err);
        }
    };
    const selectedBlock = blocks.find((b) => b.id === selectedBlockId);
    const updateSelectedBlock = (fields) => {
        if (!selectedBlockId)
            return;
        setBlocks((prev) => prev.map((b) => (b.id === selectedBlockId ? { ...b, ...fields } : b)));
    };
    const handleAddBlock = (type) => {
        const newBlock = {
            id: `block-${Date.now()}`,
            type,
            title: `New ${type.toUpperCase()} Section`,
            subtitle: 'Add compelling subtitle text here...',
            buttonText: 'Learn More',
            bgColor: '#121226',
            textColor: '#FFFFFF',
            accentColor: '#7C3AED',
        };
        setBlocks((prev) => [...prev, newBlock]);
        setSelectedBlockId(newBlock.id);
    };
    const handleMoveBlock = (index, direction) => {
        const next = [...blocks];
        const targetIdx = direction === 'up' ? index - 1 : index + 1;
        if (targetIdx < 0 || targetIdx >= blocks.length)
            return;
        const temp = next[index];
        next[index] = next[targetIdx];
        next[targetIdx] = temp;
        setBlocks(next);
    };
    const handleDeleteBlock = (id, e) => {
        e?.stopPropagation();
        setBlocks((prev) => prev.filter((b) => b.id !== id));
        if (selectedBlockId === id)
            setSelectedBlockId(null);
    };
    const handleDuplicateBlock = (index, e) => {
        e?.stopPropagation();
        const source = blocks[index];
        const duplicated = {
            ...source,
            id: `block-${Date.now()}`,
            title: `${source.title} (Copy)`,
        };
        const next = [...blocks];
        next.splice(index + 1, 0, duplicated);
        setBlocks(next);
    };
    // Export Full Standalone Clean HTML
    const handleExportHTML = () => {
        const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Created with All-in-1 AI Web Builder</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet" />
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Inter', sans-serif; background: #0B0B16; color: #F1F5F9; line-height: 1.6; }
    .container { max-width: 1140px; margin: 0 auto; padding: 0 20px; }
    .btn { display: inline-block; padding: 12px 28px; border-radius: 8px; font-weight: 700; text-decoration: none; transition: transform 0.2s; }
    .btn:hover { transform: translateY(-2px); }
  </style>
</head>
<body>
  ${blocks
            .map((block) => {
            if (block.type === 'navbar') {
                return `
        <header style="background: ${block.bgColor}; padding: 18px 0; border-bottom: 1px solid rgba(255,255,255,0.08);">
          <div class="container" style="display: flex; justify-content: space-between; align-items: center;">
            <div style="font-weight: 800; font-size: 20px; color: ${block.textColor};">${block.title}</div>
            <a href="${block.buttonUrl || '#'}" class="btn" style="background: ${block.accentColor}; color: #fff;">${block.buttonText || 'Contact'}</a>
          </div>
        </header>`;
            }
            if (block.type === 'hero') {
                return `
        <section style="background: ${block.bgColor}; padding: 90px 0; text-align: center;">
          <div class="container">
            <h1 style="font-size: 44px; font-weight: 800; margin-bottom: 20px; color: ${block.textColor};">${block.title}</h1>
            <p style="font-size: 18px; color: rgba(255,255,255,0.7); max-width: 700px; margin: 0 auto 32px;">${block.subtitle || ''}</p>
            <a href="${block.buttonUrl || '#'}" class="btn" style="background: ${block.accentColor}; color: #fff; font-size: 16px;">${block.buttonText || 'Get Started'}</a>
          </div>
        </section>`;
            }
            return `
        <section style="background: ${block.bgColor}; padding: 70px 0; text-align: center;">
          <div class="container">
            <h2 style="font-size: 32px; font-weight: 700; margin-bottom: 14px; color: ${block.textColor};">${block.title}</h2>
            <p style="color: rgba(255,255,255,0.6);">${block.subtitle || ''}</p>
          </div>
        </section>`;
        })
            .join('\n')}
</body>
</html>`;
        const blob = new Blob([htmlContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'website-landing-page.html';
        a.click();
        URL.revokeObjectURL(url);
    };
    const getViewportWidth = () => {
        if (viewportMode === 'mobile')
            return '375px';
        if (viewportMode === 'tablet')
            return '768px';
        return '100%';
    };
    return (_jsxs("div", { style: { display: 'flex', flexDirection: 'column', height: '100vh', background: '#090914', fontFamily: '"Inter", system-ui, sans-serif', color: '#F1F5F9' }, children: [_jsxs("header", { style: {
                    height: 52,
                    background: '#121226',
                    borderBottom: '1px solid rgba(255,255,255,0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0 20px',
                    justifyContent: 'space-between',
                }, children: [_jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 10 }, children: [_jsx("div", { style: { width: 30, height: 30, borderRadius: 8, background: 'linear-gradient(135deg, #EF4444, #DC2626)', display: 'flex', alignItems: 'center', justifyContent: 'center' }, children: _jsx(Globe, { size: 16, color: "#fff" }) }), _jsx("div", { style: { fontSize: 14, fontWeight: 700 }, children: "AI Visual Web Builder" })] }), _jsx("div", { style: { display: 'flex', background: 'rgba(255,255,255,0.04)', borderRadius: 8, padding: 3, border: '1px solid rgba(255,255,255,0.08)' }, children: [
                            { mode: 'desktop', icon: Monitor, label: 'Desktop' },
                            { mode: 'tablet', icon: Tablet, label: 'Tablet' },
                            { mode: 'mobile', icon: Smartphone, label: 'Mobile' },
                        ].map(({ mode, icon: Icon }) => (_jsx("button", { onClick: () => setViewportMode(mode), style: {
                                display: 'flex',
                                alignItems: 'center',
                                gap: 6,
                                padding: '5px 12px',
                                background: viewportMode === mode ? 'rgba(239,68,68,0.2)' : 'transparent',
                                border: 'none',
                                borderRadius: 6,
                                color: viewportMode === mode ? '#F87171' : '#94A3B8',
                                fontSize: 12,
                                cursor: 'pointer',
                            }, children: _jsx(Icon, { size: 14 }) }, mode))) }), _jsxs("div", { style: { display: 'flex', gap: 10 }, children: [_jsxs("button", { onClick: () => setIsPreviewOpen(true), style: {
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
                                }, children: [_jsx(Eye, { size: 13 }), " Live Preview"] }), _jsxs("button", { onClick: handleExportHTML, style: {
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 6,
                                    padding: '7px 16px',
                                    background: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
                                    border: 'none',
                                    borderRadius: 8,
                                    color: '#fff',
                                    fontSize: 13,
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    boxShadow: '0 4px 16px rgba(239,68,68,0.3)',
                                }, children: [_jsx(Download, { size: 14 }), " Export HTML Site"] })] })] }), _jsxs("div", { style: { display: 'flex', flex: 1, overflow: 'hidden' }, children: [_jsxs("aside", { style: { width: 240, background: '#121226', borderRight: '1px solid rgba(255,255,255,0.08)', padding: 14, overflowY: 'auto' }, children: [_jsx("div", { style: { fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12 }, children: "Add Page Blocks" }), [
                                { type: 'navbar', label: 'Navigation Bar', icon: Layout, color: '#818CF8' },
                                { type: 'hero', label: 'Hero Banner', icon: Sparkles, color: '#EC4899' },
                                { type: 'features', label: 'Feature Grid', icon: Layout, color: '#06B6D4' },
                                { type: 'pricing', label: 'Pricing Table', icon: CheckCircle, color: '#10B981' },
                                { type: 'cta', label: 'Call To Action', icon: Play, color: '#F59E0B' },
                                { type: 'footer', label: 'Page Footer', icon: Code, color: '#94A3B8' },
                            ].map(({ type, label, icon: Icon, color }) => (_jsxs("button", { onClick: () => handleAddBlock(type), style: {
                                    width: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 10,
                                    padding: '10px 12px',
                                    background: 'rgba(255,255,255,0.03)',
                                    border: '1px solid rgba(255,255,255,0.06)',
                                    borderRadius: 8,
                                    color: '#E2E8F0',
                                    fontSize: 12,
                                    marginBottom: 8,
                                    cursor: 'pointer',
                                    textAlign: 'left',
                                }, children: [_jsx("div", { style: { width: 26, height: 26, borderRadius: 6, background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }, children: _jsx(Icon, { size: 14, color: color }) }), _jsx("span", { style: { flex: 1 }, children: label }), _jsx(Plus, { size: 13, color: "#64748B" })] }, type)))] }), _jsx("main", { style: { flex: 1, background: '#070710', overflowY: 'auto', display: 'flex', justifyContent: 'center', padding: '24px 0' }, children: _jsx("div", { style: {
                                width: getViewportWidth(),
                                maxWidth: '100%',
                                background: '#0B0B18',
                                borderRadius: viewportMode === 'desktop' ? 0 : 12,
                                border: viewportMode === 'desktop' ? 'none' : '1px solid rgba(255,255,255,0.1)',
                                overflow: 'hidden',
                                boxShadow: viewportMode === 'desktop' ? 'none' : '0 20px 50px rgba(0,0,0,0.8)',
                                transition: 'width 0.3s ease',
                            }, children: blocks.map((block, index) => {
                                const isSelected = selectedBlockId === block.id;
                                return (_jsxs("div", { onClick: () => setSelectedBlockId(block.id), style: {
                                        position: 'relative',
                                        background: block.bgColor || '#121226',
                                        border: isSelected ? '2px solid #EF4444' : '1px solid transparent',
                                        cursor: 'pointer',
                                        transition: 'border 0.15s ease',
                                    }, children: [isSelected && (_jsxs("div", { style: {
                                                position: 'absolute',
                                                top: 8,
                                                right: 8,
                                                zIndex: 10,
                                                display: 'flex',
                                                gap: 4,
                                                background: 'rgba(0,0,0,0.8)',
                                                backdropFilter: 'blur(6px)',
                                                padding: 4,
                                                borderRadius: 6,
                                                border: '1px solid rgba(255,255,255,0.15)',
                                            }, children: [_jsx("button", { onClick: (e) => {
                                                        e.stopPropagation();
                                                        handleMoveBlock(index, 'up');
                                                    }, title: "Move Up", style: { background: 'none', border: 'none', color: '#CBD5E1', cursor: 'pointer', padding: 2 }, children: _jsx(ArrowUp, { size: 13 }) }), _jsx("button", { onClick: (e) => {
                                                        e.stopPropagation();
                                                        handleMoveBlock(index, 'down');
                                                    }, title: "Move Down", style: { background: 'none', border: 'none', color: '#CBD5E1', cursor: 'pointer', padding: 2 }, children: _jsx(ArrowDown, { size: 13 }) }), _jsx("button", { onClick: (e) => handleDuplicateBlock(index, e), title: "Duplicate", style: { background: 'none', border: 'none', color: '#CBD5E1', cursor: 'pointer', padding: 2 }, children: _jsx(Copy, { size: 13 }) }), _jsx("button", { onClick: (e) => handleDeleteBlock(block.id, e), title: "Delete", style: { background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', padding: 2 }, children: _jsx(Trash2, { size: 13 }) })] })), block.type === 'navbar' && (_jsxs("div", { style: { padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }, children: [_jsx("div", { style: { fontSize: 18, fontWeight: 800, color: block.textColor }, children: block.title }), _jsxs("div", { style: { display: 'flex', gap: 16, alignItems: 'center' }, children: [_jsx("span", { style: { fontSize: 13, color: '#94A3B8' }, children: "Features" }), _jsx("span", { style: { fontSize: 13, color: '#94A3B8' }, children: "Pricing" }), _jsx("span", { style: { fontSize: 13, color: '#94A3B8' }, children: "Contact" }), _jsx("button", { style: {
                                                                padding: '8px 16px',
                                                                background: block.accentColor,
                                                                border: 'none',
                                                                borderRadius: 6,
                                                                color: '#fff',
                                                                fontSize: 12,
                                                                fontWeight: 700,
                                                            }, children: block.buttonText || 'Sign In' })] })] })), block.type === 'hero' && (_jsxs("div", { style: { padding: '70px 32px', textAlign: 'center' }, children: [_jsx("h1", { style: { fontSize: 36, fontWeight: 800, color: block.textColor, marginBottom: 16, maxWidth: 700, margin: '0 auto 16px' }, children: block.title }), _jsx("p", { style: { fontSize: 15, color: '#94A3B8', maxWidth: 560, margin: '0 auto 28px', lineHeight: 1.6 }, children: block.subtitle }), _jsx("button", { style: {
                                                        padding: '12px 28px',
                                                        background: block.accentColor,
                                                        border: 'none',
                                                        borderRadius: 8,
                                                        color: '#fff',
                                                        fontSize: 14,
                                                        fontWeight: 700,
                                                        boxShadow: `0 8px 24px ${block.accentColor}40`,
                                                    }, children: block.buttonText || 'Get Started' })] })), block.type === 'features' && (_jsxs("div", { style: { padding: '50px 32px', textAlign: 'center' }, children: [_jsx("h2", { style: { fontSize: 26, fontWeight: 800, color: block.textColor, marginBottom: 8 }, children: block.title }), _jsx("p", { style: { fontSize: 14, color: '#94A3B8', marginBottom: 32 }, children: block.subtitle }), _jsx("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }, children: (block.items || []).map((item, i) => (_jsxs("div", { style: {
                                                            padding: 20,
                                                            background: 'rgba(255,255,255,0.03)',
                                                            border: '1px solid rgba(255,255,255,0.06)',
                                                            borderRadius: 10,
                                                            textAlign: 'left',
                                                        }, children: [_jsx("div", { style: { width: 32, height: 32, borderRadius: 6, background: `${block.accentColor}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }, children: _jsx(Sparkles, { size: 16, color: block.accentColor }) }), _jsx("div", { style: { fontSize: 15, fontWeight: 700, color: '#F1F5F9', marginBottom: 6 }, children: item.title }), _jsx("div", { style: { fontSize: 12, color: '#94A3B8', lineHeight: 1.5 }, children: item.desc })] }, i))) })] })), block.type === 'pricing' && (_jsxs("div", { style: { padding: '50px 32px', textAlign: 'center' }, children: [_jsx("h2", { style: { fontSize: 26, fontWeight: 800, color: block.textColor, marginBottom: 8 }, children: block.title }), _jsx("p", { style: { fontSize: 14, color: '#94A3B8', marginBottom: 32 }, children: block.subtitle }), _jsx("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }, children: (block.items || []).map((item, i) => (_jsxs("div", { style: {
                                                            padding: 24,
                                                            background: item.popular ? 'rgba(124,58,237,0.15)' : 'rgba(255,255,255,0.03)',
                                                            border: `1.5px solid ${item.popular ? '#7C3AED' : 'rgba(255,255,255,0.06)'}`,
                                                            borderRadius: 12,
                                                            textAlign: 'left',
                                                        }, children: [_jsx("div", { style: { fontSize: 14, fontWeight: 700, color: '#E2E8F0', marginBottom: 4 }, children: item.name }), _jsx("div", { style: { fontSize: 24, fontWeight: 800, color: block.accentColor, marginBottom: 8 }, children: item.price }), _jsx("div", { style: { fontSize: 12, color: '#94A3B8', marginBottom: 16 }, children: item.desc }), _jsx("button", { style: { width: '100%', padding: '8px', background: item.popular ? '#7C3AED' : 'rgba(255,255,255,0.08)', border: 'none', borderRadius: 6, color: '#fff', fontSize: 12, fontWeight: 700 }, children: "Choose Plan" })] }, i))) })] })), block.type === 'footer' && (_jsx("div", { style: { padding: '24px 32px', textAlign: 'center', fontSize: 12, color: block.textColor }, children: block.title }))] }, block.id));
                            }) }) }), _jsxs("aside", { style: { width: 280, background: '#121226', borderLeft: '1px solid rgba(255,255,255,0.08)', padding: 16, overflowY: 'auto' }, children: [_jsx("div", { style: { fontSize: 12, fontWeight: 700, color: '#94A3B8', marginBottom: 14, textTransform: 'uppercase' }, children: "Block Properties" }), selectedBlock ? (_jsxs("div", { children: [_jsxs("div", { style: { marginBottom: 14 }, children: [_jsx("label", { style: { fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }, children: "Section Heading" }), _jsx("input", { type: "text", value: selectedBlock.title, onChange: (e) => updateSelectedBlock({ title: e.target.value }), style: { width: '100%', padding: '7px 10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, color: '#F1F5F9', fontSize: 12, outline: 'none', boxSizing: 'border-box' } })] }), selectedBlock.subtitle !== undefined && (_jsxs("div", { style: { marginBottom: 14 }, children: [_jsx("label", { style: { fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }, children: "Subtitle" }), _jsx("textarea", { rows: 3, value: selectedBlock.subtitle, onChange: (e) => updateSelectedBlock({ subtitle: e.target.value }), style: { width: '100%', padding: '7px 10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, color: '#F1F5F9', fontSize: 12, outline: 'none', boxSizing: 'border-box' } })] })), selectedBlock.buttonText !== undefined && (_jsxs("div", { style: { marginBottom: 14 }, children: [_jsx("label", { style: { fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }, children: "Button CTA Text" }), _jsx("input", { type: "text", value: selectedBlock.buttonText, onChange: (e) => updateSelectedBlock({ buttonText: e.target.value }), style: { width: '100%', padding: '7px 10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, color: '#F1F5F9', fontSize: 12, outline: 'none', boxSizing: 'border-box' } })] })), _jsxs("div", { style: { marginBottom: 14 }, children: [_jsx("label", { style: { fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }, children: "Background Color" }), _jsx("div", { style: { display: 'flex', gap: 6 }, children: ['#0F0F1E', '#13132B', '#0A0A16', '#101024', '#1A1A38', '#000000'].map((col) => (_jsx("div", { onClick: () => updateSelectedBlock({ bgColor: col }), style: {
                                                        width: 24,
                                                        height: 24,
                                                        borderRadius: 4,
                                                        background: col,
                                                        cursor: 'pointer',
                                                        border: selectedBlock.bgColor === col ? '2px solid #EF4444' : '1px solid rgba(255,255,255,0.15)',
                                                    } }, col))) })] }), _jsxs("div", { style: { marginBottom: 14 }, children: [_jsx("label", { style: { fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }, children: "Accent Color" }), _jsx("div", { style: { display: 'flex', gap: 6 }, children: ['#7C3AED', '#EC4899', '#06B6D4', '#10B981', '#F59E0B', '#EF4444'].map((col) => (_jsx("div", { onClick: () => updateSelectedBlock({ accentColor: col }), style: {
                                                        width: 24,
                                                        height: 24,
                                                        borderRadius: 4,
                                                        background: col,
                                                        cursor: 'pointer',
                                                        border: selectedBlock.accentColor === col ? '2px solid #fff' : 'none',
                                                    } }, col))) })] })] })) : (_jsx("div", { style: { color: '#64748B', fontSize: 12, textAlign: 'center', marginTop: 20 }, children: "Click any section block on the stage to customize its properties." }))] })] }), isPreviewOpen && (_jsxs("div", { style: {
                    position: 'fixed',
                    inset: 0,
                    zIndex: 100,
                    background: 'rgba(0,0,0,0.95)',
                    display: 'flex',
                    flexDirection: 'column',
                }, children: [_jsxs("div", { style: { height: 48, background: '#121226', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px' }, children: [_jsx("span", { style: { fontSize: 13, fontWeight: 700 }, children: "Interactive Full-Page Preview" }), _jsx("button", { onClick: () => setIsPreviewOpen(false), style: { padding: '6px 14px', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: 6, color: '#fff', fontSize: 12, cursor: 'pointer' }, children: "Close Preview" })] }), _jsx("div", { style: { flex: 1, overflowY: 'auto' }, children: blocks.map((block) => (_jsx("div", { style: { background: block.bgColor, padding: block.type === 'hero' ? '80px 24px' : '48px 24px', textAlign: 'center' }, children: _jsxs("div", { style: { maxWidth: 1000, margin: '0 auto' }, children: [_jsx("h2", { style: { fontSize: block.type === 'hero' ? 40 : 28, fontWeight: 800, color: block.textColor, marginBottom: 12 }, children: block.title }), block.subtitle && _jsx("p", { style: { color: '#94A3B8', fontSize: 15, maxWidth: 600, margin: '0 auto 24px' }, children: block.subtitle }), block.buttonText && (_jsx("button", { style: { padding: '10px 24px', background: block.accentColor, border: 'none', borderRadius: 8, color: '#fff', fontWeight: 700 }, children: block.buttonText }))] }) }, block.id))) })] }))] }));
};
export default WebBuilderApp;
//# sourceMappingURL=WebBuilderApp.js.map