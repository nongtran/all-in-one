import React from 'react';
import { Node, Edge } from '@xyflow/react';
import {
  Sliders, Trash2, Copy, Sparkles, Layers,
  Activity, Info, X, Plus, Palette
} from 'lucide-react';

interface PropertiesPanelProps {
  selectedNode: Node | null;
  selectedEdge: Edge | null;
  onUpdateNodeData: (nodeId: string, newData: Record<string, any>) => void;
  onUpdateEdgeData: (edgeId: string, newProps: Partial<Edge>) => void;
  onDeleteNode: (nodeId: string) => void;
  onDeleteEdge: (edgeId: string) => void;
  onDuplicateNode: (node: Node) => void;
  onClose: () => void;
  totalNodes: number;
  totalEdges: number;
}

const COLOR_SWATCHES = [
  '#FF9900', // AWS Orange
  '#4285F4', // GCP Blue
  '#0089D6', // Azure Blue
  '#7C3AED', // Primary Purple
  '#EC4899', // Pink
  '#10B981', // Emerald
  '#3B82F6', // Blue
  '#F59E0B', // Amber
  '#EF4444', // Red
  '#06B6D4', // Cyan
];

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({
  selectedNode,
  selectedEdge,
  onUpdateNodeData,
  onUpdateEdgeData,
  onDeleteNode,
  onDeleteEdge,
  onDuplicateNode,
  onClose,
  totalNodes,
  totalEdges,
}) => {
  // If nothing selected, show diagram statistics and tips
  if (!selectedNode && !selectedEdge) {
    return (
      <aside
        style={{
          width: 280,
          background: '#121226',
          borderLeft: '1px solid rgba(255,255,255,0.08)',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
          flexShrink: 0,
          zIndex: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#A78BFA' }}>
          <Info size={16} />
          <span style={{ fontSize: 13, fontWeight: 700 }}>Diagram Inspector</span>
        </div>

        <div
          style={{
            padding: '12px',
            borderRadius: 8,
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 600, color: '#64748B', marginBottom: 8, textTransform: 'uppercase' }}>
            Canvas Overview
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <span style={{ fontSize: 12, color: '#94A3B8' }}>Total Nodes:</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#F1F5F9' }}>{totalNodes}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12, color: '#94A3B8' }}>Total Connections:</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#F1F5F9' }}>{totalEdges}</span>
          </div>
        </div>

        <div
          style={{
            padding: '12px',
            borderRadius: 8,
            background: 'rgba(124,58,237,0.08)',
            border: '1px solid rgba(124,58,237,0.2)',
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 700, color: '#A78BFA', marginBottom: 6 }}>
            Interactive Shortcuts
          </div>
          <ul style={{ fontSize: 11, color: '#CBD5E1', lineHeight: 1.6, paddingLeft: 16 }}>
            <li>Drag & drop shapes from the sidebar</li>
            <li>Connect nodes by dragging handle dots</li>
            <li>Click any node or edge to edit styles</li>
            <li>Backspace / Delete to remove selected</li>
            <li>Mouse wheel to zoom, drag background to pan</li>
          </ul>
        </div>
      </aside>
    );
  }

  // Node Selected
  if (selectedNode) {
    const data = selectedNode.data || {};
    const label = (data.name as string) || (data.label as string) || '';
    const subtext = (data.subtext as string) || '';
    const color = (data.color as string) || '#8B5CF6';
    const isUml = selectedNode.type === 'umlClass';
    const attributes = (data.attributes as string[]) || [];
    const methods = (data.methods as string[]) || [];

    return (
      <aside
        style={{
          width: 300,
          background: '#121226',
          borderLeft: '1px solid rgba(255,255,255,0.08)',
          padding: '14px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          flexShrink: 0,
          overflowY: 'auto',
          zIndex: 20,
        }}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#F1F5F9' }}>
            <Sliders size={16} color="#A78BFA" />
            <span style={{ fontSize: 13, fontWeight: 700 }}>Node Properties</span>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', color: '#64748B', cursor: 'pointer' }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Node Label */}
        <div>
          <label style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', display: 'block', marginBottom: 4 }}>
            Label / Name
          </label>
          <input
            type="text"
            value={label}
            onChange={(e) => {
              if (selectedNode.type === 'umlClass' || selectedNode.type === 'cloudService') {
                onUpdateNodeData(selectedNode.id, { name: e.target.value });
              } else {
                onUpdateNodeData(selectedNode.id, { label: e.target.value });
              }
            }}
            style={{
              width: '100%',
              padding: '7px 10px',
              borderRadius: 6,
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#F1F5F9',
              fontSize: 12,
              outline: 'none',
            }}
          />
        </div>

        {/* Subtext */}
        {!isUml && selectedNode.type !== 'noteNode' && (
          <div>
            <label style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', display: 'block', marginBottom: 4 }}>
              Description / Tech Stack
            </label>
            <input
              type="text"
              value={subtext}
              onChange={(e) => onUpdateNodeData(selectedNode.id, { subtext: e.target.value })}
              style={{
                width: '100%',
                padding: '7px 10px',
                borderRadius: 6,
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#F1F5F9',
                fontSize: 12,
                outline: 'none',
              }}
            />
          </div>
        )}

        {/* Color Palette Swatches */}
        <div>
          <label style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', display: 'block', marginBottom: 6 }}>
            Theme Accent Color
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {COLOR_SWATCHES.map((swatch) => (
              <button
                key={swatch}
                onClick={() => onUpdateNodeData(selectedNode.id, { color: swatch })}
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 4,
                  background: swatch,
                  border: color === swatch ? '2px solid #FFFFFF' : 'none',
                  cursor: 'pointer',
                  boxShadow: color === swatch ? `0 0 8px ${swatch}` : 'none',
                }}
              />
            ))}
          </div>
        </div>

        {/* UML Attributes & Methods */}
        {isUml && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <label style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8' }}>Attributes</label>
                <button
                  onClick={() =>
                    onUpdateNodeData(selectedNode.id, {
                      attributes: [...attributes, '- newAttr: string'],
                    })
                  }
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 3,
                    padding: '2px 6px',
                    borderRadius: 4,
                    background: 'rgba(255,255,255,0.08)',
                    border: 'none',
                    color: '#CBD5E1',
                    fontSize: 10,
                    cursor: 'pointer',
                  }}
                >
                  <Plus size={11} /> Add
                </button>
              </div>
              <textarea
                rows={3}
                value={attributes.join('\n')}
                onChange={(e) =>
                  onUpdateNodeData(selectedNode.id, {
                    attributes: e.target.value.split('\n'),
                  })
                }
                style={{
                  width: '100%',
                  padding: '6px',
                  borderRadius: 6,
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: '#CBD5E1',
                  fontSize: 11,
                  fontFamily: 'monospace',
                  outline: 'none',
                  resize: 'vertical',
                }}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                <label style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8' }}>Methods</label>
                <button
                  onClick={() =>
                    onUpdateNodeData(selectedNode.id, {
                      methods: [...methods, '+ newMethod(): void'],
                    })
                  }
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 3,
                    padding: '2px 6px',
                    borderRadius: 4,
                    background: 'rgba(255,255,255,0.08)',
                    border: 'none',
                    color: '#CBD5E1',
                    fontSize: 10,
                    cursor: 'pointer',
                  }}
                >
                  <Plus size={11} /> Add
                </button>
              </div>
              <textarea
                rows={3}
                value={methods.join('\n')}
                onChange={(e) =>
                  onUpdateNodeData(selectedNode.id, {
                    methods: e.target.value.split('\n'),
                  })
                }
                style={{
                  width: '100%',
                  padding: '6px',
                  borderRadius: 6,
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: '#CBD5E1',
                  fontSize: 11,
                  fontFamily: 'monospace',
                  outline: 'none',
                  resize: 'vertical',
                }}
              />
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <button
            onClick={() => onDuplicateNode(selectedNode)}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              padding: '7px 10px',
              borderRadius: 6,
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#F1F5F9',
              fontSize: 11,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <Copy size={13} />
            <span>Duplicate</span>
          </button>

          <button
            onClick={() => onDeleteNode(selectedNode.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              padding: '7px 12px',
              borderRadius: 6,
              background: 'rgba(239,68,68,0.1)',
              border: '1px solid rgba(239,68,68,0.3)',
              color: '#EF4444',
              fontSize: 11,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <Trash2 size={13} />
            <span>Delete</span>
          </button>
        </div>
      </aside>
    );
  }

  // Edge Selected
  if (!selectedEdge) return null;

  return (
    <aside
      style={{
        width: 280,
        background: '#121226',
        borderLeft: '1px solid rgba(255,255,255,0.08)',
        padding: '14px',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        flexShrink: 0,
        zIndex: 20,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#F1F5F9' }}>
          <Activity size={16} color="#A78BFA" />
          <span style={{ fontSize: 13, fontWeight: 700 }}>Connection Properties</span>
        </div>
        <button
          onClick={onClose}
          style={{ background: 'transparent', border: 'none', color: '#64748B', cursor: 'pointer' }}
        >
          <X size={16} />
        </button>
      </div>

      <div>
        <label style={{ fontSize: 11, fontWeight: 600, color: '#94A3B8', display: 'block', marginBottom: 4 }}>
          Label (e.g. HTTPS, PubSub, 1..*)
        </label>
        <input
          type="text"
          value={(selectedEdge.label as string) || ''}
          onChange={(e) => onUpdateEdgeData(selectedEdge.id, { label: e.target.value })}
          style={{
            width: '100%',
            padding: '7px 10px',
            borderRadius: 6,
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            color: '#F1F5F9',
            fontSize: 12,
            outline: 'none',
          }}
          placeholder="e.g. gRPC / REST"
        />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 12, color: '#CBD5E1' }}>Animated Pulse</span>
        <input
          type="checkbox"
          checked={Boolean(selectedEdge.animated)}
          onChange={(e) => onUpdateEdgeData(selectedEdge.id, { animated: e.target.checked })}
          style={{ cursor: 'pointer', width: 16, height: 16 }}
        />
      </div>

      <button
        onClick={() => onDeleteEdge(selectedEdge.id)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 6,
          padding: '8px 12px',
          borderRadius: 6,
          background: 'rgba(239,68,68,0.1)',
          border: '1px solid rgba(239,68,68,0.3)',
          color: '#EF4444',
          fontSize: 12,
          fontWeight: 600,
          cursor: 'pointer',
          marginTop: 10,
        }}
      >
        <Trash2 size={14} />
        <span>Delete Connection</span>
      </button>
    </aside>
  );
};
