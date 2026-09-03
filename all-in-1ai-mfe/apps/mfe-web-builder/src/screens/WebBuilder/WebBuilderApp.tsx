import React, { useState, useEffect } from 'react';
import {
  Globe,
  Plus,
  Trash2,
  Move,
  Play,
  Download,
  Copy,
  ArrowUp,
  ArrowDown,
  Smartphone,
  Tablet,
  Monitor,
  Layout,
  Type,
  Image as ImageIcon,
  CheckCircle,
  Code,
  Sparkles,
  ExternalLink,
  Sliders,
  Eye,
  Check,
} from 'lucide-react';
import { apiClient } from '@ai/shared-api';
import type { TemplateItem } from '@ai/shared-types';

interface WebBlock {
  id: string;
  type: 'navbar' | 'hero' | 'features' | 'testimonials' | 'pricing' | 'cta' | 'footer';
  title: string;
  subtitle?: string;
  buttonText?: string;
  buttonUrl?: string;
  bgColor?: string;
  textColor?: string;
  accentColor?: string;
  imageUrl?: string;
  items?: any[];
}

const INITIAL_BLOCKS: WebBlock[] = [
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

export const WebBuilderApp: React.FC = () => {
  const [blocks, setBlocks] = useState<WebBlock[]>(INITIAL_BLOCKS);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>('block-hero');
  const [viewportMode, setViewportMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [templates, setTemplates] = useState<TemplateItem[]>([]);

  useEffect(() => {
    fetchWebTemplates();
  }, []);

  const fetchWebTemplates = async () => {
    try {
      const res = await apiClient.get<{ success: boolean; data: TemplateItem[] }>('/templates?type=web');
      if (res.data?.data) setTemplates(res.data.data);
    } catch (err) {
      console.error('Failed to load web templates', err);
    }
  };

  const selectedBlock = blocks.find((b) => b.id === selectedBlockId);

  const updateSelectedBlock = (fields: Partial<WebBlock>) => {
    if (!selectedBlockId) return;
    setBlocks((prev) =>
      prev.map((b) => (b.id === selectedBlockId ? { ...b, ...fields } : b))
    );
  };

  const handleAddBlock = (type: WebBlock['type']) => {
    const newBlock: WebBlock = {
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

  const handleMoveBlock = (index: number, direction: 'up' | 'down') => {
    const next = [...blocks];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= blocks.length) return;
    const temp = next[index];
    next[index] = next[targetIdx];
    next[targetIdx] = temp;
    setBlocks(next);
  };

  const handleDeleteBlock = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setBlocks((prev) => prev.filter((b) => b.id !== id));
    if (selectedBlockId === id) setSelectedBlockId(null);
  };

  const handleDuplicateBlock = (index: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const source = blocks[index];
    const duplicated: WebBlock = {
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
    if (viewportMode === 'mobile') return '375px';
    if (viewportMode === 'tablet') return '768px';
    return '100%';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: '#090914', fontFamily: '"Inter", system-ui, sans-serif', color: '#F1F5F9' }}>
      {/* ── Top Header ── */}
      <header
        style={{
          height: 52,
          background: '#121226',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          display: 'flex',
          alignItems: 'center',
          padding: '0 20px',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: 'linear-gradient(135deg, #EF4444, #DC2626)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Globe size={16} color="#fff" />
          </div>
          <div style={{ fontSize: 14, fontWeight: 700 }}>AI Visual Web Builder</div>
        </div>

        {/* Viewport Switcher */}
        <div style={{ display: 'flex', background: 'rgba(255,255,255,0.04)', borderRadius: 8, padding: 3, border: '1px solid rgba(255,255,255,0.08)' }}>
          {[
            { mode: 'desktop', icon: Monitor, label: 'Desktop' },
            { mode: 'tablet', icon: Tablet, label: 'Tablet' },
            { mode: 'mobile', icon: Smartphone, label: 'Mobile' },
          ].map(({ mode, icon: Icon }) => (
            <button
              key={mode}
              onClick={() => setViewportMode(mode as any)}
              style={{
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
              }}
            >
              <Icon size={14} />
            </button>
          ))}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={() => setIsPreviewOpen(true)}
            style={{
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
            }}
          >
            <Eye size={13} /> Live Preview
          </button>

          <button
            onClick={handleExportHTML}
            style={{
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
            }}
          >
            <Download size={14} /> Export HTML Site
          </button>
        </div>
      </header>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* ── Left Block Library ── */}
        <aside style={{ width: 240, background: '#121226', borderRight: '1px solid rgba(255,255,255,0.08)', padding: 14, overflowY: 'auto' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12 }}>
            Add Page Blocks
          </div>

          {[
            { type: 'navbar', label: 'Navigation Bar', icon: Layout, color: '#818CF8' },
            { type: 'hero', label: 'Hero Banner', icon: Sparkles, color: '#EC4899' },
            { type: 'features', label: 'Feature Grid', icon: Layout, color: '#06B6D4' },
            { type: 'pricing', label: 'Pricing Table', icon: CheckCircle, color: '#10B981' },
            { type: 'cta', label: 'Call To Action', icon: Play, color: '#F59E0B' },
            { type: 'footer', label: 'Page Footer', icon: Code, color: '#94A3B8' },
          ].map(({ type, label, icon: Icon, color }) => (
            <button
              key={type}
              onClick={() => handleAddBlock(type as any)}
              style={{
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
              }}
            >
              <div style={{ width: 26, height: 26, borderRadius: 6, background: `${color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={14} color={color} />
              </div>
              <span style={{ flex: 1 }}>{label}</span>
              <Plus size={13} color="#64748B" />
            </button>
          ))}
        </aside>

        {/* ── Center Stage Web Page ── */}
        <main style={{ flex: 1, background: '#070710', overflowY: 'auto', display: 'flex', justifyContent: 'center', padding: '24px 0' }}>
          <div
            style={{
              width: getViewportWidth(),
              maxWidth: '100%',
              background: '#0B0B18',
              borderRadius: viewportMode === 'desktop' ? 0 : 12,
              border: viewportMode === 'desktop' ? 'none' : '1px solid rgba(255,255,255,0.1)',
              overflow: 'hidden',
              boxShadow: viewportMode === 'desktop' ? 'none' : '0 20px 50px rgba(0,0,0,0.8)',
              transition: 'width 0.3s ease',
            }}
          >
            {blocks.map((block, index) => {
              const isSelected = selectedBlockId === block.id;

              return (
                <div
                  key={block.id}
                  onClick={() => setSelectedBlockId(block.id)}
                  style={{
                    position: 'relative',
                    background: block.bgColor || '#121226',
                    border: isSelected ? '2px solid #EF4444' : '1px solid transparent',
                    cursor: 'pointer',
                    transition: 'border 0.15s ease',
                  }}
                >
                  {/* Floating Block Actions */}
                  {isSelected && (
                    <div
                      style={{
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
                      }}
                    >
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveBlock(index, 'up');
                        }}
                        title="Move Up"
                        style={{ background: 'none', border: 'none', color: '#CBD5E1', cursor: 'pointer', padding: 2 }}
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMoveBlock(index, 'down');
                        }}
                        title="Move Down"
                        style={{ background: 'none', border: 'none', color: '#CBD5E1', cursor: 'pointer', padding: 2 }}
                      >
                        <ArrowDown size={13} />
                      </button>
                      <button
                        onClick={(e) => handleDuplicateBlock(index, e)}
                        title="Duplicate"
                        style={{ background: 'none', border: 'none', color: '#CBD5E1', cursor: 'pointer', padding: 2 }}
                      >
                        <Copy size={13} />
                      </button>
                      <button
                        onClick={(e) => handleDeleteBlock(block.id, e)}
                        title="Delete"
                        style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', padding: 2 }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  )}

                  {/* NAVBAR BLOCK */}
                  {block.type === 'navbar' && (
                    <div style={{ padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ fontSize: 18, fontWeight: 800, color: block.textColor }}>{block.title}</div>
                      <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                        <span style={{ fontSize: 13, color: '#94A3B8' }}>Features</span>
                        <span style={{ fontSize: 13, color: '#94A3B8' }}>Pricing</span>
                        <span style={{ fontSize: 13, color: '#94A3B8' }}>Contact</span>
                        <button
                          style={{
                            padding: '8px 16px',
                            background: block.accentColor,
                            border: 'none',
                            borderRadius: 6,
                            color: '#fff',
                            fontSize: 12,
                            fontWeight: 700,
                          }}
                        >
                          {block.buttonText || 'Sign In'}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* HERO BLOCK */}
                  {block.type === 'hero' && (
                    <div style={{ padding: '70px 32px', textAlign: 'center' }}>
                      <h1 style={{ fontSize: 36, fontWeight: 800, color: block.textColor, marginBottom: 16, maxWidth: 700, margin: '0 auto 16px' }}>
                        {block.title}
                      </h1>
                      <p style={{ fontSize: 15, color: '#94A3B8', maxWidth: 560, margin: '0 auto 28px', lineHeight: 1.6 }}>
                        {block.subtitle}
                      </p>
                      <button
                        style={{
                          padding: '12px 28px',
                          background: block.accentColor,
                          border: 'none',
                          borderRadius: 8,
                          color: '#fff',
                          fontSize: 14,
                          fontWeight: 700,
                          boxShadow: `0 8px 24px ${block.accentColor}40`,
                        }}
                      >
                        {block.buttonText || 'Get Started'}
                      </button>
                    </div>
                  )}

                  {/* FEATURES BLOCK */}
                  {block.type === 'features' && (
                    <div style={{ padding: '50px 32px', textAlign: 'center' }}>
                      <h2 style={{ fontSize: 26, fontWeight: 800, color: block.textColor, marginBottom: 8 }}>{block.title}</h2>
                      <p style={{ fontSize: 14, color: '#94A3B8', marginBottom: 32 }}>{block.subtitle}</p>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
                        {(block.items || []).map((item, i) => (
                          <div
                            key={i}
                            style={{
                              padding: 20,
                              background: 'rgba(255,255,255,0.03)',
                              border: '1px solid rgba(255,255,255,0.06)',
                              borderRadius: 10,
                              textAlign: 'left',
                            }}
                          >
                            <div style={{ width: 32, height: 32, borderRadius: 6, background: `${block.accentColor}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                              <Sparkles size={16} color={block.accentColor} />
                            </div>
                            <div style={{ fontSize: 15, fontWeight: 700, color: '#F1F5F9', marginBottom: 6 }}>{item.title}</div>
                            <div style={{ fontSize: 12, color: '#94A3B8', lineHeight: 1.5 }}>{item.desc}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* PRICING BLOCK */}
                  {block.type === 'pricing' && (
                    <div style={{ padding: '50px 32px', textAlign: 'center' }}>
                      <h2 style={{ fontSize: 26, fontWeight: 800, color: block.textColor, marginBottom: 8 }}>{block.title}</h2>
                      <p style={{ fontSize: 14, color: '#94A3B8', marginBottom: 32 }}>{block.subtitle}</p>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
                        {(block.items || []).map((item, i) => (
                          <div
                            key={i}
                            style={{
                              padding: 24,
                              background: item.popular ? 'rgba(124,58,237,0.15)' : 'rgba(255,255,255,0.03)',
                              border: `1.5px solid ${item.popular ? '#7C3AED' : 'rgba(255,255,255,0.06)'}`,
                              borderRadius: 12,
                              textAlign: 'left',
                            }}
                          >
                            <div style={{ fontSize: 14, fontWeight: 700, color: '#E2E8F0', marginBottom: 4 }}>{item.name}</div>
                            <div style={{ fontSize: 24, fontWeight: 800, color: block.accentColor, marginBottom: 8 }}>{item.price}</div>
                            <div style={{ fontSize: 12, color: '#94A3B8', marginBottom: 16 }}>{item.desc}</div>
                            <button style={{ width: '100%', padding: '8px', background: item.popular ? '#7C3AED' : 'rgba(255,255,255,0.08)', border: 'none', borderRadius: 6, color: '#fff', fontSize: 12, fontWeight: 700 }}>
                              Choose Plan
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* FOOTER BLOCK */}
                  {block.type === 'footer' && (
                    <div style={{ padding: '24px 32px', textAlign: 'center', fontSize: 12, color: block.textColor }}>
                      {block.title}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </main>

        {/* ── Right Inspector Panel ── */}
        <aside style={{ width: 280, background: '#121226', borderLeft: '1px solid rgba(255,255,255,0.08)', padding: 16, overflowY: 'auto' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', marginBottom: 14, textTransform: 'uppercase' }}>
            Block Properties
          </div>

          {selectedBlock ? (
            <div>
              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }}>Section Heading</label>
                <input
                  type="text"
                  value={selectedBlock.title}
                  onChange={(e) => updateSelectedBlock({ title: e.target.value })}
                  style={{ width: '100%', padding: '7px 10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, color: '#F1F5F9', fontSize: 12, outline: 'none', boxSizing: 'border-box' }}
                />
              </div>

              {selectedBlock.subtitle !== undefined && (
                <div style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }}>Subtitle</label>
                  <textarea
                    rows={3}
                    value={selectedBlock.subtitle}
                    onChange={(e) => updateSelectedBlock({ subtitle: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, color: '#F1F5F9', fontSize: 12, outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>
              )}

              {selectedBlock.buttonText !== undefined && (
                <div style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }}>Button CTA Text</label>
                  <input
                    type="text"
                    value={selectedBlock.buttonText}
                    onChange={(e) => updateSelectedBlock({ buttonText: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, color: '#F1F5F9', fontSize: 12, outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>
              )}

              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }}>Background Color</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  {['#0F0F1E', '#13132B', '#0A0A16', '#101024', '#1A1A38', '#000000'].map((col) => (
                    <div
                      key={col}
                      onClick={() => updateSelectedBlock({ bgColor: col })}
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 4,
                        background: col,
                        cursor: 'pointer',
                        border: selectedBlock.bgColor === col ? '2px solid #EF4444' : '1px solid rgba(255,255,255,0.15)',
                      }}
                    />
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }}>Accent Color</label>
                <div style={{ display: 'flex', gap: 6 }}>
                  {['#7C3AED', '#EC4899', '#06B6D4', '#10B981', '#F59E0B', '#EF4444'].map((col) => (
                    <div
                      key={col}
                      onClick={() => updateSelectedBlock({ accentColor: col })}
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 4,
                        background: col,
                        cursor: 'pointer',
                        border: selectedBlock.accentColor === col ? '2px solid #fff' : 'none',
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div style={{ color: '#64748B', fontSize: 12, textAlign: 'center', marginTop: 20 }}>
              Click any section block on the stage to customize its properties.
            </div>
          )}
        </aside>
      </div>

      {/* ── FULL SCREEN LIVE PREVIEW MODAL ── */}
      {isPreviewOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            background: 'rgba(0,0,0,0.95)',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ height: 48, background: '#121226', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 20px' }}>
            <span style={{ fontSize: 13, fontWeight: 700 }}>Interactive Full-Page Preview</span>
            <button
              onClick={() => setIsPreviewOpen(false)}
              style={{ padding: '6px 14px', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: 6, color: '#fff', fontSize: 12, cursor: 'pointer' }}
            >
              Close Preview
            </button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto' }}>
            {blocks.map((block) => (
              <div key={block.id} style={{ background: block.bgColor, padding: block.type === 'hero' ? '80px 24px' : '48px 24px', textAlign: 'center' }}>
                <div style={{ maxWidth: 1000, margin: '0 auto' }}>
                  <h2 style={{ fontSize: block.type === 'hero' ? 40 : 28, fontWeight: 800, color: block.textColor, marginBottom: 12 }}>
                    {block.title}
                  </h2>
                  {block.subtitle && <p style={{ color: '#94A3B8', fontSize: 15, maxWidth: 600, margin: '0 auto 24px' }}>{block.subtitle}</p>}
                  {block.buttonText && (
                    <button style={{ padding: '10px 24px', background: block.accentColor, border: 'none', borderRadius: 8, color: '#fff', fontWeight: 700 }}>
                      {block.buttonText}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default WebBuilderApp;
