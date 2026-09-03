import { AxiosInstance } from 'axios';
declare const API_BASE_URL: string;
export declare const apiClient: AxiosInstance;
export declare function apiGet<T>(url: string, params?: Record<string, unknown>): Promise<T>;
export declare function apiPost<T>(url: string, data?: unknown): Promise<T>;
export declare function apiPut<T>(url: string, data?: unknown): Promise<T>;
export declare function apiDelete<T>(url: string): Promise<T>;
export declare function apiUpload<T>(url: string, formData: FormData, onProgress?: (pct: number) => void): Promise<T>;
export { API_BASE_URL };
//# sourceMappingURL=index.d.ts.map