// ─── LocalStorage Keys ───────────────────────────────────────────────────────
const SESSION_KEY = process.env.REACT_APP_SESSION_KEY || 'ai_platform_user_session';
const LANG_KEY = 'ai_platform_language';
// ─── Auth Utilities ──────────────────────────────────────────────────────────
export function getCurrentUser() {
    try {
        const raw = localStorage.getItem(SESSION_KEY);
        if (!raw)
            return null;
        return JSON.parse(raw);
    }
    catch {
        return null;
    }
}
export function setCurrentUser(user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}
export function clearAuthData() {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(LANG_KEY);
}
export function isAuthenticated() {
    const user = getCurrentUser();
    return !!user?.access_token;
}
export function getAccessToken() {
    return getCurrentUser()?.access_token ?? null;
}
export function getRefreshToken() {
    return getCurrentUser()?.refresh_token ?? null;
}
export function getUserLanguage() {
    return localStorage.getItem(LANG_KEY) || 'vi';
}
export function setUserLanguage(lang) {
    localStorage.setItem(LANG_KEY, lang);
}
//# sourceMappingURL=index.js.map