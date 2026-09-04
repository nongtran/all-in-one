import React, { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import {
  Globe, Smartphone, Split, DoorOpen, Zap,
  Cpu, Cog, Layers, Database, FolderTree,
  ArrowRightLeft, Shield, Server, HardDrive
} from 'lucide-react';

const ICON_MAP: Record<string, React.ElementType> = {
  Globe,
  Smartphone,
  Split,
  DoorOpen,
  Zap,
  Cpu,
  Cog,
  Layers,
  Database,
  FolderTree,
  ArrowRightLeft,
  Shield,
  Server,
  HardDrive,
};

export const InfraNode: React.FC<NodeProps> = memo(({ data, selected }) => {
  const label = (data.label as string) || 'System Component';
  const subtext = (data.subtext as string) || '';
  const metrics = (data.metrics as string) || '';
  const color = (data.color as string) || '#38BDF8';
  const bgColor = (data.bgColor as string) || '#0C4A6E';
  const iconKey = (data.icon as string) || 'Server';
  const Icon = ICON_MAP[iconKey] || Server;

  return (
    <div
      style={{
        padding: '10px 14px',
        borderRadius: 10,
        background: 'linear-gradient(145deg, #18182E 0%, #121222 100%)',
        border: selected ? `2px solid ${color}` : '1px solid rgba(255,255,255,0.12)',
        boxShadow: selected
          ? `0 0 18px ${color}44, 0 8px 24px rgba(0,0,0,0.5)`
          : '0 4px 12px rgba(0,0,0,0.35)',
        minWidth: 185,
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
            color: color,
          }}
        >
          <Icon size={20} />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: 13,
              fontWeight: 700,
              color: '#F8FAFC',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {label}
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
          {metrics && (
            <div
              style={{
                marginTop: 3,
                display: 'inline-block',
                fontSize: 9,
                fontWeight: 600,
                padding: '1px 5px',
                borderRadius: 4,
                background: 'rgba(255,255,255,0.06)',
                color: '#A78BFA',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              {metrics}
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

InfraNode.displayName = 'InfraNode';
