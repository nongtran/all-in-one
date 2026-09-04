import dagre from 'dagre';
import { Node, Edge } from '@xyflow/react';

export type LayoutDirection = 'TB' | 'LR' | 'BT' | 'RL';

export function getLayoutedElements(
  nodes: Node[],
  edges: Edge[],
  direction: LayoutDirection = 'LR'
): { nodes: Node[]; edges: Edge[] } {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));

  const isHorizontal = direction === 'LR' || direction === 'RL';
  dagreGraph.setGraph({
    rankdir: direction,
    nodesep: isHorizontal ? 50 : 70,
    ranksep: isHorizontal ? 90 : 70,
  });

  nodes.forEach((node) => {
    // Avoid re-layouting inside nested containers or groups if unwanted,
    // or calculate appropriate bounding boxes
    let width = 200;
    let height = 90;

    if (node.type === 'umlClass') {
      width = 240;
      const attrCount = (node.data?.attributes as string[])?.length || 0;
      const methCount = (node.data?.methods as string[])?.length || 0;
      height = 90 + (attrCount + methCount) * 20;
    } else if (node.type === 'cloudService') {
      width = 180;
      height = 80;
    } else if (node.type === 'infraNode') {
      width = 190;
      height = 85;
    } else if (node.type === 'mindmapNode') {
      width = 170;
      height = 65;
    } else if (node.type === 'groupNode') {
      width = Number(node.style?.width || 500);
      height = Number(node.style?.height || 350);
    }

    dagreGraph.setNode(node.id, { width, height });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    if (!nodeWithPosition) return node;

    const width = Number(dagreGraph.node(node.id).width || 200);
    const height = Number(dagreGraph.node(node.id).height || 90);

    return {
      ...node,
      position: {
        x: Math.round(nodeWithPosition.x - width / 2),
        y: Math.round(nodeWithPosition.y - height / 2),
      },
    };
  });

  return { nodes: layoutedNodes, edges };
}
