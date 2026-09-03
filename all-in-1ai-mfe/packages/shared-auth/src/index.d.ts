import type { UserProfile } from '@ai/shared-types';
export declare function getCurrentUser(): UserProfile | null;
export declare function setCurrentUser(user: UserProfile): void;
export declare function clearAuthData(): void;
export declare function isAuthenticated(): boolean;
export declare function getAccessToken(): string | null;
export declare function getRefreshToken(): string | null;
export declare function getUserLanguage(): string;
export declare function setUserLanguage(lang: string): void;
//# sourceMappingURL=index.d.ts.map