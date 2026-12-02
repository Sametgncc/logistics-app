import axios, { AxiosError } from 'axios';
import { API_URL } from '@/lib/config';
import type { ApiErrorBody } from './types';

/** Uygulama genelinde yakalanan, mesajı Türkçe gösterilebilir hata. */
export class ApiError extends Error {
  status?: number;
  fieldErrors?: Record<string, string>;
  constructor(message: string, status?: number, fieldErrors?: Record<string, string>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Token ve 401 davranışı session store tarafından bağlanır (döngüsel import olmasın diye).
let getToken: () => string | null = () => null;
let onUnauthorized: () => void = () => {};

export function bindAuth(opts: { getToken: () => string | null; onUnauthorized: () => void }) {
  getToken = opts.getToken;
  onUnauthorized = opts.onUnauthorized;
}

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error: AxiosError<ApiErrorBody | string>) => {
    if (!error.response) {
      return Promise.reject(
        new ApiError('Sunucuya ulaşılamadı. İnternet bağlantını ve API adresini kontrol et.'),
      );
    }
    const { status, data } = error.response;
    if (status === 401 && getToken()) onUnauthorized();

    let message = 'Beklenmeyen bir hata oluştu.';
    let fieldErrors: Record<string, string> | undefined;
    if (typeof data === 'string' && data) message = data;
    else if (data && typeof data === 'object') {
      fieldErrors = data.errors;
      message = data.message ?? (fieldErrors ? Object.values(fieldErrors)[0] : message);
    }
    if (status === 403) message = 'Bu işlem için yetkin yok.';
    return Promise.reject(new ApiError(message, status, fieldErrors));
  },
);

export const errorMessage = (e: unknown) =>
  e instanceof Error ? e.message : 'Beklenmeyen bir hata oluştu.';
