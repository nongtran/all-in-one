import { useCallback, useState } from 'react';
import { exportElementAsImage } from '../utils/export';
export function useExport(ref, filename = 'export') {
    const [isExporting, setIsExporting] = useState(false);
    const [error, setError] = useState(null);
    const doExport = useCallback(async (format = 'png') => {
        if (!ref.current)
            return;
        setIsExporting(true);
        setError(null);
        try {
            await exportElementAsImage(ref.current, filename, format);
        }
        catch (e) {
            setError(String(e));
        }
        finally {
            setIsExporting(false);
        }
    }, [ref, filename]);
    return { doExport, isExporting, error };
}
//# sourceMappingURL=useExport.js.map