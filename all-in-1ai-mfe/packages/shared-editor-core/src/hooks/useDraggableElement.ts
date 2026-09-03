import { useState, useCallback, useRef } from 'react';

export interface DragPosition {
  x: number;
  y: number;
  width?: number;
  height?: number;
  rotation?: number;
}

export interface UseDraggableOptions {
  initialX?: number;
  initialY?: number;
  initialWidth?: number;
  initialHeight?: number;
  initialRotation?: number;
  zoom?: number;
  minWidth?: number;
  minHeight?: number;
  canvasBounds?: { width: number; height: number };
  onUpdate?: (pos: DragPosition) => void;
}

export function useDraggableElement({
  initialX = 0,
  initialY = 0,
  initialWidth = 100,
  initialHeight = 100,
  initialRotation = 0,
  zoom = 1,
  minWidth = 20,
  minHeight = 20,
  onUpdate,
}: UseDraggableOptions = {}) {
  const [position, setPosition] = useState<DragPosition>({
    x: initialX,
    y: initialY,
    width: initialWidth,
    height: initialHeight,
    rotation: initialRotation,
  });

  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const activeHandleRef = useRef<string | null>(null);

  // Drag start
  const handleDragStart = useCallback(
    (e: React.MouseEvent | React.TouchEvent, currentPos?: DragPosition) => {
      e.stopPropagation();
      setIsDragging(true);

      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

      const startX = clientX;
      const startY = clientY;
      const startPosX = currentPos?.x ?? position.x;
      const startPosY = currentPos?.y ?? position.y;

      const scale = zoom || 1;

      const onMouseMove = (moveEvent: MouseEvent | TouchEvent) => {
        const moveX = 'touches' in moveEvent ? moveEvent.touches[0].clientX : moveEvent.clientX;
        const moveY = 'touches' in moveEvent ? moveEvent.touches[0].clientY : moveEvent.clientY;

        const deltaX = (moveX - startX) / scale;
        const deltaY = (moveY - startY) / scale;

        const newPos: DragPosition = {
          ...(currentPos || position),
          x: Math.round(startPosX + deltaX),
          y: Math.round(startPosY + deltaY),
        };

        setPosition(newPos);
        onUpdate?.(newPos);
      };

      const onMouseUp = () => {
        setIsDragging(false);
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);
        window.removeEventListener('touchmove', onMouseMove);
        window.removeEventListener('touchend', onMouseUp);
      };

      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
      window.addEventListener('touchmove', onMouseMove);
      window.addEventListener('touchend', onMouseUp);
    },
    [position, zoom, onUpdate]
  );

  // Resize start
  const handleResizeStart = useCallback(
    (handle: string, e: React.MouseEvent | React.TouchEvent, currentPos?: DragPosition) => {
      e.stopPropagation();
      setIsResizing(true);
      activeHandleRef.current = handle;

      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

      const startX = clientX;
      const startY = clientY;
      const current = currentPos || position;
      const startPosX = current.x;
      const startPosY = current.y;
      const startW = current.width || 100;
      const startH = current.height || 100;

      const scale = zoom || 1;

      const onMouseMove = (moveEvent: MouseEvent | TouchEvent) => {
        const moveX = 'touches' in moveEvent ? moveEvent.touches[0].clientX : moveEvent.clientX;
        const moveY = 'touches' in moveEvent ? moveEvent.touches[0].clientY : moveEvent.clientY;

        const deltaX = (moveX - startX) / scale;
        const deltaY = (moveY - startY) / scale;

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

        const newPos: DragPosition = {
          ...current,
          x: Math.round(newX),
          y: Math.round(newY),
          width: Math.round(newW),
          height: Math.round(newH),
        };

        setPosition(newPos);
        onUpdate?.(newPos);
      };

      const onMouseUp = () => {
        setIsResizing(false);
        activeHandleRef.current = null;
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);
        window.removeEventListener('touchmove', onMouseMove);
        window.removeEventListener('touchend', onMouseUp);
      };

      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
      window.addEventListener('touchmove', onMouseMove);
      window.addEventListener('touchend', onMouseUp);
    },
    [position, zoom, minWidth, minHeight, onUpdate]
  );

  return {
    position,
    setPosition,
    isDragging,
    isResizing,
    handleDragStart,
    handleResizeStart,
  };
}
