import React, { useState, useEffect } from 'react';
import { Palette, X, Check } from 'lucide-react';
import { BrandKit, getBrandKit, saveBrandKit } from '@ai/shared-editor-core';

interface BrandKitModalProps {
  open: boolean;
  onClose: () => void;
}

const PRESET_GRADIENTS = [
  { name: 'Royal Indigo', gradient: 'linear-gradient(135deg, #1E1B4B 0%, #312E81 50%, #4338CA 100%)', primary: '#7C3AED', accent: '#818CF8' },
  { name: 'Emerald Luxe', gradient: 'linear-gradient(135deg, #022C22 0%, #064E3B 50%, #047857 100%)', primary: '#10B981', accent: '#34D399' },
  { name: 'Cyberpunk Neon', gradient: 'linear-gradient(135deg, #4A044E 0%, #701A75 50%, #86198F 100%)', primary: '#EC4899', accent: '#F472B6' },
  { name: 'Solar Sunset', gradient: 'linear-gradient(135deg, #7C2D12 0%, #9A3412 50%, #C2410C 100%)', primary: '#F59E0B', accent: '#FB923C' },
  { name: 'Obsidian Cyan', gradient: 'linear-gradient(135deg, #09090B 0%, #18181B 50%, #27272A 100%)', primary: '#06B6D4', accent: '#38BDF8' },
];

export const BrandKitModal: React.FC<BrandKitModalProps> = ({ open, onClose }) => {
  const [kit, setKit] = useState<BrandKit>(getBrandKit);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (open) {
      setKit(getBrandKit());
      setSaved(false);
    }
  }, [open]);

  if (!open) return null;

  const handleSave = () => {
    saveBrandKit(kit);
    setSaved(true);
    setTimeout(() => onClose(), 550);
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(5,5,14,0.75)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 500,
          background: '#121226',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 16,
          overflow: 'hidden',
          color: '#F1F5F9',
          boxShadow: '0 24px 60px rgba(0,0,0,0.65)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Palette size={17} color="#F59E0B" />
            <span style={{ fontSize: 14, fontWeight: 700 }}>Centralized Brand Kit</span>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}>
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ fontSize: 11, color: '#94A3B8', display: 'block', marginBottom: 4 }}>Brand Name</label>
              <input
                value={kit.brandName}
                onChange={(e) => setKit({ ...kit, brandName: e.target.value })}
                style={{ width: '100%', padding: '8px 10px', background: '#0A0A16', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#F1F5F9', fontSize: 12, boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ fontSize: 11, color: '#94A3B8', display: 'block', marginBottom: 4 }}>Website</label>
              <input
                value={kit.website}
                onChange={(e) => setKit({ ...kit, website: e.target.value })}
                style={{ width: '100%', padding: '8px 10px', background: '#0A0A16', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#F1F5F9', fontSize: 12, boxSizing: 'border-box' }}
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: 11, color: '#94A3B8', display: 'block', marginBottom: 4 }}>Tagline</label>
            <input
              value={kit.tagline}
              onChange={(e) => setKit({ ...kit, tagline: e.target.value })}
              style={{ width: '100%', padding: '8px 10px', background: '#0A0A16', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#F1F5F9', fontSize: 12, boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ fontSize: 11, color: '#94A3B8', display: 'block', marginBottom: 4 }}>Contact Email</label>
              <input
                value={kit.email}
                onChange={(e) => setKit({ ...kit, email: e.target.value })}
                style={{ width: '100%', padding: '8px 10px', background: '#0A0A16', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#F1F5F9', fontSize: 12, boxSizing: 'border-box' }}
              />
            </div>
            <div>
              <label style={{ fontSize: 11, color: '#94A3B8', display: 'block', marginBottom: 4 }}>Location</label>
              <input
                value={kit.location}
                onChange={(e) => setKit({ ...kit, location: e.target.value })}
                style={{ width: '100%', padding: '8px 10px', background: '#0A0A16', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#F1F5F9', fontSize: 12, boxSizing: 'border-box' }}
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: 11, color: '#94A3B8', display: 'block', marginBottom: 6 }}>Brand Palette & Theme</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
              {PRESET_GRADIENTS.map((p) => {
                const selected = kit.themeGradient === p.gradient;
                return (
                  <button
                    key={p.name}
                    onClick={() => setKit({ ...kit, themeGradient: p.gradient, primaryColor: p.primary, accentColor: p.accent })}
                    title={p.name}
                    style={{
                      height: 34,
                      borderRadius: 8,
                      background: p.gradient,
                      border: selected ? '2px solid #FFFFFF' : '1px solid rgba(255,255,255,0.15)',
                      cursor: 'pointer',
                    }}
                  />
                );
              })}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
            <button
              onClick={onClose}
              style={{ padding: '8px 14px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#94A3B8', fontSize: 12, cursor: 'pointer' }}
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 18px',
                background: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
                border: 'none',
                borderRadius: 8,
                color: '#FFFFFF',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {saved ? <Check size={14} /> : <Palette size={14} />}
              <span>{saved ? 'Saved & Synced!' : 'Save Brand Kit'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
