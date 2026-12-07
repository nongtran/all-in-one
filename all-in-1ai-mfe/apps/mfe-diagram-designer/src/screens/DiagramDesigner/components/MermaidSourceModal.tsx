import React from 'react';

interface MermaidSourceModalProps {
  open: boolean;
  onClose: () => void;
  chart: string;
  title: string;
  onCopy: () => void;
}

export const MermaidSourceModal: React.FC<MermaidSourceModalProps> = ({
  open,
  onClose,
  chart,
  title,
  onCopy,
}) => {
  if (!open) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 99999,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: '#121226',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 12,
          width: '100%',
          maxWidth: 720,
          maxHeight: '90vh',
          overflow: 'auto',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 16px',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ color: '#8B5CF6', fontSize: 18 }}>{/* mermaid icon placeholder */}</span>
            <h2 style={{ margin: 0, color: '#F8FAFC', fontSize: 15, fontWeight: 700 }}>
              Copy diagram as Mermaid
            </h2>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: '#94A3B8',
              cursor: 'pointer',
              padding: 4,
              borderRadius: 6,
              fontSize: 20,
              lineHeight: 1,
            }}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {/* Body: code block + actions */}
        <div style={{ display: 'flex', flexDirection: 'column', padding: '16px' }}>
          <div
            style={{
              background: '#0F0F1A',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 8,
              padding: 12,
              marginBottom: 12,
              overflow: 'auto',
              maxHeight: '42vh',
              fontFamily: 'Menlo, Monaco, Consolas, monospace',
              fontSize: 12,
              color: '#E2E8F0',
              lineHeight: 1.6,
              whiteSpace: 'pre',
            }}
          >
            {chart || '/* Your diagram is empty — add components on the canvas first. */'}
          </div>

          <div
            style={{
              display: 'flex',
              gap: 8,
              justifyContent: 'flex-end',
            }}
          >
            <button
              onClick={onCopy}
              style={{
                padding: '8px 16px',
                borderRadius: 7,
                background: 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)',
                border: 'none',
                color: '#FFFFFF',
                fontSize: 12,
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 2px 10px rgba(124,58,237,0.35)',
              }}
            >
              ✅ Copy
            </button>
            <button
              onClick={onClose}
              style={{
                padding: '8px 16px',
                borderRadius: 7,
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#E2E8F0',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              ✕ Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

