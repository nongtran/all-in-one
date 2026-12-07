export interface BrandKit {
  brandName: string;
  tagline: string;
  primaryColor: string;
  accentColor: string;
  bgColor: string;
  themeGradient: string;
  website: string;
  email: string;
  phone: string;
  location: string;
}

const BRAND_KIT_STORAGE_KEY = 'ai_platform_brand_kit';
export const BRAND_KIT_EVENT_NAME = 'ai-platform:brand-kit';

export const DEFAULT_BRAND_KIT: BrandKit = {
  brandName: 'NEXUS AI LABS',
  tagline: 'Autonomous Creative Intelligence',
  primaryColor: '#7C3AED',
  accentColor: '#EC4899',
  bgColor: '#0F0F1E',
  themeGradient: 'linear-gradient(135deg, #1E1B4B 0%, #312E81 50%, #4338CA 100%)',
  website: 'https://nexus-ai.studio',
  email: 'hello@nexus-ai.studio',
  phone: '+1 (555) 019-2834',
  location: 'San Francisco, CA',
};

export function getBrandKit(): BrandKit {
  try {
    const raw = localStorage.getItem(BRAND_KIT_STORAGE_KEY);
    if (!raw) return DEFAULT_BRAND_KIT;
    return { ...DEFAULT_BRAND_KIT, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_BRAND_KIT;
  }
}

export function saveBrandKit(kit: BrandKit): void {
  try {
    localStorage.setItem(BRAND_KIT_STORAGE_KEY, JSON.stringify(kit));
  } catch (err) {
    console.error('[brandKit] Failed to save brand kit', err);
  }
  window.dispatchEvent(new CustomEvent<BrandKit>(BRAND_KIT_EVENT_NAME, { detail: kit }));
}
