export type StudioTarget = 'editor' | 'video' | 'web-builder' | 'cards' | 'diagrams' | 'images';

export interface HandoffPayload {
  type: 'image' | 'diagram' | 'template' | 'copilot';
  src?: string;
  name?: string;
  prompt?: string;
  data?: any;
  sourceStudio: StudioTarget;
  targetStudio: StudioTarget;
  createdAt: number;
}

const HANDOFF_STORAGE_KEY = 'ai_platform_handoff_payload';
export const HANDOFF_EVENT_NAME = 'ai-platform:handoff';

const STUDIO_ROUTES: Record<StudioTarget, string> = {
  editor: '#/studio/editor',
  video: '#/studio/video',
  'web-builder': '#/studio/web-builder',
  cards: '#/studio/cards',
  diagrams: '#/studio/diagrams',
  images: '#/studio/images',
};

/**
 * Send an asset from one MFE studio to another and navigate to the target studio.
 */
export function sendAssetToStudio(
  payload: Omit<HandoffPayload, 'createdAt'>,
  navigate = true
): void {
  const fullPayload: HandoffPayload = {
    ...payload,
    createdAt: Date.now(),
  };

  try {
    localStorage.setItem(HANDOFF_STORAGE_KEY, JSON.stringify(fullPayload));
  } catch (err) {
    console.error('[handoff] Failed to persist handoff payload', err);
  }

  window.dispatchEvent(new CustomEvent<HandoffPayload>(HANDOFF_EVENT_NAME, { detail: fullPayload }));

  if (navigate) {
    const targetHash = STUDIO_ROUTES[payload.targetStudio];
    if (targetHash && window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
  }
}

/**
 * Consume a pending handoff payload targeted at `targetStudio`, clearing it once read.
 */
export function consumePendingHandoff(targetStudio: StudioTarget): HandoffPayload | null {
  try {
    const raw = localStorage.getItem(HANDOFF_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as HandoffPayload;
    if (parsed.targetStudio !== targetStudio) return null;
    // Ignore stale handoffs older than 5 minutes
    if (Date.now() - (parsed.createdAt || 0) > 5 * 60 * 1000) {
      localStorage.removeItem(HANDOFF_STORAGE_KEY);
      return null;
    }
    localStorage.removeItem(HANDOFF_STORAGE_KEY);
    return parsed;
  } catch {
    return null;
  }
}
