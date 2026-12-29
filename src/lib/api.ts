import axios, { AxiosError, type AxiosRequestConfig } from 'axios';
import { supabase } from './supabase';
import type { ApiErrorShape } from '../types';

const baseURL = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/$/, '') || 'http://localhost:5000/api';

export const http = axios.create({ baseURL, timeout: 30_000, headers: { Accept: 'application/json' } });

http.interceptors.request.use(async (config) => {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  const companyId = localStorage.getItem('segra.activeCompanyId');
  if (companyId) config.headers['x-company-id'] = companyId;
  return config;
});

// Development diagnostics: log failed API requests without exposing auth tokens.
if (import.meta.env.DEV) {
  http.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
      const responseData = error.response?.data as
        | { success?: boolean; error?: { code?: string; message?: string; details?: unknown } }
        | undefined;

      console.error('[Segra API] Request failed', {
        method: error.config?.method?.toUpperCase(),
        url: error.config?.url,
        baseURL: error.config?.baseURL,
        status: error.response?.status ?? null,
        code: responseData?.error?.code ?? error.code ?? null,
        message: responseData?.error?.message ?? error.message,
        details: responseData?.error?.details ?? responseData ?? null,
        requestId:
          error.response?.headers?.['x-request-id'] ??
          error.response?.headers?.['request-id'] ??
          null,
      });

      return Promise.reject(error);
    },
  );
}

export class ApiError extends Error {
  code: string;
  status: number;
  details?: unknown;
  constructor(message: string, code = 'API_ERROR', status = 0, details?: unknown) {
    super(message); this.name = 'ApiError'; this.code = code; this.status = status; this.details = details;
  }
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{ success?: boolean; error?: ApiErrorShape }>;
    const payload = axiosError.response?.data?.error;
    return new ApiError(
      payload?.message || (axiosError.code === 'ECONNABORTED' ? 'The request timed out. Please try again.' : axiosError.message || 'Unable to connect to the server.'),
      payload?.code || axiosError.code || 'NETWORK_ERROR',
      axiosError.response?.status || 0,
      payload?.details,
    );
  }
  return new ApiError(error instanceof Error ? error.message : 'An unexpected error occurred.');
}

export async function apiRequest<T>(config: AxiosRequestConfig): Promise<T> {
  try {
    const response = await http.request<{ success: boolean; data: T }>(config);
    return response.data.data;
  } catch (error) {
    throw normalizeApiError(error);
  }
}

export const api = {
  get: <T>(url: string, params?: Record<string, unknown>) => apiRequest<T>({ method: 'GET', url, params }),
  post: <T>(url: string, data?: unknown, config?: AxiosRequestConfig) => apiRequest<T>({ method: 'POST', url, data, ...config }),
  patch: <T>(url: string, data?: unknown) => apiRequest<T>({ method: 'PATCH', url, data }),
  put: <T>(url: string, data?: unknown) => apiRequest<T>({ method: 'PUT', url, data }),
};
