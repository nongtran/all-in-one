import React, { useState, useCallback, useEffect, useRef } from 'react';

export interface TransformableElementProps {
  id: string;
  isSelected: boolean;
  isEditing?: boolean;
  x: number;
  y: number;
  width?: number;
  height?: number;
  rotation?: number;
  zoom?: number;
  minWidth?: number;
  minHeight?: number;
  accentColor?: string;
  onSelect?: (id: string, e: React.MouseEvent) => void;
  onDoubleClick?: (id: string, e: React.MouseEvent) => void;
  onChange?: (id: string, updates: { x: number; y: number; width?: number; height?: number; rotation?: number }) => void;
  onDelete?: (id: string) => void;
  onDuplicate?: (id: string) => void;
  onBringToFront?: (id: string) => void;
  onSendToBack?: (id: string) => void;
  onBringForward?: (id: string) => void;
  onSendBackward?: (id: string) => void;
  children: React.ReactNode;
}

export const TransformableElement: React.FC<TransformableElementProps> = ({
  id,
  isSelected,
  isEditing = false,
  x,
  y,
  width,
  height,
  rotation = 0,
  zoom = 1,
  minWidth = 30,
  minHeight = 20,
  accentColor = '#10B981',
  onSelect,
  onDoubleClick,
  onChange,
  onDelete,
  onDuplicate,
  onBringToFront,
  onSendToBack,
  onBringForward,
  onSendBackward,
  children,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const dragOccurredRef = useRef(false);

  // Mouse down / Drag handler
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();

      if (isEditing) {
        return;
      }

      onSelect?.(id, e);
      dragOccurredRef.current = false;

      const startX = e.clientX;
      const startY = e.clientY;
      const startPosX = x;
      const startPosY = y;
      const scale = zoom || 1;

      const onMouseMove = (moveEvent: MouseEvent) => {
        const deltaX = (moveEvent.clientX - startX) / scale;
        const deltaY = (moveEvent.clientY - startY) / scale;

        if (Math.abs(deltaX) > 2 || Math.abs(deltaY) > 2) {
          dragOccurredRef.current = true;
        }

        onChange?.(id, {
          x: Math.round(startPosX + deltaX),
          y: Math.round(startPosY + deltaY),
          width,
          height,
          rotation,
        });
      };

      const onMouseUp = () => {
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);
      };

      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    },
    [id, x, y, width, height, rotation, zoom, isEditing, onSelect, onChange]
  );

  // Click handler to select and stop propagation
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect?.(id, e);
  };

  // Double Click handler
  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDoubleClick?.(id, e);
  };

  // Resize handler from 8 cardinal/diagonal handles
  const handleResizeStart = useCallback(
    (handle: 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w', e: React.MouseEvent) => {
      e.stopPropagation();

      const startX = e.clientX;
      const startY = e.clientY;
      const startPosX = x;
      const startPosY = y;
      const startW = width || 100;
      const startH = height || 100;
      const scale = zoom || 1;

      const onMouseMove = (moveEvent: MouseEvent) => {
        const deltaX = (moveEvent.clientX - startX) / scale;
        const deltaY = (moveEvent.clientY - startY) / scale;

        let newX = startPosX;
        let newY = startPosY;
        let newW = startW;
        let newH = startH;

        if (handle.includes('e')) newW = Math.max(minWidth, startW + deltaX);
        if (handle.includes('s')) newH = Math.max(minHeight, startH + deltaY);
        if (handle.includes('w')) {
          const possibleW = startW - deltaX;
          if (possibleW >= minWidth) {
            newW = possibleW;
            newX = startPosX + deltaX;
          }
        }
        if (handle.includes('n')) {
          const possibleH = startH - deltaY;
          if (possibleH >= minHeight) {
            newH = possibleH;
            newY = startPosY + deltaY;
          }
        }

        onChange?.(id, {
          x: Math.round(newX),
          y: Math.round(newY),
          width: Math.round(newW),
          height: Math.round(newH),
          rotation,
        });
      };

      const onMouseUp = () => {
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);
      };

      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    },
    [id, x, y, width, height, rotation, zoom, minWidth, minHeight, onChange]
  );

  // Keyboard Nudge Support when selected
  useEffect(() => {
    if (!isSelected || isEditing) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      const step = e.shiftKey ? 10 : 1;
      let dx = 0;
      let dy = 0;

      if (e.key === 'ArrowLeft') dx = -step;
      else if (e.key === 'ArrowRight') dx = step;
      else if (e.key === 'ArrowUp') dy = -step;
      else if (e.key === 'ArrowDown') dy = step;
      else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        onDelete?.(id);
        return;
      } else return;

      e.preventDefault();
      onChange?.(id, {
        x: x + dx,
        y: y + dy,
        width,
        height,
        rotation,
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSelected, isEditing, id, x, y, width, height, rotation, onChange, onDelete]);

  const handleStyle = (cursor: string): React.CSSProperties => ({
    position: 'absolute',
    width: 9,
    height: 9,
    backgroundColor: '#FFFFFF',
    border: `2px solid ${accentColor}`,
    borderRadius: '50%',
    cursor,
    zIndex: 30,
    boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
  });

  const buttonStyle: React.CSSProperties = {
    background: 'rgba(255,255,255,0.08)',
    border: 'none',
    borderRadius: 4,
    color: '#E2E8F0',
    fontSize: 10,
    fontWeight: 600,
    cursor: 'pointer',
    padding: '3px 6px',
    lineHeight: 1,
    transition: 'background 0.15s',
  };

  return (
    <div
      onMouseDown={handleMouseDown}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: width !== undefined ? width : 'auto',
        height: height !== undefined ? height : 'auto',
        transform: rotation ? `rotate(${rotation}deg)` : undefined,
        transformOrigin: 'center center',
        cursor: isEditing ? 'text' : isSelected ? 'move' : 'pointer',
        userSelect: isEditing ? 'auto' : 'none',
        zIndex: isSelected ? 25 : 10,
        boxSizing: 'border-box',
      }}
    >
      {/* Element Content */}
      <div style={{ width: '100%', height: '100%' }}>{children}</div>

      {/* Hover outline when not selected */}
      {!isSelected && isHovered && (
        <div
          style={{
            position: 'absolute',
            inset: -1,
            border: `1px dashed ${accentColor}88`,
            borderRadius: 2,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Visual Bounding Box & Handles when Selected */}
      {isSelected && (
        <>
          {/* Outer highlight border */}
          <div
            style={{
              position: 'absolute',
              inset: -2,
              border: `2px solid ${accentColor}`,
              borderRadius: 2,
              pointerEvents: 'none',
            }}
          />

          {/* Quick Action Floating Bar above layer with Layering Controls */}
          <div
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'absolute',
              top: -36,
              left: 0,
              display: 'flex',
              alignItems: 'center',
              gap: 3,
              background: 'rgba(12,12,24,0.95)',
              backdropFilter: 'blur(8px)',
              padding: '4px 6px',
              borderRadius: 6,
              border: '1px solid rgba(255,255,255,0.18)',
              boxShadow: '0 6px 16px rgba(0,0,0,0.5)',
              zIndex: 40,
              whiteSpace: 'nowrap',
            }}
          >
            {onBringToFront && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onBringToFront(id);
                }}
                title="Bring to Front (Top Layer)"
                style={buttonStyle}
              >
                Front
              </button>
            )}
            {onBringForward && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onBringForward(id);
                }}
                title="Bring Forward (+1)"
                style={buttonStyle}
              >
                ▲
              </button>
            )}
            {onSendBackward && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onSendBackward(id);
                }}
                title="Send Backward (-1)"
                style={buttonStyle}
              >
                ▼
              </button>
            )}
            {onSendToBack && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onSendToBack(id);
                }}
                title="Send to Back (Bottom Layer)"
                style={buttonStyle}
              >
                Back
              </button>
            )}
            <div style={{ width: 1, height: 12, background: 'rgba(255,255,255,0.15)', margin: '0 2px' }} />
            {onDuplicate && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDuplicate(id);
                }}
                title="Duplicate (Copy)"
                style={buttonStyle}
              >
                Copy
              </button>
            )}
            {onDelete && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(id);
                }}
                title="Delete layer"
                style={{
                  ...buttonStyle,
                  color: '#F87171',
                  background: 'rgba(239,68,68,0.15)',
                }}
              >
                Del
              </button>
            )}
          </div>

          {/* 8 Cardinal & Diagonal Resize Handles */}
          {width !== undefined && height !== undefined && !isEditing && (
            <>
              {/* Corners */}
              <div onMouseDown={(e) => handleResizeStart('nw', e)} style={{ ...handleStyle('nwse-resize'), top: -5, left: -5 }} />
              <div onMouseDown={(e) => handleResizeStart('ne', e)} style={{ ...handleStyle('nesw-resize'), top: -5, right: -5 }} />
              <div onMouseDown={(e) => handleResizeStart('se', e)} style={{ ...handleStyle('nwse-resize'), bottom: -5, right: -5 }} />
              <div onMouseDown={(e) => handleResizeStart('sw', e)} style={{ ...handleStyle('nesw-resize'), bottom: -5, left: -5 }} />

              {/* Edges */}
              <div onMouseDown={(e) => handleResizeStart('n', e)} style={{ ...handleStyle('ns-resize'), top: -5, left: '50%', transform: 'translateX(-50%)' }} />
              <div onMouseDown={(e) => handleResizeStart('s', e)} style={{ ...handleStyle('ns-resize'), bottom: -5, left: '50%', transform: 'translateX(-50%)' }} />
              <div onMouseDown={(e) => handleResizeStart('w', e)} style={{ ...handleStyle('ew-resize'), left: -5, top: '50%', transform: 'translateY(-50%)' }} />
              <div onMouseDown={(e) => handleResizeStart('e', e)} style={{ ...handleStyle('ew-resize'), right: -5, top: '50%', transform: 'translateY(-50%)' }} />
            </>
          )}
        </>
      )}
    </div>
  );
};
