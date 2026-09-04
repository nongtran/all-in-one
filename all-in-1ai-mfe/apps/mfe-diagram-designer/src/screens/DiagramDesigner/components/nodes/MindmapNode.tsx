import React, { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';

export const MindmapNode: React.FC<NodeProps> = memo(({ data, selected }) => {
  const label = (data.label as string) || 'Idea';
  const subtext = (data.subtext as string) || '';
  const color = (data.color as string) || '#8B5CF6';
  const isRoot = Boolean(data.isRoot);

  return (
    <div
      style={{
        padding: isRoot ? '12px 20px' : '8px 14px',
        borderRadius: isRoot ? 24 : 16,
        background: isRoot
          ? `linear-gradient(135deg, ${color} 0%, #4C1D95 100%)`
          : 'linear-gradient(145deg, #18182E 0%, #121224 100%)',
        border: isRoot
          ? '2px solid rgba(255,255,255,0.4)'
          : selected
          ? `2px solid ${color}`
          : `1px solid ${color}55`,
        boxShadow: selected
          ? `0 0 16px ${color}66, 0 6px 18px rgba(0,0,0,0.5)`
          : isRoot
          ? `0 0 20px ${color}55`
          : '0 3px 10px rgba(0,0,0,0.3)',
        minWidth: isRoot ? 160 : 120,
        textAlign: 'center',
        position: 'relative',
        transition: 'all 0.15s ease',
        cursor: 'grab',
      }}
    >
      <Handle type="target" position={Position.Left} id="left" style={{ background: color, width: 8, height: 8 }} />
      <Handle type="source" position={Position.Right} id="right" style={{ background: color, width: 8, height: 8 }} />
      <Handle type="target" position={Position.Top} id="top" style={{ background: color, width: 8, height: 8 }} />
      <Handle type="source" position={Position.Bottom} id="bottom" style={{ background: color, width: 8, height: 8 }} />

      <div
        style={{
          fontSize: isRoot ? 14 : 12,
          fontWeight: isRoot ? 800 : 600,
          color: '#FFFFFF',
          letterSpacing: isRoot ? '-0.02em' : 'normal',
        }}
      >
        {label}
      </div>

      {subtext && (
        <div
          style={{
            fontSize: 9,
            color: isRoot ? 'rgba(255,255,255,0.85)' : '#94A3B8',
            marginTop: 2,
            maxWidth: 160,
          }}
        >
          {subtext}
        </div>
      )}
    </div>
  );
});

MindmapNode.displayName = 'MindmapNode';
