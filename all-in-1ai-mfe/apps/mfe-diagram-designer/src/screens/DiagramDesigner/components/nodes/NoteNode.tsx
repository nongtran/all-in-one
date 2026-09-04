import React, { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { StickyNote } from 'lucide-react';

export const NoteNode: React.FC<NodeProps> = memo(({ data, selected }) => {
  const text = (data.text as string) || (data.label as string) || 'Architecture Note / ADR';
  const color = (data.color as string) || '#FBBF24';
  const author = (data.author as string) || '';

  return (
    <div
      style={{
        padding: '12px 14px',
        borderRadius: 8,
        background: '#2A2415',
        border: selected ? '2px solid #FBBF24' : '1px solid #78350F',
        boxShadow: selected
          ? '0 0 16px rgba(251,191,36,0.4), 0 6px 16px rgba(0,0,0,0.5)'
          : '0 4px 12px rgba(0,0,0,0.35)',
        minWidth: 160,
        maxWidth: 240,
        position: 'relative',
        color: '#FEF3C7',
      }}
    >
      <Handle type="target" position={Position.Top} id="top" style={{ background: color, width: 8, height: 8 }} />
      <Handle type="source" position={Position.Bottom} id="bottom" style={{ background: color, width: 8, height: 8 }} />
      <Handle type="target" position={Position.Left} id="left" style={{ background: color, width: 8, height: 8 }} />
      <Handle type="source" position={Position.Right} id="right" style={{ background: color, width: 8, height: 8 }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6, color: '#FBBF24' }}>
        <StickyNote size={14} />
        <span style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Note</span>
      </div>

      <div style={{ fontSize: 12, lineHeight: 1.4, whiteSpace: 'pre-wrap' }}>
        {text}
      </div>

      {author && (
        <div style={{ marginTop: 8, fontSize: 10, color: '#D97706', textAlign: 'right' }}>
          — {author}
        </div>
      )}
    </div>
  );
});

NoteNode.displayName = 'NoteNode';
