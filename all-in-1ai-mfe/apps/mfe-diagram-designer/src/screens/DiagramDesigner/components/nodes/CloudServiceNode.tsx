import React, { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { CLOUD_SERVICES } from '../../data/cloudIcons';

export const CloudServiceNode: React.FC<NodeProps> = memo(({ data, selected }) => {
  const serviceDef = CLOUD_SERVICES.find((s) => s.id === data.serviceId || s.name === data.name);
  const color = (data.color as string) || serviceDef?.color || '#FF9900';
  const bgColor = (data.bgColor as string) || serviceDef?.bgColor || '#1E1E2E';
  const badge = (data.badge as string) || serviceDef?.badge || 'Cloud';
  const name = (data.name as string) || serviceDef?.name || 'Cloud Service';
  const subtext = (data.subtext as string) || serviceDef?.description || '';

  return (
    <div
      style={{
        padding: '10px 14px',
        borderRadius: 10,
        background: 'linear-gradient(145deg, #18182E 0%, #121222 100%)',
        border: selected ? `2px solid ${color}` : '1px solid rgba(255,255,255,0.12)',
        boxShadow: selected
          ? `0 0 16px ${color}44, 0 8px 24px rgba(0,0,0,0.5)`
          : '0 4px 12px rgba(0,0,0,0.3)',
        minWidth: 175,
        position: 'relative',
        transition: 'all 0.15s ease',
        cursor: 'grab',
      }}
    >
      {/* 4 Connection Handles */}
      <Handle type="target" position={Position.Top} id="top" style={{ background: color, width: 8, height: 8 }} />
      <Handle type="source" position={Position.Bottom} id="bottom" style={{ background: color, width: 8, height: 8 }} />
      <Handle type="target" position={Position.Left} id="left" style={{ background: color, width: 8, height: 8 }} />
      <Handle type="source" position={Position.Right} id="right" style={{ background: color, width: 8, height: 8 }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div
          style={{
            width: 38,
            height: 38,
            minWidth: 38,
            borderRadius: 8,
            background: bgColor,
            border: `1px solid ${color}44`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {serviceDef?.iconSvg || (
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke={color} strokeWidth="2">
              <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
            </svg>
          )}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
            <span
              style={{
                fontSize: 9,
                fontWeight: 700,
                padding: '1px 5px',
                borderRadius: 4,
                background: `${color}22`,
                color: color,
                border: `1px solid ${color}44`,
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              {badge}
            </span>
          </div>
          <div
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: '#F8FAFC',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {name}
          </div>
          {subtext && (
            <div
              style={{
                fontSize: 10,
                color: '#94A3B8',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                marginTop: 1,
              }}
            >
              {subtext}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

CloudServiceNode.displayName = 'CloudServiceNode';
