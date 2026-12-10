import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { ENV } from '../config/env.config';

export const TOKEN_STORAGE_KEY = 'tirtanusa_token';
export const REFRESH_TOKEN_STORAGE_KEY = 'tirtanusa_refresh_token';
export const KIOSK_TOKEN_STORAGE_KEY = 'tirtanusa_kiosk_token';

interface BackendEnvelope<T> {
  success?: boolean;
  data?: T;
  error?: { message?: string | string[] };
  message?: string | string[];
}

export const apiClient = axios.create({
  baseURL: ENV.API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error),
);

apiClient.interceptors.response.use(
  (response) => {
    const payload = response.data as BackendEnvelope<unknown>;
    if (payload && typeof payload === 'object' && 'data' in payload && 'success' in payload) {
      return payload.data;
    }
    return response.data;
  },
  (error: AxiosError<BackendEnvelope<unknown>>) => {
    const rawMsg =
      error.response?.data?.error?.message ??
      error.response?.data?.message ??
      error.message ??
      'Terjadi kesalahan jaringan';
    const message = Array.isArray(rawMsg) ? rawMsg.join(', ') : rawMsg;
    return Promise.reject(new Error(message));
  },
);

export function getApiErrorMessage(err: unknown, fallback = 'Permintaan gagal diproses'): string {
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
}
