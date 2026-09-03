import axios from 'axios';
import { getAccessToken, clearAuthData } from '@ai/shared-auth';
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000/api';
// ─── Create Axios Instance ────────────────────────────────────────────────────
export const apiClient = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000,
    headers: { 'Content-Type': 'application/json' },
});
// ─── Request Interceptor — inject auth token ──────────────────────────────────
apiClient.interceptors.request.use((config) => {
    const token = getAccessToken();
    if (token && config.headers) {
        config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
}, (error) => Promise.reject(error));
// ─── Response Interceptor — handle auth errors ────────────────────────────────
apiClient.interceptors.response.use((response) => response, (error) => {
    if (error.response?.status === 401) {
        clearAuthData();
        window.location.href = '/#/login';
    }
    return Promise.reject(error);
});
// ─── API Helper Functions ─────────────────────────────────────────────────────
export function apiGet(url, params) {
    return apiClient.get(url, { params }).then((r) => r.data);
}
export function apiPost(url, data) {
    return apiClient.post(url, data).then((r) => r.data);
}
export function apiPut(url, data) {
    return apiClient.put(url, data).then((r) => r.data);
}
export function apiDelete(url) {
    return apiClient.delete(url).then((r) => r.data);
}
export function apiUpload(url, formData, onProgress) {
    return apiClient
        .post(url, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
            if (onProgress && e.total)
                onProgress(Math.round((e.loaded * 100) / e.total));
        },
    })
        .then((r) => r.data);
}
export { API_BASE_URL };
//# sourceMappingURL=index.js.map