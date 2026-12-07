import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Video, Sparkles, Paintbrush2, CreditCard, Globe, Network, ArrowRight } from 'lucide-react';

const apps = [
  { icon: Network,      label: 'Diagram Designer',  desc: 'Design cloud architectures, UML, mindmaps, and export to PNG, JSON, or Mermaid.', path: '/studio/diagrams',    color: '#8B5CF6', bg: 'rgba(139,92,246,0.08)' },
  { icon: Video,        label: 'AI Video Creator',  desc: 'Create engaging AI-powered videos with scenes, avatars, TTS, and templates.',  path: '/studio/video',       color: '#EC4899', bg: 'rgba(236,72,153,0.08)' },
  { icon: Sparkles,     label: 'Images AI',         desc: 'Generate, edit and explore AI-created images. Fuel your creative inspiration.',   path: '/studio/images',      color: '#06B6D4', bg: 'rgba(6,182,212,0.08)'  },
  { icon: Paintbrush2,  label: 'Image Editor',      desc: 'Professional canvas-based editor with layers, move, resize and export tools.',  path: '/studio/editor',      color: '#10B981', bg: 'rgba(16,185,129,0.08)' },
  { icon: CreditCard,   label: 'Card Design',       desc: 'Design stunning business cards and marketing materials with rich templates.',    path: '/studio/cards',       color: '#F59E0B', bg: 'rgba(245,158,11,0.08)' },
  { icon: Globe,        label: 'Web Builder',       desc: 'Build websites visually with a drag-and-drop flow editor and pre-built blocks.', path: '/studio/web-builder', color: '#EF4444', bg: 'rgba(239,68,68,0.08)'  },
];

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  return (
    <div style={{ padding: '40px 32px', maxWidth: 1100, margin: '0 auto' }}>
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, color: '#F1F5F9', margin: 0, letterSpacing: '-0.025em' }}>
          Welcome to All-in-1 AI
        </h1>
        <p style={{ fontSize: 15, color: '#64748B', marginTop: 6 }}>
          Your unified creative workspace — choose a tool to get started.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
        {apps.map((app) => {
          const Icon = app.icon;
          return (
            <div
              key={app.path}
              onClick={() => navigate(app.path)}
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: 14,
                padding: '24px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                position: 'relative',
                overflow: 'hidden',
              }}
              onMouseEnter={e => {
                const el = e.currentTarget as HTMLDivElement;
                el.style.background = app.bg;
                el.style.borderColor = `${app.color}40`;
                el.style.transform = 'translateY(-2px)';
                el.style.boxShadow = `0 8px 32px ${app.color}18`;
              }}
              onMouseLeave={e => {
                const el = e.currentTarget as HTMLDivElement;
                el.style.background = 'rgba(255,255,255,0.03)';
                el.style.borderColor = 'rgba(255,255,255,0.07)';
                el.style.transform = 'none';
                el.style.boxShadow = 'none';
              }}
            >
              <div style={{ width: 44, height: 44, borderRadius: 10, background: app.bg, border: `1px solid ${app.color}30`, display:'flex', alignItems:'center', justifyContent:'center', marginBottom: 16 }}>
                <Icon size={22} color={app.color} />
              </div>
              <h3 style={{ fontSize: 15, fontWeight: 700, color: '#E2E8F0', margin: '0 0 8px' }}>{app.label}</h3>
              <p style={{ fontSize: 13, color: '#64748B', margin: '0 0 18px', lineHeight: 1.6 }}>{app.desc}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 600, color: app.color }}>
                Open <ArrowRight size={13} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Dashboard;
