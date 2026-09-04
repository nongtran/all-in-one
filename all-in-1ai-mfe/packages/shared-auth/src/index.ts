import type { UserProfile } from '@ai/shared-types';

// ─── LocalStorage Keys ───────────────────────────────────────────────────────
const SESSION_KEY = process.env.REACT_APP_SESSION_KEY || 'ai_platform_user_session';
const LANG_KEY = 'ai_platform_language';

// ─── Auth Utilities ──────────────────────────────────────────────────────────
export function getCurrentUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

export function setCurrentUser(user: UserProfile): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export function clearAuthData(): void {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(LANG_KEY);
}

export function isAuthenticated(): boolean {
  const user = getCurrentUser();
  return !!user?.access_token;
}

export function getAccessToken(): string | null {
  return getCurrentUser()?.access_token ?? null;
}

export function getRefreshToken(): string | null {
  return getCurrentUser()?.refresh_token ?? null;
}

export function updateTokens(accessToken: string, refreshToken?: string): void {
  const user = getCurrentUser();
  if (user) {
    user.access_token = accessToken;
    if (refreshToken) {
      user.refresh_token = refreshToken;
    }
    setCurrentUser(user);
  }
}

export function getUserLanguage(): string {
  return localStorage.getItem(LANG_KEY) || 'vi';
}

export function setUserLanguage(lang: string): void {
  localStorage.setItem(LANG_KEY, lang);
}
