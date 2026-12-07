import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Node,
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  useReactFlow,
  MarkerType,
} from '@xyflow/react';
import { toPng } from 'html-to-image';
import { toast } from 'react-toastify';

import { CloudServiceNode } from './components/nodes/CloudServiceNode';
import { UmlClassNode } from './components/nodes/UmlClassNode';
import { InfraNode } from './components/nodes/InfraNode';
import { MindmapNode } from './components/nodes/MindmapNode';
import { GroupNode } from './components/nodes/GroupNode';
import { NoteNode } from './components/nodes/NoteNode';
import { CustomEdge } from './components/edges/CustomEdge';

import { MermaidSourceModal } from './components/MermaidSourceModal';
import { mermaidEscape, buildMermaidSource } from './utils/mermaidExport';
import { Toolbar } from './components/Toolbar';
import { Sidebar } from './components/Sidebar';
import { PropertiesPanel } from './components/PropertiesPanel';

import { DIAGRAM_TEMPLATES, DiagramTemplate } from './data/templates';
import { getLayoutedElements, LayoutDirection } from './utils/layoutEngine';
import { consumePendingHandoff, HANDOFF_EVENT_NAME, HandoffPayload } from '@ai/shared-editor-core';

const NODE_TYPES = {
  cloudService: CloudServiceNode,
  umlClass: UmlClassNode,
  infraNode: InfraNode,
  mindmapNode: MindmapNode,
  groupNode: GroupNode,
  noteNode: NoteNode,
};

const EDGE_TYPES = {
  custom: CustomEdge,
};

const DEFAULT_TEMPLATE = DIAGRAM_TEMPLATES[0]; // AWS High-Availability
const STORAGE_KEY = 'ai_diagram_designer_state';

const getInitialNodes = (): Node[] => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.nodes?.length) return parsed.nodes;
    }
  } catch (e) {
    console.error(e);
  }
  return DEFAULT_TEMPLATE.nodes;
};

const getInitialEdges = (): Edge[] => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.edges) return parsed.edges;
    }
  } catch (e) {
    console.error(e);
  }
  return DEFAULT_TEMPLATE.edges;
};

const DiagramDesignerCanvas: React.FC = () => {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition, fitView, zoomIn, zoomOut } = useReactFlow();

  // Load initial from localStorage or default template
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>(getInitialNodes());
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(getInitialEdges());

  const [diagramTitle, setDiagramTitle] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.title) return parsed.title;
      }
    } catch (e) {}
    return DEFAULT_TEMPLATE.name;
  });

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);

  useEffect(() => {
    const applyCopilot = (payload: HandoffPayload | null) => {
      if (!payload || payload.targetStudio !== 'diagrams' || payload.type !== 'copilot') return;
      const res = payload.data?.result;
      if (!res?.nodes?.length) return;
      const layouted = getLayoutedElements(res.nodes, res.edges || [], 'LR');
      if (res.title) setDiagramTitle(res.title);
      setNodes(layouted.nodes);
      setEdges(layouted.edges);
      toast.success(`AI Copilot generated "${res.title || 'Architecture Diagram'}"!`);
      setTimeout(() => fitView({ padding: 0.2 }), 120);
    };

    applyCopilot(consumePendingHandoff('diagrams'));

    const onHandoff = (e: Event) => {
      const detail = (e as CustomEvent<HandoffPayload>).detail;
      if (detail?.targetStudio === 'diagrams') {
        applyCopilot(consumePendingHandoff('diagrams') || detail);
      }
    };
    window.addEventListener(HANDOFF_EVENT_NAME, onHandoff);
    return () => window.removeEventListener(HANDOFF_EVENT_NAME, onHandoff);
  }, [setNodes, setEdges, fitView]);

  // Mermaid modal state
  const [mermaidOpen, setMermaidOpen] = useState(false);
  const [mermaidChart, setMermaidChart] = useState<string>('');

  // Undo / Redo history stacks
  const [history, setHistory] = useState<Array<{ nodes: Node[]; edges: Edge[] }>>([]);
  const [redoStack, setRedoStack] = useState<Array<{ nodes: Node[]; edges: Edge[] }>>([]);

  const pushHistory = useCallback((currentNodes: Node[], currentEdges: Edge[]) => {
    setHistory((prev) => [...prev.slice(-20), { nodes: currentNodes, edges: currentEdges }]);
    setRedoStack([]);
  }, []);

  // Save to localStorage automatically on state change
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ title: diagramTitle, nodes, edges })
      );
    } catch (e) {
      console.error('Failed to save diagram to localStorage', e);
    }
  }, [diagramTitle, nodes, edges]);

  // Connect handler
  const onConnect = useCallback(
    (params: Connection) => {
      pushHistory(nodes, edges);
      const newEdge: Edge = {
        ...params,
        id: `e_${params.source}_${params.target}_${Date.now()}`,
        type: 'custom',
        animated: true,
        markerEnd: { type: MarkerType.ArrowClosed, color: '#A78BFA' },
      };
      setEdges((eds) => addEdge(newEdge, eds));
      toast.success('Connection created', { autoClose: 1200 });
    },
    [nodes, edges, pushHistory, setEdges]
  );

  // Drag over canvas
  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  // Drop component from sidebar onto canvas
  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const nodeType = event.dataTransfer.getData('application/reactflow-type');
      const rawData = event.dataTransfer.getData('application/reactflow-data');

      if (!nodeType) return;

      let data: Record<string, any> = {};
      try {
        data = JSON.parse(rawData);
      } catch (e) {
        data = { label: 'New Element' };
      }

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      pushHistory(nodes, edges);

      const newNode: Node = {
        id: `node_${Date.now()}`,
        type: nodeType,
        position,
        data,
      };

      setNodes((nds) => [...nds, newNode]);
      setSelectedNodeId(newNode.id);
      setSelectedEdgeId(null);
      toast.info(`Added ${data.name || data.label || 'component'}`, { autoClose: 1500 });
    },
    [nodes, edges, pushHistory, screenToFlowPosition, setNodes]
  );

  // Add node via click
  const handleAddNode = useCallback(
    (type: string, data: Record<string, any>) => {
      pushHistory(nodes, edges);
      const newNode: Node = {
        id: `node_${Date.now()}`,
        type,
        position: { x: 350 + Math.random() * 80, y: 200 + Math.random() * 80 },
        data,
      };
      setNodes((nds) => [...nds, newNode]);
      setSelectedNodeId(newNode.id);
      setSelectedEdgeId(null);
      toast.info(`Added ${data.name || data.label || 'component'}`, { autoClose: 1500 });
    },
    [nodes, edges, pushHistory, setNodes]
  );

  // Selection events
  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNodeId(node.id);
    setSelectedEdgeId(null);
  }, []);

  const onEdgeClick = useCallback((_: React.MouseEvent, edge: Edge) => {
    setSelectedEdgeId(edge.id);
    setSelectedNodeId(null);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
    setSelectedEdgeId(null);
  }, []);

  // Update node data from PropertiesPanel
  const handleUpdateNodeData = useCallback(
    (nodeId: string, newData: Record<string, any>) => {
      setNodes((nds) =>
        nds.map((node) => {
          if (node.id === nodeId) {
            return { ...node, data: { ...node.data, ...newData } };
          }
          return node;
        })
      );
    },
    [setNodes]
  );

  // Update edge data from PropertiesPanel
  const handleUpdateEdgeData = useCallback(
    (edgeId: string, newProps: Partial<Edge>) => {
      setEdges((eds) =>
        eds.map((edge) => {
          if (edge.id === edgeId) {
            return { ...edge, ...newProps };
          }
          return edge;
        })
      );
    },
    [setEdges]
  );

  // Delete node
  const handleDeleteNode = useCallback(
    (nodeId: string) => {
      pushHistory(nodes, edges);
      setNodes((nds) => nds.filter((n) => n.id !== nodeId));
      setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId));
      setSelectedNodeId(null);
      toast.info('Node deleted');
    },
    [nodes, edges, pushHistory, setNodes, setEdges]
  );

  // Delete edge
  const handleDeleteEdge = useCallback(
    (edgeId: string) => {
      pushHistory(nodes, edges);
      setEdges((eds) => eds.filter((e) => e.id !== edgeId));
      setSelectedEdgeId(null);
      toast.info('Connection deleted');
    },
    [nodes, edges, pushHistory, setEdges]
  );

  // Duplicate node
  const handleDuplicateNode = useCallback(
    (node: Node) => {
      pushHistory(nodes, edges);
      const clone: Node = {
        ...node,
        id: `node_${Date.now()}`,
        position: { x: node.position.x + 40, y: node.position.y + 40 },
        selected: false,
      };
      setNodes((nds) => [...nds, clone]);
      setSelectedNodeId(clone.id);
      toast.success('Node duplicated');
    },
    [nodes, edges, pushHistory, setNodes]
  );

  // Load template
  const handleLoadTemplate = useCallback(
    (tpl: DiagramTemplate) => {
      pushHistory(nodes, edges);
      setDiagramTitle(tpl.name);
      setNodes(tpl.nodes);
      setEdges(tpl.edges);
      setSelectedNodeId(null);
      setSelectedEdgeId(null);
      toast.success(`Loaded template: ${tpl.name}`);
      setTimeout(() => fitView({ padding: 0.2 }), 80);
    },
    [nodes, edges, pushHistory, setNodes, setEdges, fitView]
  );

  // Auto layout
  const handleAutoLayout = useCallback(
    (direction: LayoutDirection) => {
      pushHistory(nodes, edges);
      const layouted = getLayoutedElements(nodes, edges, direction);
      setNodes([...layouted.nodes]);
      setEdges([...layouted.edges]);
      toast.info(`Arranged layout (${direction})`);
      setTimeout(() => fitView({ padding: 0.2 }), 50);
    },
    [nodes, edges, pushHistory, setNodes, setEdges, fitView]
  );

  // Undo / Redo
  const handleUndo = useCallback(() => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setRedoStack((prev) => [...prev, { nodes, edges }]);
    setHistory((prev) => prev.slice(0, prev.length - 1));
    setNodes(previous.nodes);
    setEdges(previous.edges);
    toast.info('Undo');
  }, [history, nodes, edges, setNodes, setEdges]);

  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setHistory((prev) => [...prev, { nodes, edges }]);
    setRedoStack((prev) => prev.slice(0, prev.length - 1));
    setNodes(next.nodes);
    setEdges(next.edges);
    toast.info('Redo');
  }, [redoStack, nodes, edges, setNodes, setEdges]);

  // Clear canvas
  const handleClear = useCallback(() => {
    if (window.confirm('Are you sure you want to clear the entire diagram?')) {
      pushHistory(nodes, edges);
      setNodes([]);
      setEdges([]);
      setSelectedNodeId(null);
      setSelectedEdgeId(null);
      toast.warn('Canvas cleared');
    }
  }, [nodes, edges, pushHistory, setNodes, setEdges]);

  // Copy diagram to Mermaid
  const handleCopyMermaid = useCallback(() => {
    const chart = buildMermaidSource({ nodes, edges, title: diagramTitle });
    const escaped = mermaidEscape(chart);
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(escaped).then(() => {
        toast.success('Diagram copied to clipboard as Mermaid source!');
      }).catch(() => {
        // Fallback
        const ta = document.createElement('textarea');
        ta.value = escaped;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        toast.success('Diagram copied to clipboard!');
      });
    } else {
      const ta = document.createElement('textarea');
      ta.value = escaped;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      toast.success('Diagram copied to clipboard!');
    }
  }, [nodes, edges, diagramTitle]);

  // Export to PNG
  const handleExportPng = useCallback(() => {
    const el = document.querySelector('.react-flow__viewport') as HTMLElement;
    if (!el) return;

    toast.info('Generating high-resolution PNG...');
    toPng(el, {
      backgroundColor: '#0F0F1A',
      quality: 1,
      pixelRatio: 2,
    })
      .then((dataUrl) => {
        const link = document.createElement('a');
        link.download = `${diagramTitle.replace(/\s+/g, '_').toLowerCase()}.png`;
        link.href = dataUrl;
        link.click();
        toast.success('Diagram exported to PNG!');
      })
      .catch((err) => {
        console.error('PNG export failed', err);
        toast.error('Failed to export PNG');
      });
  }, [diagramTitle]);

  // Export to JSON
  const handleExportJson = useCallback(() => {
    const data = JSON.stringify({ title: diagramTitle, nodes, edges }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `${diagramTitle.replace(/\s+/g, '_').toLowerCase()}.json`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Diagram exported to JSON!');
  }, [diagramTitle, nodes, edges]);

  // Open Mermaid source modal
  const handleOpenMermaidSource = useCallback(() => {
    const chart = buildMermaidSource({ nodes, edges, title: diagramTitle });
    setMermaidChart(chart);
    setMermaidOpen(true);
  }, [nodes, edges, diagramTitle]);

  // Import JSON
  const handleImportJson = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const parsed = JSON.parse(content);
          if (parsed.nodes && parsed.edges) {
            pushHistory(nodes, edges);
            if (parsed.title) setDiagramTitle(parsed.title);
            setNodes(parsed.nodes);
            setEdges(parsed.edges);
            toast.success('Diagram imported successfully!');
            setTimeout(() => fitView({ padding: 0.2 }), 100);
          } else {
            toast.error('Invalid diagram file format');
          }
        } catch (err) {
          toast.error('Failed to parse diagram JSON');
        }
      };
      reader.readAsText(file);
    },
    [nodes, edges, pushHistory, setNodes, setEdges, fitView]
  );

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) || null;
  const selectedEdge = edges.find((e) => e.id === selectedEdgeId) || null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', overflow: 'hidden' }}>
      {/* Top Toolbar */}
      <Toolbar
        diagramTitle={diagramTitle}
        onTitleChange={setDiagramTitle}
        onZoomIn={() => zoomIn()}
        onZoomOut={() => zoomOut()}
        onFitView={() => fitView({ padding: 0.2 })}
        onUndo={handleUndo}
        onRedo={handleRedo}
        canUndo={history.length > 0}
        canRedo={redoStack.length > 0}
        onAutoLayout={handleAutoLayout}
        onClear={handleClear}
        onExportPng={handleExportPng}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        onCopyMermaid={handleCopyMermaid}
        onOpenMermaidSource={handleOpenMermaidSource}
      />

      {/* Mermaid preview modal */}
      {mermaidOpen && (
        <MermaidSourceModal
          open={mermaidOpen}
          onClose={() => setMermaidOpen(false)}
          chart={mermaidChart}
          title={diagramTitle}
          onCopy={() => {
            handleCopyMermaid();
            setMermaidOpen(false);
          }}
        />
      )}

      {/* Main Workspace (Sidebar + Canvas + PropertiesPanel) */}
      <div style={{ display: 'flex', flex: 1, minHeight: 0, position: 'relative' }}>
        {/* Left Component Palette */}
        <Sidebar onLoadTemplate={handleLoadTemplate} onAddNode={handleAddNode} />

        {/* Center Infinite Flow Canvas */}
        <div ref={reactFlowWrapper} style={{ flex: 1, height: '100%', position: 'relative', background: '#0F0F1A' }}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onNodeClick={onNodeClick}
            onEdgeClick={onEdgeClick}
            onPaneClick={onPaneClick}
            nodeTypes={NODE_TYPES}
            edgeTypes={EDGE_TYPES}
            defaultEdgeOptions={{
              type: 'custom',
              animated: true,
              markerEnd: { type: MarkerType.ArrowClosed, color: '#A78BFA' },
            }}
            fitView
            snapToGrid
            snapGrid={[15, 15]}
            style={{ background: '#0F0F1A' }}
          >
            <Background variant={BackgroundVariant.Dots} gap={22} size={1.2} color="#262642" />
            <Controls position="bottom-left" style={{ background: '#121226', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fill: '#E2E8F0' }} />
            <MiniMap
              position="bottom-right"
              nodeColor={(n) => (n.data?.color as string) || '#8B5CF6'}
              maskColor="rgba(15, 15, 26, 0.75)"
              style={{
                background: '#121226',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 8,
                width: 140,
                height: 95,
              }}
            />
          </ReactFlow>
        </div>

        {/* Right Properties Panel */}
        <PropertiesPanel
          selectedNode={selectedNode}
          selectedEdge={selectedEdge}
          onUpdateNodeData={handleUpdateNodeData}
          onUpdateEdgeData={handleUpdateEdgeData}
          onDeleteNode={handleDeleteNode}
          onDeleteEdge={handleDeleteEdge}
          onDuplicateNode={handleDuplicateNode}
          onClose={() => {
            setSelectedNodeId(null);
            setSelectedEdgeId(null);
          }}
          totalNodes={nodes.length}
          totalEdges={edges.length}
        />
      </div>
    </div>
  );
};

export const DiagramDesignerApp: React.FC = () => (
  <ReactFlowProvider>
    <DiagramDesignerCanvas />
  </ReactFlowProvider>
);

export default DiagramDesignerApp;
