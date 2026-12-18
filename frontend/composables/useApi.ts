import { useAuth } from '~/composables/useAuth';

export class ApiRequestError extends Error {
  readonly status: number;
  readonly data?: unknown;

  constructor(status: number, message: string, data?: unknown) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.data = data;
  }
}

type RequestOptions = Omit<RequestInit, 'body'> & {
  body?: BodyInit | null | undefined;
  skipAuthRefresh?: boolean;
};

function apiBaseUrl(): string {
  const base = String(useRuntimeConfig().public.apiBase ?? 'http://localhost:3001/api');
  const trimmed = base.replace(/\/+$/, '');
  return trimmed.endsWith('/v1') ? trimmed : `${trimmed}/v1`;
}

function errorMessageFrom(data: unknown): string {
  if (typeof data === 'string') return data;
  if (data && typeof data === 'object') {
    const record = data as Record<string, unknown>;
    if (typeof record.message === 'string') return record.message;
    if (Array.isArray(record.message)) return record.message.map((item) => String(item)).join('; ');
    if (typeof record.error === 'string') return record.error;
  }
  return 'Erreur inconnue';
}

export function useApi() {
  const { authFetch } = useAuth();

  async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const response = await authFetch(path, options);
    if (!response.ok) {
      let data: unknown = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }
      throw new ApiRequestError(response.status, errorMessageFrom(data), data);
    }
    if (response.status === 204) return undefined as T;
    return (await response.json()) as T;
  }

  return {
    get: <T>(path: string, options?: RequestOptions) => request<T>(path, { ...options, method: 'GET' }),
    post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
      request<T>(path, {
        ...options,
        method: 'POST',
        body: body === undefined ? undefined : JSON.stringify(body)
      }),
    put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
      request<T>(path, {
        ...options,
        method: 'PUT',
        body: body === undefined ? undefined : JSON.stringify(body)
      }),
    patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
      request<T>(path, {
        ...options,
        method: 'PATCH',
        body: body === undefined ? undefined : JSON.stringify(body)
      }),
    del: <T>(path: string, options?: RequestOptions) => request<T>(path, { ...options, method: 'DELETE' })
  };
}
