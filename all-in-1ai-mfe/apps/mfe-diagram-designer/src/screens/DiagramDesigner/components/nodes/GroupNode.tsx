import React, { memo } from 'react';
import { NodeProps, NodeResizer } from '@xyflow/react';

export const GroupNode: React.FC<NodeProps> = memo(({ data, selected }) => {
  const label = (data.label as string) || 'Container / Boundary';
  const color = (data.color as string) || '#FF9900';
  const strokeStyle = (data.strokeStyle as string) || 'dashed';

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        minWidth: 200,
        minHeight: 150,
        borderRadius: 12,
        border: `2px ${strokeStyle} ${color}`,
        background: `${color}08`,
        position: 'relative',
        boxShadow: selected ? `0 0 16px ${color}33` : 'none',
        pointerEvents: 'all',
      }}
    >
      <NodeResizer minWidth={200} minHeight={150} isVisible={selected} lineClassName="border-violet-400" />

      {/* Header Label Tag */}
      <div
        style={{
          position: 'absolute',
          top: -12,
          left: 16,
          padding: '2px 10px',
          borderRadius: 6,
          background: '#121226',
          border: `1px solid ${color}`,
          color: color,
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: '0.03em',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: color }} />
        {label}
      </div>
    </div>
  );
});

GroupNode.displayName = 'GroupNode';
