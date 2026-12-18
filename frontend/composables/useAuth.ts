import { computed } from 'vue';
import { navigateTo } from 'nuxt/app';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
  isActive?: boolean;
  lastLoginAt?: string | null;
  createdAt?: string;
  mustChangePassword?: boolean;
}

interface LoginResponse {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

interface RefreshResponse {
  accessToken: string;
  refreshToken?: string;
}

const REFRESH_KEY = 'parking:refresh-token';
type RefreshStorage = 'local' | 'session';

let refreshPromise: Promise<boolean> | null = null;

function readRefreshToken(): { token: string; storage: RefreshStorage } | null {
  if (!import.meta.client) return null;
  try {
    const local = window.localStorage.getItem(REFRESH_KEY);
    if (local) return { token: local, storage: 'local' };
    const session = window.sessionStorage.getItem(REFRESH_KEY);
    if (session) return { token: session, storage: 'session' };
  } catch {
    return null;
  }
  return null;
}

export function useAuth() {
  const accessToken = useState<string | null>('parking:access-token', () => null);
  const user = useState<AuthUser | null>('parking:user', () => null);
  const config = useRuntimeConfig();

  const base = (() => {
    const trimmed = String(config.public.apiBase ?? 'http://localhost:3001/api').replace(/\/+$/, '');
    return trimmed.endsWith('/v1') ? trimmed : `${trimmed}/v1`;
  })();

  const isAuthenticated = computed(() => Boolean(accessToken.value && user.value));

  function persistTokens(access: string, refresh: string | null, storage: RefreshStorage): void {
    accessToken.value = access;
    if (!refresh) return;
    try {
      if (storage === 'local') window.localStorage.setItem(REFRESH_KEY, refresh);
      else window.sessionStorage.setItem(REFRESH_KEY, refresh);
    } catch {
      // Le stockage peut être bloqué (mode privé) : la session reste en mémoire.
    }
  }

  function clearSession(): void {
    accessToken.value = null;
    user.value = null;
    try {
      window.localStorage.removeItem(REFRESH_KEY);
      window.sessionStorage.removeItem(REFRESH_KEY);
    } catch {
      // Ignore : le stockage peut être indisponible.
    }
  }

  async function refreshSession(): Promise<boolean> {
    if (refreshPromise) return refreshPromise;
    refreshPromise = (async () => {
      const stored = readRefreshToken();
      if (!stored) return false;
      try {
        const response = await fetch(`${base}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: stored.token })
        });
        if (!response.ok) return false;
        const data = (await response.json()) as RefreshResponse;
        persistTokens(data.accessToken, data.refreshToken ?? stored.token, stored.storage);
        const meResponse = await fetch(`${base}/auth/me`, {
          headers: { Authorization: `Bearer ${data.accessToken}` }
        });
        if (meResponse.ok) {
          const meData = (await meResponse.json()) as AuthUser;
          user.value = { ...meData, role: meData.role.toLowerCase() };
        } else user.value = null;
        return true;
      } catch {
        return false;
      } finally {
        refreshPromise = null;
      }
    })();
    return refreshPromise;
  }

  async function authFetch(
    path: string,
    options: RequestInit & { skipAuthRefresh?: boolean } = {}
  ): Promise<Response> {
    const { skipAuthRefresh, ...init } = options;
    const headers = new Headers(init.headers);
    if (accessToken.value) headers.set('Authorization', `Bearer ${accessToken.value}`);
    if (init.body && !headers.has('Content-Type') && !(init.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
    }
    const send = async (retry: boolean): Promise<Response> => {
      const response = await fetch(`${base}${path}`, { ...init, headers });
      if (response.status === 401 && retry && !skipAuthRefresh) {
        const refreshed = await refreshSession();
        if (refreshed) {
          headers.set('Authorization', `Bearer ${accessToken.value ?? ''}`);
          return fetch(`${base}${path}`, { ...init, headers });
        }
        clearSession();
      }
      return response;
    };
    return send(true);
  }

  async function login(email: string, password: string, rememberMe: boolean, redirectTo?: string): Promise<AuthUser> {
    const response = await fetch(`${base}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (!response.ok) {
      clearSession();
      throw new Error('Identifiant ou mot de passe incorrect.');
    }
    const data = (await response.json()) as LoginResponse;
    persistTokens(data.accessToken, data.refreshToken, rememberMe ? 'local' : 'session');
    user.value = { ...data.user, role: data.user.role.toLowerCase() };
    console.log('[Auth] Connexion réussie — utilisateur:', { email: data.user.email, role: data.user.role.toLowerCase(), name: data.user.name });
    
    // Redirect based on mustChangePassword first, then role, then the requested route
    const safeRedirect = typeof redirectTo === 'string' && redirectTo.startsWith('/') && !redirectTo.startsWith('//')
      ? redirectTo
      : null;

    if (data.user.mustChangePassword) {
      await navigateTo('/change-password');
    } else if (safeRedirect) {
      await navigateTo(safeRedirect);
    } else {
      const targetRoute = data.user.role.toLowerCase() === 'agent' ? '/entree' : '/dashboard';
      await navigateTo(targetRoute);
    }
    
    return data.user;
  }

  async function fetchMe(): Promise<AuthUser> {
    const response = await authFetch('/auth/me');
    if (!response.ok) throw new Error('Session invalide.');
    const data = (await response.json()) as AuthUser;
    user.value = { ...data, role: data.role.toLowerCase() };
    return { ...data, role: data.role.toLowerCase() };
  }

  async function ensureSession(): Promise<boolean> {
    if (accessToken.value && user.value) return true;
    if (!readRefreshToken()) return false;
    const refreshed = await refreshSession();
    if (!refreshed) {
      clearSession();
      return false;
    }
    if (!user.value) {
      try {
        await fetchMe();
      } catch {
        clearSession();
        return false;
      }
    }
    return true;
  }

  async function logout(): Promise<void> {
    try {
      // Lire le refresh token actuel
      const stored = readRefreshToken();
      // Envoyer le refresh token pour le révoquer côté serveur
      if (stored) {
        await authFetch('/auth/logout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: stored.token })
        });
      } else {
        await authFetch('/auth/logout', { method: 'POST' });
      }
    } catch {
      // Le logout serveur est best-effort : le client nettoie quand même.
    }
    clearSession();
    await navigateTo('/login');
  }

  return {
    accessToken,
    user,
    isAuthenticated,
    login,
    logout,
    fetchMe,
    ensureSession,
    authFetch,
    refreshSession,
    clearSession
  };
}
