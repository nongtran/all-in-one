// ─── Common Response Wrapper ─────────────────────────────────────────────────
export interface CommonResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  errors?: string[];
}

// ─── Asset Types ─────────────────────────────────────────────────────────────
export interface ImageItem {
  id: string;
  name: string;
  src: string;
  width: number;
  height: number;
  tags?: string[];
}

export interface BackgroundItem {
  id: string;
  name: string;
  src: string;
  thumbnail?: string;
  type?: 'color' | 'gradient' | 'image' | 'texture';
}

export interface ShapeItem {
  id: string;
  name: string;
  src: string;
  type?: 'svg' | 'canvas';
  shapeType?: string;
  svgPath?: string;
  viewBox?: string;
}

export interface AvatarItem {
  id: string;
  name: string;
  src: string;
  thumbnail?: string;
  language?: string;
}

export interface TemplateItem {
  id: string;
  name: string;
  thumbnail: string;
  type: 'video' | 'image' | 'card' | 'web';
  data?: Record<string, unknown>;
  category?: string;
  createdAt?: string;
  updatedAt?: string;
}

// ─── User / Auth Types ───────────────────────────────────────────────────────
export interface UserProfile {
  id: number | string;
  email: string;
  name?: string;
  full_name?: string;
  calling_name?: string;
  avatar?: string;
  avatarURL?: string;
  access_token?: string;
  refresh_token?: string;
  expire_time?: number;
  default_language?: string;
  role?: number;
  status?: number;
}

// ─── Pagination ──────────────────────────────────────────────────────────────
export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
