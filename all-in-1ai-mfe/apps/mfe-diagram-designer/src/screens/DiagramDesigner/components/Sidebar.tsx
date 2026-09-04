import React, { useState } from 'react';
import {
  Server, Cloud, Network, Layers, GitBranch,
  BoxSelect, LayoutTemplate, Search, Plus, Sparkles
} from 'lucide-react';
import { CLOUD_SERVICES, CloudServiceDef } from '../data/cloudIcons';
import { UML_SHAPES, UmlClassDef } from '../data/umlShapes';
import { INFRA_SHAPES, InfraShapeDef } from '../data/infraShapes';
import { DESIGN_PATTERNS } from '../data/designPatterns';
import { DIAGRAM_TEMPLATES, DiagramTemplate } from '../data/templates';

interface SidebarProps {
  onLoadTemplate: (template: DiagramTemplate) => void;
  onAddNode: (type: string, data: Record<string, any>) => void;
}

type TabType = 'infra' | 'cloud' | 'uml' | 'patterns' | 'mindmap' | 'containers' | 'templates';

export const Sidebar: React.FC<SidebarProps> = ({ onLoadTemplate, onAddNode }) => {
  const [activeTab, setActiveTab] = useState<TabType>('infra');
  const [cloudFilter, setCloudFilter] = useState<'all' | 'aws' | 'gcp' | 'azure' | 'devops'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const handleDragStart = (event: React.DragEvent, nodeType: string, data: Record<string, any>) => {
    event.dataTransfer.setData('application/reactflow-type', nodeType);
    event.dataTransfer.setData('application/reactflow-data', JSON.stringify(data));
    event.dataTransfer.effectAllowed = 'move';
  };

  const filteredCloudServices = CLOUD_SERVICES.filter((item) => {
    const matchesFilter = cloudFilter === 'all' || item.provider === cloudFilter;
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const filteredInfra = INFRA_SHAPES.filter((item) =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredUml = UML_SHAPES.filter((item) =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <aside
      style={{
        width: 300,
        height: '100%',
        background: '#121226',
        borderRight: '1px solid rgba(255,255,255,0.08)',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
        zIndex: 20,
      }}
    >
      {/* Search Input */}
      <div style={{ padding: '12px 14px 8px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '7px 10px',
            borderRadius: 8,
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <Search size={14} color="#64748B" />
          <input
            type="text"
            placeholder="Search components & icons..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              background: 'transparent',
              border: 'none',
              outline: 'none',
              fontSize: 12,
              color: '#F1F5F9',
              width: '100%',
            }}
          />
        </div>
      </div>

      {/* Category Tabs */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 4,
          padding: '4px 10px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        <button
          onClick={() => setActiveTab('infra')}
          style={{
            padding: '6px 4px',
            borderRadius: 6,
            border: 'none',
            fontSize: 10,
            fontWeight: 600,
            background: activeTab === 'infra' ? '#7C3AED' : 'transparent',
            color: activeTab === 'infra' ? '#fff' : '#94A3B8',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Server size={14} />
          <span>System</span>
        </button>

        <button
          onClick={() => setActiveTab('cloud')}
          style={{
            padding: '6px 4px',
            borderRadius: 6,
            border: 'none',
            fontSize: 10,
            fontWeight: 600,
            background: activeTab === 'cloud' ? '#7C3AED' : 'transparent',
            color: activeTab === 'cloud' ? '#fff' : '#94A3B8',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Cloud size={14} />
          <span>Cloud</span>
        </button>

        <button
          onClick={() => setActiveTab('uml')}
          style={{
            padding: '6px 4px',
            borderRadius: 6,
            border: 'none',
            fontSize: 10,
            fontWeight: 600,
            background: activeTab === 'uml' ? '#7C3AED' : 'transparent',
            color: activeTab === 'uml' ? '#fff' : '#94A3B8',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Layers size={14} />
          <span>UML</span>
        </button>

        <button
          onClick={() => setActiveTab('templates')}
          style={{
            padding: '6px 4px',
            borderRadius: 6,
            border: 'none',
            fontSize: 10,
            fontWeight: 600,
            background: activeTab === 'templates' ? '#7C3AED' : 'transparent',
            color: activeTab === 'templates' ? '#fff' : '#94A3B8',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <LayoutTemplate size={14} />
          <span>Templates</span>
        </button>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 4,
          padding: '4px 10px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        <button
          onClick={() => setActiveTab('mindmap')}
          style={{
            padding: '5px 4px',
            borderRadius: 6,
            border: 'none',
            fontSize: 10,
            fontWeight: 600,
            background: activeTab === 'mindmap' ? '#8B5CF6' : 'transparent',
            color: activeTab === 'mindmap' ? '#fff' : '#94A3B8',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
          }}
        >
          <GitBranch size={13} />
          <span>Mindmap</span>
        </button>

        <button
          onClick={() => setActiveTab('patterns')}
          style={{
            padding: '5px 4px',
            borderRadius: 6,
            border: 'none',
            fontSize: 10,
            fontWeight: 600,
            background: activeTab === 'patterns' ? '#8B5CF6' : 'transparent',
            color: activeTab === 'patterns' ? '#fff' : '#94A3B8',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
          }}
        >
          <Network size={13} />
          <span>Patterns</span>
        </button>

        <button
          onClick={() => setActiveTab('containers')}
          style={{
            padding: '5px 4px',
            borderRadius: 6,
            border: 'none',
            fontSize: 10,
            fontWeight: 600,
            background: activeTab === 'containers' ? '#8B5CF6' : 'transparent',
            color: activeTab === 'containers' ? '#fff' : '#94A3B8',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
          }}
        >
          <BoxSelect size={13} />
          <span>Boundary</span>
        </button>
      </div>

      {/* Content scroll container */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 14px' }}>
        {/* ─── SYSTEM DESIGN TAB ─── */}
        {activeTab === 'infra' && (
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', marginBottom: 10, letterSpacing: '0.05em' }}>
              System Architecture (Drag to canvas)
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {filteredInfra.map((item) => (
                <div
                  key={item.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, 'infraNode', item.defaultData)}
                  onClick={() => onAddNode('infraNode', item.defaultData)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '8px 10px',
                    borderRadius: 8,
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    cursor: 'grab',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.07)';
                    e.currentTarget.style.borderColor = item.color;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
                  }}
                >
                  <div
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: 6,
                      background: item.bgColor,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: item.color,
                      flexShrink: 0,
                    }}
                  >
                    <Server size={16} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#F1F5F9' }}>{item.name}</div>
                    <div style={{ fontSize: 10, color: '#64748B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.description}
                    </div>
                  </div>
                  <Plus size={14} color="#64748B" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ─── CLOUD TAB ─── */}
        {activeTab === 'cloud' && (
          <div>
            {/* Sub filter */}
            <div style={{ display: 'flex', gap: 4, marginBottom: 12 }}>
              {(['all', 'aws', 'gcp', 'azure', 'devops'] as const).map((prov) => (
                <button
                  key={prov}
                  onClick={() => setCloudFilter(prov)}
                  style={{
                    flex: 1,
                    padding: '4px 2px',
                    borderRadius: 6,
                    border: 'none',
                    fontSize: 10,
                    fontWeight: 700,
                    background: cloudFilter === prov ? '#FF9900' : 'rgba(255,255,255,0.05)',
                    color: cloudFilter === prov ? '#000' : '#94A3B8',
                    cursor: 'pointer',
                    textTransform: 'uppercase',
                  }}
                >
                  {prov}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {filteredCloudServices.map((service) => (
                <div
                  key={service.id}
                  draggable
                  onDragStart={(e) =>
                    handleDragStart(e, 'cloudService', {
                      serviceId: service.id,
                      name: service.name,
                      provider: service.provider,
                      badge: service.badge,
                      color: service.color,
                      bgColor: service.bgColor,
                      subtext: service.description,
                    })
                  }
                  onClick={() =>
                    onAddNode('cloudService', {
                      serviceId: service.id,
                      name: service.name,
                      provider: service.provider,
                      badge: service.badge,
                      color: service.color,
                      bgColor: service.bgColor,
                      subtext: service.description,
                    })
                  }
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '8px 10px',
                    borderRadius: 8,
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    cursor: 'grab',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.07)';
                    e.currentTarget.style.borderColor = service.color;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
                  }}
                >
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 6,
                      background: service.bgColor,
                      border: `1px solid ${service.color}44`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {service.iconSvg}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 12, fontWeight: 600, color: '#F1F5F9' }}>{service.name}</span>
                      <span
                        style={{
                          fontSize: 8,
                          fontWeight: 700,
                          padding: '1px 4px',
                          borderRadius: 3,
                          background: `${service.color}22`,
                          color: service.color,
                        }}
                      >
                        {service.badge}
                      </span>
                    </div>
                    <div style={{ fontSize: 10, color: '#64748B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {service.description}
                    </div>
                  </div>
                  <Plus size={14} color="#64748B" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ─── UML TAB ─── */}
        {activeTab === 'uml' && (
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', marginBottom: 10, letterSpacing: '0.05em' }}>
              UML Class & Sequence Models
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {filteredUml.map((item) => (
                <div
                  key={item.id}
                  draggable
                  onDragStart={(e) =>
                    handleDragStart(e, 'umlClass', {
                      name: item.name,
                      stereotype: item.stereotype,
                      type: item.type,
                      attributes: item.attributes,
                      methods: item.methods,
                      color: item.color,
                      bgColor: item.bgColor,
                    })
                  }
                  onClick={() =>
                    onAddNode('umlClass', {
                      name: item.name,
                      stereotype: item.stereotype,
                      type: item.type,
                      attributes: item.attributes,
                      methods: item.methods,
                      color: item.color,
                      bgColor: item.bgColor,
                    })
                  }
                  style={{
                    padding: '10px',
                    borderRadius: 8,
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    cursor: 'grab',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.07)';
                    e.currentTarget.style.borderColor = item.color;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: item.color }}>{item.name}</span>
                    <span style={{ fontSize: 9, fontStyle: 'italic', color: '#94A3B8' }}>{item.stereotype || item.type}</span>
                  </div>
                  <div style={{ fontSize: 10, color: '#64748B' }}>{item.description}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ─── MINDMAP TAB ─── */}
        {activeTab === 'mindmap' && (
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', marginBottom: 10, letterSpacing: '0.05em' }}>
              Mindmap Elements
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { label: 'Central Core Topic', color: '#7C3AED', isRoot: true, subtext: 'Root subject' },
                { label: 'Primary Idea Branch', color: '#38BDF8', isRoot: false, subtext: 'Level 1 category' },
                { label: 'Sub-Topic / Detail', color: '#34D399', isRoot: false, subtext: 'Level 2 item' },
                { label: 'Action Item / Note', color: '#F59E0B', isRoot: false, subtext: 'Task or detail' },
              ].map((m, idx) => (
                <div
                  key={idx}
                  draggable
                  onDragStart={(e) => handleDragStart(e, 'mindmapNode', m)}
                  onClick={() => onAddNode('mindmapNode', m)}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 12,
                    background: `${m.color}15`,
                    border: `1px solid ${m.color}44`,
                    cursor: 'grab',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: '#fff' }}>{m.label}</div>
                    <div style={{ fontSize: 10, color: '#94A3B8' }}>{m.subtext}</div>
                  </div>
                  <Plus size={14} color={m.color} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ─── PATTERNS TAB ─── */}
        {activeTab === 'patterns' && (
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', marginBottom: 10, letterSpacing: '0.05em' }}>
              Design Patterns (Architecture)
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {DESIGN_PATTERNS.map((p) => (
                <div
                  key={p.id}
                  style={{
                    padding: '10px',
                    borderRadius: 8,
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.06)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 12, fontWeight: 700, color: '#F1F5F9' }}>{p.name}</span>
                    <span style={{ fontSize: 9, padding: '1px 5px', borderRadius: 4, background: '#8B5CF622', color: '#A78BFA' }}>
                      {p.category}
                    </span>
                  </div>
                  <div style={{ fontSize: 10, color: '#94A3B8', lineHeight: 1.4, marginBottom: 6 }}>
                    {p.description}
                  </div>
                  <div style={{ fontSize: 9, color: '#64748B' }}>
                    Participants: {p.participants.join(', ')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ─── CONTAINERS & BOUNDARIES TAB ─── */}
        {activeTab === 'containers' && (
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', marginBottom: 10, letterSpacing: '0.05em' }}>
              Containers, Boundaries & Notes
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { label: 'AWS VPC / Network Boundary', color: '#FF9900', strokeStyle: 'dashed', type: 'groupNode' },
                { label: 'Private / Public Subnet', color: '#3B82F6', strokeStyle: 'dashed', type: 'groupNode' },
                { label: 'Kubernetes Namespace', color: '#326CE5', strokeStyle: 'dashed', type: 'groupNode' },
                { label: 'Security Perimeter / DMZ', color: '#EF4444', strokeStyle: 'dashed', type: 'groupNode' },
                { label: 'Architecture Note / ADR', color: '#FBBF24', type: 'noteNode', text: 'Decision: Use Redis for low-latency session caching with 1-hour TTL.' },
              ].map((c, idx) => (
                <div
                  key={idx}
                  draggable
                  onDragStart={(e) => handleDragStart(e, c.type, c)}
                  onClick={() => onAddNode(c.type, c)}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 8,
                    background: `${c.color}11`,
                    border: `1px solid ${c.color}44`,
                    cursor: 'grab',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#F1F5F9' }}>{c.label}</div>
                  <Plus size={14} color={c.color} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ─── TEMPLATES TAB ─── */}
        {activeTab === 'templates' && (
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', textTransform: 'uppercase', marginBottom: 10, letterSpacing: '0.05em' }}>
              Ready-to-Load Architectures
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {DIAGRAM_TEMPLATES.map((tpl) => (
                <div
                  key={tpl.id}
                  onClick={() => onLoadTemplate(tpl)}
                  style={{
                    padding: '12px',
                    borderRadius: 10,
                    background: 'linear-gradient(145deg, #1A1A32 0%, #141428 100%)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#7C3AED';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#F1F5F9' }}>{tpl.name}</div>
                    <span style={{ fontSize: 9, padding: '2px 6px', borderRadius: 4, background: '#7C3AED33', color: '#A78BFA' }}>
                      {tpl.category}
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: '#94A3B8', lineHeight: 1.4, marginBottom: 8 }}>
                    {tpl.description}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#7C3AED', fontWeight: 600 }}>
                    <Sparkles size={12} />
                    <span>Load Template ({tpl.nodes.length} nodes)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
