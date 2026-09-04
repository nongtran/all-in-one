import axios, { AxiosInstance, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';
import { getAccessToken, clearAuthData } from '@ai/shared-auth';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000/api';

// ─── Create Axios Instance ────────────────────────────────────────────────────
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Request Interceptor — inject auth token ──────────────────────────────────
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getAccessToken();
    if (token && config.headers) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor — automatic token refresh & queueing ────────────────
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: any = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve();
    }
  });
  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Avoid loops on login or refresh failures
    const isAuthRoute =
      originalRequest?.url?.includes('/auth/login') || originalRequest?.url?.includes('/auth/refresh');

    if (error.response?.status === 401 && !originalRequest?._retry && !isAuthRoute) {
      const refreshToken = (await import('@ai/shared-auth')).getRefreshToken();

      if (!refreshToken) {
        clearAuthData();
        window.location.href = '/#/login';
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(() => {
            const token = getAccessToken();
            if (token && originalRequest.headers) {
              originalRequest.headers['Authorization'] = `Bearer ${token}`;
            }
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const res = await axios.post(`${API_BASE_URL}/auth/refresh`, {
          refresh_token: refreshToken,
        });

        if (res.data?.success && res.data?.data?.access_token) {
          const { access_token, refresh_token: newRefreshToken } = res.data.data;
          const { updateTokens } = await import('@ai/shared-auth');
          updateTokens(access_token, newRefreshToken);

          if (originalRequest.headers) {
            originalRequest.headers['Authorization'] = `Bearer ${access_token}`;
          }

          processQueue(null);
          return apiClient(originalRequest);
        } else {
          throw new Error('Refresh failed');
        }
      } catch (refreshErr) {
        processQueue(refreshErr);
        clearAuthData();
        window.location.href = '/#/login';
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// ─── API Helper Functions ─────────────────────────────────────────────────────
export function apiGet<T>(url: string, params?: Record<string, unknown>) {
  return apiClient.get<T>(url, { params }).then((r) => r.data);
}

export function apiPost<T>(url: string, data?: unknown) {
  return apiClient.post<T>(url, data).then((r) => r.data);
}

export function apiPut<T>(url: string, data?: unknown) {
  return apiClient.put<T>(url, data).then((r) => r.data);
}

export function apiDelete<T>(url: string) {
  return apiClient.delete<T>(url).then((r) => r.data);
}

export function apiUpload<T>(url: string, formData: FormData, onProgress?: (pct: number) => void) {
  return apiClient
    .post<T>(url, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        if (onProgress && e.total) onProgress(Math.round((e.loaded * 100) / e.total));
      },
    })
    .then((r) => r.data);
}

export { API_BASE_URL };
