import React, { useRef } from 'react';
import {
  ZoomIn, ZoomOut, Maximize2, Undo2, Redo2,
  Download, Upload, RefreshCw, Trash2, ArrowRight,
  ArrowDown, Sparkles, FileCode, Image as ImageIcon
} from 'lucide-react';
import { LayoutDirection } from '../utils/layoutEngine';

interface ToolbarProps {
  diagramTitle: string;
  onTitleChange: (title: string) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitView: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onAutoLayout: (direction: LayoutDirection) => void;
  onClear: () => void;
  onExportPng: () => void;
  onExportJson: () => void;
  onCopyMermaid: () => void;
  onOpenMermaidSource?: () => void;
  onImportJson: (file: File) => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  diagramTitle,
  onTitleChange,
  onZoomIn,
  onZoomOut,
  onFitView,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onAutoLayout,
  onClear,
  onExportPng,
  onExportJson,
  onCopyMermaid,
  onOpenMermaidSource,
  onImportJson,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportJson(file);
      e.target.value = '';
    }
  };

  return (
    <div
      style={{
        height: 52,
        background: '#121226',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 16px',
        flexShrink: 0,
        zIndex: 30,
      }}
    >
      {/* Left: Title & Status */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <input
          type="text"
          value={diagramTitle}
          onChange={(e) => onTitleChange(e.target.value)}
          style={{
            background: 'transparent',
            border: 'none',
            borderBottom: '1px dashed rgba(255,255,255,0.2)',
            fontSize: 14,
            fontWeight: 700,
            color: '#F8FAFC',
            padding: '2px 4px',
            outline: 'none',
            width: 260,
          }}
          placeholder="Untitled Architecture Diagram"
        />

        <div style={{ height: 20, width: 1, background: 'rgba(255,255,255,0.1)' }} />

        {/* Undo / Redo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <button
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
            style={{
              padding: '6px',
              borderRadius: 6,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: canUndo ? '#CBD5E1' : '#475569',
              cursor: canUndo ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Undo2 size={14} />
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo (Ctrl+Y)"
            style={{
              padding: '6px',
              borderRadius: 6,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: canRedo ? '#CBD5E1' : '#475569',
              cursor: canRedo ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Redo2 size={14} />
          </button>
        </div>
      </div>

      {/* Center: Auto Layout & Viewport */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {/* Auto-Layout Buttons */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            background: 'rgba(255,255,255,0.04)',
            borderRadius: 8,
            padding: '2px',
            border: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <button
            onClick={() => onAutoLayout('LR')}
            title="Auto-Layout Left to Right"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              padding: '5px 8px',
              borderRadius: 6,
              background: 'transparent',
              border: 'none',
              color: '#CBD5E1',
              fontSize: 11,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <ArrowRight size={13} color="#8B5CF6" />
            <span>Layout LR</span>
          </button>

          <button
            onClick={() => onAutoLayout('TB')}
            title="Auto-Layout Top to Bottom"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              padding: '5px 8px',
              borderRadius: 6,
              background: 'transparent',
              border: 'none',
              color: '#CBD5E1',
              fontSize: 11,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <ArrowDown size={13} color="#8B5CF6" />
            <span>Layout TB</span>
          </button>
        </div>

        <div style={{ height: 20, width: 1, background: 'rgba(255,255,255,0.1)' }} />

        {/* Viewport Zoom */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <button
            onClick={onZoomOut}
            title="Zoom Out"
            style={{
              padding: '6px',
              borderRadius: 6,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: '#CBD5E1',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <ZoomOut size={14} />
          </button>
          <button
            onClick={onZoomIn}
            title="Zoom In"
            style={{
              padding: '6px',
              borderRadius: 6,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: '#CBD5E1',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <ZoomIn size={14} />
          </button>
          <button
            onClick={onFitView}
            title="Fit Canvas"
            style={{
              padding: '6px',
              borderRadius: 6,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: '#CBD5E1',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Maximize2 size={14} />
          </button>
        </div>
      </div>

      {/* Right: Export & Clear */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button
          onClick={onClear}
          title="Clear diagram"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            padding: '6px 10px',
            borderRadius: 7,
            background: 'rgba(239,68,68,0.08)',
            border: '1px solid rgba(239,68,68,0.2)',
            color: '#EF4444',
            fontSize: 11,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <Trash2 size={13} />
          <span>Clear</span>
        </button>

        {/* Hidden Import file input */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".json"
          style={{ display: 'none' }}
        />

        <button
          onClick={() => fileInputRef.current?.click()}
          title="Import diagram JSON"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            padding: '6px 10px',
            borderRadius: 7,
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            color: '#E2E8F0',
            fontSize: 11,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <Upload size={13} />
          <span>Import</span>
        </button>

        <button
          onClick={onExportJson}
          title="Export as JSON"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            padding: '6px 10px',
            borderRadius: 7,
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            color: '#E2E8F0',
            fontSize: 11,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <FileCode size={13} />
          <span>JSON</span>
        </button>

        <button
          onClick={onOpenMermaidSource || onCopyMermaid}
          title="View & copy Mermaid source"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            padding: '6px 10px',
            borderRadius: 7,
            background: 'rgba(124,58,237,0.12)',
            border: '1px solid rgba(124,58,237,0.35)',
            color: '#A78BFA',
            fontSize: 11,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <FileCode size={13} />
          <span>Mermaid</span>
        </button>

        <button
          onClick={onExportPng}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 14px',
            borderRadius: 7,
            background: 'linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)',
            border: 'none',
            color: '#FFFFFF',
            fontSize: 12,
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 2px 10px rgba(124,58,237,0.35)',
          }}
        >
          <Download size={14} />
          <span>Export PNG</span>
        </button>
      </div>
    </div>
  );
};
