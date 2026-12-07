import React, { useState, useEffect, useRef } from 'react';
import {
  CreditCard,
  Download,
  RotateCw,
  Palette,
  Type,
  Layout,
  QrCode,
  Phone,
  Mail,
  Globe,
  MapPin,
  Sparkles,
  RotateCcw,
  Edit3,
} from 'lucide-react';
import { apiClient } from '@ai/shared-api';
import {
  TransformableElement,
  exportElementAsImage,
  consumePendingHandoff,
  HANDOFF_EVENT_NAME,
  HandoffPayload,
  getBrandKit,
} from '@ai/shared-editor-core';
import type { TemplateItem } from '@ai/shared-types';
import { QRCodeSVG } from 'qrcode.react';

interface CardElement {
  id: string;
  type: 'brand' | 'person' | 'contact' | 'qrcode';
  x: number;
  y: number;
  width?: number;
  height?: number;
}

interface CardData {
  fullName: string;
  jobTitle: string;
  companyName: string;
  tagline: string;
  email: string;
  phone: string;
  website: string;
  location: string;
  themeGradient: string;
  accentColor: string;
  textColor: string;
  borderRadius: number;
  elements: Record<string, CardElement>;
}

const DEFAULT_ELEMENTS: Record<string, CardElement> = {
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

export const CardDesignApp: React.FC = () => {
  const [card, setCard] = useState<CardData>({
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

  const [activeSide, setActiveSide] = useState<'front' | 'back'>('front');
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [editingField, setEditingField] = useState<string | null>(null);
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [activeTab, setActiveTab] = useState<'content' | 'style' | 'templates'>('content');

  const cardRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fetchCardTemplates();

    const applyCopilotCard = (payload: HandoffPayload | null) => {
      if (!payload || payload.targetStudio !== 'cards' || payload.type !== 'copilot') return;
      const result = payload.data?.result;
      if (result && typeof result === 'object') {
        setCard((prev) => ({ ...prev, ...result }));
      }
    };

    applyCopilotCard(consumePendingHandoff('cards'));

    const onHandoff = (e: Event) => {
      const detail = (e as CustomEvent<HandoffPayload>).detail;
      if (detail?.targetStudio === 'cards') {
        applyCopilotCard(consumePendingHandoff('cards') || detail);
      }
    };
    window.addEventListener(HANDOFF_EVENT_NAME, onHandoff);
    return () => window.removeEventListener(HANDOFF_EVENT_NAME, onHandoff);
  }, []);

  const handleApplyBrandKit = () => {
    const kit = getBrandKit();
    setCard((prev) => ({
      ...prev,
      companyName: kit.brandName,
      tagline: kit.tagline,
      accentColor: kit.accentColor,
      themeGradient: kit.themeGradient,
      website: kit.website,
      email: kit.email,
      phone: kit.phone,
      location: kit.location,
    }));
  };

  const fetchCardTemplates = async () => {
    try {
      const res = await apiClient.get<{ success: boolean; data: TemplateItem[] }>('/templates?type=card');
      if (res.data?.data) {
        setTemplates(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load card templates', err);
    }
  };

  const handleApplyTheme = (theme: (typeof THEMES)[0]) => {
    setCard((prev) => ({
      ...prev,
      themeGradient: theme.gradient,
      accentColor: theme.accent,
      textColor: theme.text,
    }));
  };

  const handleElementChange = (
    id: string,
    updates: { x: number; y: number; width?: number; height?: number }
  ) => {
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

  const vCardValue = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${card.fullName}`,
    `ORG:${card.companyName}`,
    `TITLE:${card.jobTitle}`,
    `TEL:${card.phone}`,
    `EMAIL:${card.email}`,
    `URL:${card.website}`,
    `ADR:;;${card.location};;;;`,
    'END:VCARD',
  ].join('\n');

  const handleExportPNG = async () => {
    if (!cardRef.current) return;
    // Clear active selection & inline editor before capturing DOM snapshot
    setSelectedElementId(null);
    setEditingField(null);
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const safeName = `${card.fullName.toLowerCase().replace(/\s+/g, '-') || 'business'}-card-${activeSide}`;
    try {
      await exportElementAsImage(cardRef.current, safeName, 'png');
    } catch (err) {
      console.error('Failed to export business card PNG', err);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        background: '#090914',
        fontFamily: '"Inter", system-ui, sans-serif',
        color: '#F1F5F9',
      }}
    >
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
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              background: 'linear-gradient(135deg, #F59E0B, #D97706)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CreditCard size={16} color="#fff" />
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700 }}>AI Card & Stationery Studio</div>
            <div style={{ fontSize: 10, color: '#FBBF24' }}>
              Click to Select · Double-Click to Edit Text Directly
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={handleApplyBrandKit}
            title="Apply centralized Brand Kit"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              background: 'rgba(245,158,11,0.12)',
              border: '1px solid rgba(245,158,11,0.3)',
              borderRadius: 8,
              color: '#FBBF24',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <Palette size={13} /> Apply Brand Kit
          </button>

          <button
            onClick={handleResetLayout}
            title="Reset layout positions"
            style={{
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
            }}
          >
            <RotateCcw size={13} /> Reset Positions
          </button>

          <button
            onClick={() => {
              setActiveSide((s) => (s === 'front' ? 'back' : 'front'));
              setSelectedElementId(null);
            }}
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
            <RotateCw size={13} /> View {activeSide === 'front' ? 'Back' : 'Front'}
          </button>

          <button
            onClick={handleExportPNG}
            style={{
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
            }}
          >
            <Download size={14} /> Export Card (PNG)
          </button>
        </div>
      </header>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* ── Left Configuration Sidebar ── */}
        <aside
          style={{
            width: 320,
            background: '#121226',
            borderRight: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Tabs */}
          <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.06)', padding: 6, gap: 4 }}>
            {[
              { id: 'content', label: 'Card Content', icon: Type },
              { id: 'style', label: 'Theme & Style', icon: Palette },
              { id: 'templates', label: 'Templates', icon: Layout },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id as any)}
                style={{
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
                }}
              >
                <Icon size={14} />
                {label}
              </button>
            ))}
          </div>

          <div style={{ flex: 1, padding: 16, overflowY: 'auto' }}>
            <div style={{ fontSize: 10, color: '#64748B', marginBottom: 12 }}>
              💡 Click to select and drag. Double-click any text directly on the card to edit.
            </div>

            {/* TAB: CONTENT */}
            {activeTab === 'content' && (
              <div>
                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }}>Full Name</label>
                  <input
                    type="text"
                    value={card.fullName}
                    onChange={(e) => setCard({ ...card, fullName: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, color: '#F1F5F9', fontSize: 12, outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }}>Job Title / Role</label>
                  <input
                    type="text"
                    value={card.jobTitle}
                    onChange={(e) => setCard({ ...card, jobTitle: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, color: '#F1F5F9', fontSize: 12, outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }}>Company / Organization</label>
                  <input
                    type="text"
                    value={card.companyName}
                    onChange={(e) => setCard({ ...card, companyName: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, color: '#F1F5F9', fontSize: 12, outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }}>Email Address</label>
                  <input
                    type="email"
                    value={card.email}
                    onChange={(e) => setCard({ ...card, email: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, color: '#F1F5F9', fontSize: 12, outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }}>Phone Number</label>
                  <input
                    type="text"
                    value={card.phone}
                    onChange={(e) => setCard({ ...card, phone: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, color: '#F1F5F9', fontSize: 12, outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ marginBottom: 12 }}>
                  <label style={{ fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }}>Website URL</label>
                  <input
                    type="text"
                    value={card.website}
                    onChange={(e) => setCard({ ...card, website: e.target.value })}
                    style={{ width: '100%', padding: '7px 10px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 6, color: '#F1F5F9', fontSize: 12, outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>
              </div>
            )}

            {/* TAB: STYLE */}
            {activeTab === 'style' && (
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', marginBottom: 10 }}>Palette Themes</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8, marginBottom: 20 }}>
                  {THEMES.map((theme) => (
                    <div
                      key={theme.name}
                      onClick={() => handleApplyTheme(theme)}
                      style={{
                        padding: 10,
                        background: theme.gradient,
                        borderRadius: 8,
                        cursor: 'pointer',
                        border: card.themeGradient === theme.gradient ? '2px solid #FBBF24' : '1px solid rgba(255,255,255,0.1)',
                      }}
                    >
                      <div style={{ fontSize: 11, fontWeight: 700, color: theme.accent }}>{theme.name}</div>
                    </div>
                  ))}
                </div>

                <div style={{ marginBottom: 16 }}>
                  <label style={{ fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }}>
                    Corner Radius ({card.borderRadius}px)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={28}
                    value={card.borderRadius}
                    onChange={(e) => setCard({ ...card, borderRadius: Number(e.target.value) })}
                    style={{ width: '100%' }}
                  />
                </div>
              </div>
            )}

            {/* TAB: TEMPLATES */}
            {activeTab === 'templates' && (
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', marginBottom: 10 }}>Preset Layouts</div>
                {templates.map((tpl, i) => (
                  <div
                    key={tpl.id || i}
                    onClick={() => {
                      setCard((prev) => ({
                        ...prev,
                        companyName: tpl.name,
                      }));
                    }}
                    style={{
                      padding: 10,
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: 8,
                      marginBottom: 8,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <CreditCard size={18} color="#FBBF24" />
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: '#E2E8F0' }}>{tpl.name}</div>
                      <div style={{ fontSize: 10, color: '#64748B' }}>Click to apply layout</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* ── Center Stage Card Viewport ── */}
        <main
          onClick={(e) => {
            if (e.target === e.currentTarget || e.target === cardRef.current) {
              setSelectedElementId(null);
              setEditingField(null);
            }
          }}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#070710',
            padding: 32,
          }}
        >
          {/* Card Canvas Container */}
          <div
            ref={cardRef}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setSelectedElementId(null);
                setEditingField(null);
              }
            }}
            style={{
              width: 560,
              height: 320,
              background: card.themeGradient,
              borderRadius: card.borderRadius,
              boxShadow: '0 25px 60px rgba(0,0,0,0.8), 0 0 35px rgba(245,158,11,0.15)',
              border: '1px solid rgba(255,255,255,0.15)',
              position: 'relative',
              overflow: 'hidden',
              boxSizing: 'border-box',
            }}
          >
            {/* Background geometric accents */}
            <div
              style={{
                position: 'absolute',
                top: -50,
                right: -50,
                width: 220,
                height: 220,
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.03)',
                pointerEvents: 'none',
              }}
            />

            {/* FRONT SIDE */}
            {activeSide === 'front' ? (
              <>
                {/* 1. Brand Logo / Header Layer */}
                <TransformableElement
                  id="brand"
                  isSelected={selectedElementId === 'brand'}
                  isEditing={editingField === 'brand'}
                  x={card.elements.brand?.x ?? 28}
                  y={card.elements.brand?.y ?? 24}
                  accentColor="#FBBF24"
                  onSelect={(id) => setSelectedElementId(id)}
                  onDoubleClick={() => setEditingField('brand')}
                  onChange={handleElementChange}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 8,
                        background: 'rgba(255,255,255,0.08)',
                        border: '1px solid rgba(255,255,255,0.15)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Sparkles size={16} color={card.accentColor} />
                    </div>
                    <div>
                      {editingField === 'brand' ? (
                        <input
                          autoFocus
                          type="text"
                          value={card.companyName}
                          onChange={(e) => setCard({ ...card, companyName: e.target.value })}
                          onBlur={() => setEditingField(null)}
                          onKeyDown={(e) => e.key === 'Enter' && setEditingField(null)}
                          style={{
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
                          }}
                        />
                      ) : (
                        <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: '0.15em', color: card.accentColor, textTransform: 'uppercase' }}>
                          {card.companyName}
                        </div>
                      )}
                      <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)' }}>{card.tagline}</div>
                    </div>
                  </div>
                </TransformableElement>

                {/* 2. Person Name & Role Layer */}
                <TransformableElement
                  id="person"
                  isSelected={selectedElementId === 'person'}
                  isEditing={editingField === 'person'}
                  x={card.elements.person?.x ?? 28}
                  y={card.elements.person?.y ?? 105}
                  accentColor="#FBBF24"
                  onSelect={(id) => setSelectedElementId(id)}
                  onDoubleClick={() => setEditingField('person')}
                  onChange={handleElementChange}
                >
                  <div>
                    {editingField === 'person' ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        <input
                          autoFocus
                          type="text"
                          value={card.fullName}
                          onChange={(e) => setCard({ ...card, fullName: e.target.value })}
                          onKeyDown={(e) => e.key === 'Enter' && setEditingField(null)}
                          style={{
                            fontSize: 24,
                            fontWeight: 800,
                            color: card.textColor,
                            background: 'rgba(0,0,0,0.4)',
                            border: '1px dashed #FBBF24',
                            borderRadius: 4,
                            padding: '2px 6px',
                            outline: 'none',
                          }}
                        />
                        <input
                          type="text"
                          value={card.jobTitle}
                          onChange={(e) => setCard({ ...card, jobTitle: e.target.value })}
                          onBlur={() => setEditingField(null)}
                          onKeyDown={(e) => e.key === 'Enter' && setEditingField(null)}
                          style={{
                            fontSize: 13,
                            fontWeight: 600,
                            color: card.accentColor,
                            background: 'rgba(0,0,0,0.4)',
                            border: '1px dashed #FBBF24',
                            borderRadius: 4,
                            padding: '2px 6px',
                            outline: 'none',
                          }}
                        />
                      </div>
                    ) : (
                      <>
                        <div style={{ fontSize: 26, fontWeight: 800, color: card.textColor, letterSpacing: '-0.02em', marginBottom: 2 }}>
                          {card.fullName}
                        </div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: card.accentColor }}>
                          {card.jobTitle}
                        </div>
                      </>
                    )}
                  </div>
                </TransformableElement>

                {/* 3. Contact Info Layer */}
                <TransformableElement
                  id="contact"
                  isSelected={selectedElementId === 'contact'}
                  x={card.elements.contact?.x ?? 28}
                  y={card.elements.contact?.y ?? 215}
                  accentColor="#FBBF24"
                  onSelect={(id) => setSelectedElementId(id)}
                  onChange={handleElementChange}
                >
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 16px', fontSize: 11, color: 'rgba(255,255,255,0.75)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Mail size={12} color={card.accentColor} />
                      <span>{card.email}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Phone size={12} color={card.accentColor} />
                      <span>{card.phone}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Globe size={12} color={card.accentColor} />
                      <span>{card.website}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <MapPin size={12} color={card.accentColor} />
                      <span>{card.location}</span>
                    </div>
                  </div>
                </TransformableElement>
              </>
            ) : (
              /* BACK SIDE */
              <TransformableElement
                id="qrcode"
                isSelected={selectedElementId === 'qrcode'}
                x={card.elements.qrcode?.x ?? 210}
                y={card.elements.qrcode?.y ?? 60}
                accentColor="#FBBF24"
                onSelect={(id) => setSelectedElementId(id)}
                onChange={handleElementChange}
              >
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: card.textColor, letterSpacing: '0.1em' }}>
                    {card.companyName}
                  </div>
                  <div style={{ padding: 10, background: '#FFFFFF', borderRadius: 8, boxShadow: '0 8px 20px rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <QRCodeSVG value={vCardValue} size={96} fgColor="#0F172A" bgColor="#FFFFFF" level="M" />
                  </div>
                  <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.6)' }}>Scan to view contact details</div>
                </div>
              </TransformableElement>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default CardDesignApp;
