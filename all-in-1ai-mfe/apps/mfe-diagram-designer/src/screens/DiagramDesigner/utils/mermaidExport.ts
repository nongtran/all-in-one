/**
 * Mermaid export utilities for All-in-1 AI Platform — Diagram Designer.
 *
 * Generates a Mermaid source string (graph TD / graph LR) from the canvas
 * nodes + edges so the user can copy/paste it elsewhere (mermaid.live,
 * VS Code Mermaid extension, GitHub, Notion, etc.).
 *
 * NOTE: This is a *best-effort* visual-to-Mermaid serializer. It does not
 * aim to be a full Mermaid parser/emitter — it emits the same subset the
 * host shell's `react-flow` node/edge definitions produce. Mermaid's own
 * internal APIs (`mermaid.render`, `mermaid.parse`) are intentionally NOT
 * used here: they are CSS/UMD-only entry points and are not available in
 * this browser runtime.
 */

import type { Node, Edge } from '@xyflow/react';

export interface MermaidChartOptions {
  nodes: Node[];
  edges: Edge[];
  title: string;
  direction?: 'TD' | 'LR';
}

export interface MermaidCFG {
  theme?: string;
  themeVariables?: Record<string, string>;
  fontSize?: number;
}

export const DEFAULT_MERMAID_CFG: MermaidCFG = {
  theme: 'base',
  themeVariables: {
    primaryColor: '#7C3AED',
    primaryTextColor: '#F1F5F9',
    primaryBorderColor: '#7C3AED',
    lineColor: '#CBD5E1',
    nodeBorder: '#7C3AED',
    nodeBackgroundColor: '#121226',
    nodeTextColor: '#F1F5F9',
    nodeBorderRadius: '6px',
  },
  fontSize: 14,
};

/**
 * Escape a string so it is safe to embed inside a Mermaid text block.
 * - Backticks and backslashes are escaped so the source is valid Mermaid.
 * - Newlines are preserved so the emitted code is human-readable.
 */
export function mermaidEscape(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '&quot;')
    .replace(/`/g, '\\`');
}

/** Normalize a node/edge label so it can be rendered inside a Mermaid subgraph. */
function normalizeLabel(label: string): string {
  return mermaidEscape(label.trim() || 'Untitled');
}

/** Style hint from the diagram designer's `data.color`. */
function mermaidColorForColor(color?: string): string {
  if (!color) return '#7C3AED';
  // Convert `#rrggbb` → `#rrggbb` (keep as-is). Mermaid also accepts
  // named colours; hex is safe.
  return color.startsWith('#') ? color : `#${color}`;
}

/**
 * Serialize a `Node[]` into a Mermaid node definition block:
 *
 *     subgraph cluster_<id>
 *       <storeId>["<label1>"]
 *       <storeId>["<label2>"]
 *     end
 */
export function nodesToMermaid(
  nodes: Node[],
  direction: 'TD' | 'LR' = 'TD',
): string {
  if (nodes.length === 0) return '';

  // Mermaid does not allow comma `,` in cluster IDs.
  const safeTitle = (typeof document !== 'undefined'
    ? document.title
    : 'diagram'
  ).replace(/[,;:]/g, '');

  const lines: string[] = [];
  for (const node of nodes) {
    const id = node.id.replace(/[^a-zA-Z0-9_-]/g, '_');
    const type = node.type ?? 'default';
    const label = normalizeLabel(String(node.data?.label || node.data?.name || 'Node'));
    const color = mermaidColorForColor(node.data?.color as string);

    lines.push(
      `    ${id}["${label}"]`,
    );
  }

  return lines.map((l) => l).join('\n');
}

/**
 * Serialize an `Edge[]` into a Mermaid edge definition block:
 *
 *     <sourceId> --> <targetId>
 *     <sourceId> -.-> <targetId>
 *     <sourceId> -- <targetId>[label]
 */
export function edgesToMermaid(
  edges: Edge[],
  dir: 'TD' | 'LR' = 'TD',
): string {
  if (edges.length === 0) return '';

  const lines: string[] = [];
  for (const edge of edges) {
    const source = edge.source?.replace(/[^a-zA-Z0-9_-]/g, '_') ?? 'unknown';
    const target = edge.target?.replace(/[^a-zA-Z0-9_-]/g, '_') ?? 'unknown';

    // Default Mermaid edge style is a solid arrow `-->`.
    // If a custom edge type is detected we fall back to a dot-dash
    // style so the generated source stays valid.
    const style = edge.type === 'custom' ? '-.->' : '-->';
    const rawLabel = typeof edge.label === 'string' ? edge.label.trim() : '';
    const arrow = rawLabel
      ? `${style}|"${normalizeLabel(rawLabel)}"|`
      : style;

    lines.push(`    ${source} ${arrow} ${target}`);
  }

  return lines.map((l) => l).join('\n');
}

/**
 * Build the full Mermaid source for the current diagram.
 *
 * @example
 * buildMermaidSource({ nodes, edges, title: 'AWS Architecture' })
 * // "graph TD\n//   subgraph cluster_...\n//   ...\n//   end\n//   ...\n//   A --> B\n//   ...\n//   style A fill:#7C3AED,stroke:#7C3AED,color:#fff\n"
 */
export function buildMermaidSource(opts: MermaidChartOptions): string {
  const { nodes, edges, title, direction = 'TD' } = opts;
  const lines: string[] = [];

  const header = `graph ${direction}`;
  lines.push(header);

  const cluster = nodesToMermaid(nodes, direction);
  if (cluster) {
    const safeSubgraphId = (title || 'diagram').replace(/[^a-zA-Z0-9_]/g, '_') || 'diagram';
    const safeSubgraphTitle = normalizeLabel(title || 'diagram');
    lines.push(`  subgraph cluster_${safeSubgraphId} ["${safeSubgraphTitle}"]`);
    lines.push(cluster);
    lines.push('  end');
  }

  const edgesBlock = edgesToMermaid(edges, direction);
  if (edgesBlock) {
    lines.push(edgesBlock);
  }

  // Basic styling: give each node a consistent look. Mermaid supports
  // `nodeStyle` in v11+, but the legacy `style <id> fill:#...` is widely
  // supported, so we emit a small, safe `style` block.
  const styles = nodes.map((n) => {
    const id = n.id.replace(/[^a-zA-Z0-9_-]/g, '_');
    const color = mermaidColorForColor(n.data?.color as string);
    return `  style ${id} fill:${color},stroke:${color},color:#fff`;
  });

  if (styles.length > 0) {
    lines.push('');
    lines.push(styles.join('\n'));
  }

  return lines.join('\n');
}

