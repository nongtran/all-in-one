export type ExportFormat = 'png' | 'jpeg' | 'webp';
export declare function exportElementAsImage(element: HTMLElement, filename: string, format?: ExportFormat): Promise<void>;
export declare function exportMultipleAsZip(items: {
    dataUrl: string;
    name: string;
}[], zipName?: string): Promise<void>;
//# sourceMappingURL=export.d.ts.map