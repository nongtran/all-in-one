import { ExportFormat } from '../utils/export';
export declare function useExport(ref: React.RefObject<HTMLElement | null>, filename?: string): {
    doExport: (format?: ExportFormat) => Promise<void>;
    isExporting: boolean;
    error: string | null;
};
//# sourceMappingURL=useExport.d.ts.map