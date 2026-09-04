import React, { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';

export const UmlClassNode: React.FC<NodeProps> = memo(({ data, selected }) => {
  const name = (data.name as string) || 'ClassName';
  const stereotype = (data.stereotype as string) || '';
  const type = (data.type as string) || 'class';
  const attributes = (data.attributes as string[]) || [];
  const methods = (data.methods as string[]) || [];
  const color = (data.color as string) || '#8B5CF6';

  return (
    <div
      style={{
        borderRadius: 8,
        background: '#121226',
        border: selected ? `2px solid ${color}` : '1px solid rgba(255,255,255,0.18)',
        boxShadow: selected
          ? `0 0 16px ${color}55, 0 8px 24px rgba(0,0,0,0.5)`
          : '0 4px 16px rgba(0,0,0,0.4)',
        minWidth: 220,
        maxWidth: 320,
        fontFamily: '"JetBrains Mono", monospace, sans-serif',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* 4 Connection Handles */}
      <Handle type="target" position={Position.Top} id="top" style={{ background: color, width: 8, height: 8 }} />
      <Handle type="source" position={Position.Bottom} id="bottom" style={{ background: color, width: 8, height: 8 }} />
      <Handle type="target" position={Position.Left} id="left" style={{ background: color, width: 8, height: 8 }} />
      <Handle type="source" position={Position.Right} id="right" style={{ background: color, width: 8, height: 8 }} />

      {/* Header compartment */}
      <div
        style={{
          padding: '8px 12px',
          background: `linear-gradient(180deg, ${color}22 0%, rgba(18,18,38,0.9) 100%)`,
          borderBottom: '1px solid rgba(255,255,255,0.12)',
          textAlign: 'center',
        }}
      >
        {stereotype && (
          <div
            style={{
              fontSize: 10,
              fontStyle: 'italic',
              color: '#94A3B8',
              letterSpacing: '0.04em',
              marginBottom: 1,
            }}
          >
            {stereotype}
          </div>
        )}
        <div
          style={{
            fontSize: 13,
            fontWeight: 700,
            color: '#F8FAFC',
            fontStyle: type === 'abstract' || type === 'interface' ? 'italic' : 'normal',
          }}
        >
          {name}
        </div>
      </div>

      {/* Attributes compartment */}
      {attributes.length > 0 && (
        <div
          style={{
            padding: '6px 10px',
            borderBottom: methods.length > 0 ? '1px solid rgba(255,255,255,0.08)' : 'none',
            fontSize: 11,
            color: '#CBD5E1',
            lineHeight: 1.5,
          }}
        >
          {attributes.map((attr, idx) => (
            <div key={idx} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              <span style={{ color: attr.startsWith('+') ? '#34D399' : attr.startsWith('-') ? '#F87171' : attr.startsWith('#') ? '#FBBF24' : '#94A3B8', marginRight: 4 }}>
                {attr.slice(0, 1)}
              </span>
              {attr.slice(1).trim()}
            </div>
          ))}
        </div>
      )}

      {/* Methods compartment */}
      {methods.length > 0 && (
        <div
          style={{
            padding: '6px 10px',
            fontSize: 11,
            color: '#E2E8F0',
            lineHeight: 1.5,
          }}
        >
          {methods.map((method, idx) => (
            <div key={idx} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              <span style={{ color: method.startsWith('+') ? '#34D399' : method.startsWith('-') ? '#F87171' : method.startsWith('#') ? '#FBBF24' : '#94A3B8', marginRight: 4 }}>
                {method.slice(0, 1)}
              </span>
              {method.slice(1).trim()}
            </div>
          ))}
        </div>
      )}
    </div>
  );
});

UmlClassNode.displayName = 'UmlClassNode';
