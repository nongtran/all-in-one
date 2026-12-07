import { useState, useCallback, useEffect } from 'react';

export interface UseCanvasHistoryOptions {
  maxHistory?: number;
  enableKeyboardShortcuts?: boolean;
}

export function useCanvasHistory<T>(
  currentState: T,
  onRestore: (state: T) => void,
  options: UseCanvasHistoryOptions = {}
) {
  const { maxHistory = 40, enableKeyboardShortcuts = true } = options;
  const [past, setPast] = useState<T[]>([]);
  const [future, setFuture] = useState<T[]>([]);

  const pushSnapshot = useCallback(
    (snapshot: T) => {
      setPast((prev) => [...prev.slice(-(maxHistory - 1)), snapshot]);
      setFuture([]);
    },
    [maxHistory]
  );

  const undo = useCallback(() => {
    setPast((prev) => {
      if (prev.length === 0) return prev;
      const previous = prev[prev.length - 1];
      setFuture((f) => [currentState, ...f.slice(0, maxHistory - 1)]);
      onRestore(previous);
      return prev.slice(0, -1);
    });
  }, [currentState, maxHistory, onRestore]);

  const redo = useCallback(() => {
    setFuture((prev) => {
      if (prev.length === 0) return prev;
      const next = prev[0];
      setPast((p) => [...p.slice(-(maxHistory - 1)), currentState]);
      onRestore(next);
      return prev.slice(1);
    });
  }, [currentState, maxHistory, onRestore]);

  const clearHistory = useCallback(() => {
    setPast([]);
    setFuture([]);
  }, []);

  useEffect(() => {
    if (!enableKeyboardShortcuts) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      const isMod = e.metaKey || e.ctrlKey;
      if (!isMod) return;

      if (e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((e.key.toLowerCase() === 'z' && e.shiftKey) || e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enableKeyboardShortcuts, undo, redo]);

  return {
    pushSnapshot,
    undo,
    redo,
    clearHistory,
    canUndo: past.length > 0,
    canRedo: future.length > 0,
  };
}
