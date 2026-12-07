import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Network, Globe, Video, CreditCard, X, Loader2, ArrowRight } from 'lucide-react';
import { apiClient } from '@ai/shared-api';
import { sendAssetToStudio, StudioTarget } from '@ai/shared-editor-core';

type CopilotMode = 'diagram' | 'web' | 'video' | 'card';

interface CopilotModalProps {
  open: boolean;
  onClose: () => void;
  currentPath: string;
}

const MODES: { id: CopilotMode; label: string; target: StudioTarget; icon: React.ElementType; color: string; placeholder: string }[] = [
  {
    id: 'diagram',
    label: 'Architecture Diagram',
    target: 'diagrams',
    icon: Network,
    color: '#8B5CF6',
    placeholder: 'e.g. E-commerce microservices with API Gateway, Kafka, Redis cache, and Postgres...',
  },
  {
    id: 'web',
    label: 'Landing Page',
    target: 'web-builder',
    icon: Globe,
    color: '#EF4444',
    placeholder: 'e.g. SaaS landing page for an AI fitness coach with pricing tiers and CTA...',
  },
  {
    id: 'video',
    label: 'Video Storyboard',
    target: 'video',
    icon: Video,
    color: '#EC4899',
    placeholder: 'e.g. 30-second product launch promo video for a smart home robot...',
  },
  {
    id: 'card',
    label: 'Business Card',
    target: 'cards',
    icon: CreditCard,
    color: '#F59E0B',
    placeholder: 'e.g. Minimalist founder card for a fintech AI startup...',
  },
];

function inferModeFromPath(path: string): CopilotMode {
  if (path.includes('/studio/web-builder')) return 'web';
  if (path.includes('/studio/video')) return 'video';
  if (path.includes('/studio/cards')) return 'card';
  return 'diagram';
}

export const CopilotModal: React.FC<CopilotModalProps> = ({ open, onClose, currentPath }) => {
  const [mode, setMode] = useState<CopilotMode>(() => inferModeFromPath(currentPath));
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setMode(inferModeFromPath(currentPath));
      setError(null);
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [open, currentPath]);

  if (!open) return null;

  const activeMode = MODES.find((m) => m.id === mode) || MODES[0];

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!prompt.trim() || isLoading) return;
    setIsLoading(true);
    setError(null);

    try {
      const res = await apiClient.post<{ success: boolean; data: { mode: string; result: any; provider?: string } }>(
        '/ai/copilot',
        { prompt: prompt.trim(), mode }
      );
      const data = res.data?.data;
      if (!data?.result) {
        throw new Error('Empty response from AI Copilot');
      }

      sendAssetToStudio({
        type: 'copilot',
        name: prompt.trim().slice(0, 40),
        prompt: prompt.trim(),
        data,
        sourceStudio: 'images',
        targetStudio: activeMode.target,
      });

      setPrompt('');
      onClose();
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to generate with AI Copilot');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1000,
        background: 'rgba(5, 5, 14, 0.75)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: '12vh',
        paddingLeft: 16,
        paddingRight: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 640,
          background: '#121226',
          border: '1px solid rgba(124,58,237,0.35)',
          borderRadius: 16,
          overflow: 'hidden',
          boxShadow: '0 25px 70px rgba(0,0,0,0.75)',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 16px',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={16} color="#A78BFA" />
            <span style={{ fontSize: 13, fontWeight: 700, color: '#F8FAFC' }}>Universal AI Copilot</span>
            <span style={{ fontSize: 11, color: '#64748B' }}>Generate directly into any studio</span>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}>
            <X size={16} />
          </button>
        </div>

        {/* Mode Selector */}
        <div style={{ display: 'flex', gap: 6, padding: '12px 16px 0', flexWrap: 'wrap' }}>
          {MODES.map((m) => {
            const Icon = m.icon;
            const selected = m.id === mode;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 10px',
                  borderRadius: 8,
                  background: selected ? `${m.color}22` : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${selected ? m.color : 'rgba(255,255,255,0.08)'}`,
                  color: selected ? '#F8FAFC' : '#94A3B8',
                  fontSize: 12,
                  fontWeight: selected ? 600 : 400,
                  cursor: 'pointer',
                }}
              >
                <Icon size={13} color={selected ? m.color : '#64748B'} />
                {m.label}
              </button>
            );
          })}
        </div>

        {/* Prompt Input */}
        <form onSubmit={handleSubmit} style={{ padding: 16 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              ref={inputRef}
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={activeMode.placeholder}
              style={{
                flex: 1,
                padding: '12px 14px',
                background: '#0A0A16',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: 10,
                color: '#F8FAFC',
                fontSize: 13,
                outline: 'none',
              }}
            />
            <button
              type="submit"
              disabled={isLoading || !prompt.trim()}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '0 18px',
                background: 'linear-gradient(135deg, #7C3AED, #EC4899)',
                border: 'none',
                borderRadius: 10,
                color: '#fff',
                fontSize: 13,
                fontWeight: 700,
                cursor: isLoading || !prompt.trim() ? 'not-allowed' : 'pointer',
                opacity: isLoading || !prompt.trim() ? 0.6 : 1,
              }}
            >
              {isLoading ? <Loader2 size={15} /> : <>Generate <ArrowRight size={14} /></>}
            </button>
          </div>
          {error && <div style={{ marginTop: 10, fontSize: 12, color: '#F87171' }}>{error}</div>}
        </form>
      </div>
    </div>
  );
};
