import { useCallback, useState } from 'react';
import { exportElementAsImage, ExportFormat } from '../utils/export';

export function useExport(ref: React.RefObject<HTMLElement | null>, filename = 'export') {
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const doExport = useCallback(async (format: ExportFormat = 'png') => {
    if (!ref.current) return;
    setIsExporting(true);
    setError(null);
    try {
      await exportElementAsImage(ref.current, filename, format);
    } catch (e) {
      setError(String(e));
    } finally {
      setIsExporting(false);
    }
  }, [ref, filename]);

  return { doExport, isExporting, error };
}
