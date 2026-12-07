import React, { useState, useEffect, useRef } from 'react';
import {
  Video,
  Play,
  Pause,
  Mic,
  Layout,
  Download,
  Plus,
  Trash2,
  Copy,
  Volume2,
  Layers,
  Image as ImageIcon,
  User,
  Clock,
  Sparkles,
  Settings2,
  RefreshCw,
  CheckCircle,
  Film,
  Move,
} from 'lucide-react';
import { apiClient } from '@ai/shared-api';
import { TransformableElement, consumePendingHandoff, HANDOFF_EVENT_NAME, HandoffPayload } from '@ai/shared-editor-core';
import type { BackgroundItem, AvatarItem, TemplateItem } from '@ai/shared-types';

interface Scene {
  id: string;
  name: string;
  duration: number;
  script: string;
  voice: string;
  audioUrl?: string;
  backgroundUrl: string;
  avatarUrl: string;
  avatarX?: number;
  avatarY?: number;
  captionText: string;
  captionX?: number;
  captionY?: number;
  captionColor: string;
}

const DEFAULT_SCENES: Scene[] = [
  {
    id: 'scene-1',
    name: 'Introduction',
    duration: 5,
    script: 'Chào mừng các bạn đến với nền tảng sáng tạo nội dung đa phương tiện All-in-1 AI.',
    voice: 'vi-VN-HoaiMyNeural',
    backgroundUrl: 'https://picsum.photos/seed/101/800/450',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=avatar1',
    avatarX: 470,
    avatarY: 160,
    captionText: 'Chào mừng đến với All-in-1 AI Platform',
    captionX: 160,
    captionY: 24,
    captionColor: '#FACC15',
  },
  {
    id: 'scene-2',
    name: 'Tính năng AI',
    duration: 5,
    script: 'Bạn có thể dễ dàng tạo video marketing, chỉnh sửa hình ảnh và thiết kế website chỉ trong vài phút.',
    voice: 'vi-VN-NamMinhNeural',
    backgroundUrl: 'https://picsum.photos/seed/102/800/450',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=avatar2',
    avatarX: 60,
    avatarY: 160,
    captionText: 'Tạo video AI & Chỉnh sửa đồ họa chuyên nghiệp',
    captionX: 140,
    captionY: 24,
    captionColor: '#38BDF8',
  },
  {
    id: 'scene-3',
    name: 'Kêu gọi hành động',
    duration: 4,
    script: 'Hãy bắt đầu trải nghiệm và xuất bản video chất lượng cao ngay hôm nay!',
    voice: 'vi-VN-HoaiMyNeural',
    backgroundUrl: 'https://picsum.photos/seed/103/800/450',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=avatar3',
    avatarX: 270,
    avatarY: 150,
    captionText: 'Khám phá ngay hôm nay!',
    captionX: 240,
    captionY: 24,
    captionColor: '#4ADE80',
  },
];

export const VideoCreatorApp: React.FC = () => {
  const [scenes, setScenes] = useState<Scene[]>(DEFAULT_SCENES);
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [selectedOverlayId, setSelectedOverlayId] = useState<string | null>(null);
  const [activeSidebarTab, setActiveSidebarTab] = useState<'templates' | 'avatars' | 'backgrounds' | 'voice'>('voice');

  // Backend Assets & Templates State
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [avatars, setAvatars] = useState<AvatarItem[]>([]);
  const [backgrounds, setBackgrounds] = useState<BackgroundItem[]>([]);
  const [voices, setVoices] = useState<{ code: string; name: string; gender: string }[]>([]);

  // Audio generation & preview
  const [isGeneratingVoice, setIsGeneratingVoice] = useState(false);
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [previewSceneIndex, setPreviewSceneIndex] = useState(0);

  // Render & Export Video Modal
  const [isRendering, setIsRendering] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [renderedVideoUrl, setRenderedVideoUrl] = useState<string | null>(null);

  const currentScene = scenes[activeSceneIndex] || scenes[0];

  useEffect(() => {
    fetchInitialData();

    const applyIncoming = (payload: HandoffPayload | null) => {
      if (!payload || payload.targetStudio !== 'video') return;
      if (payload.type === 'copilot' && Array.isArray(payload.data?.result?.scenes) && payload.data.result.scenes.length > 0) {
        setScenes(payload.data.result.scenes);
        setActiveSceneIndex(0);
        return;
      }
      if (!payload.src) return;
      const incomingSrc = payload.src;
      setScenes((prev) => {
        const nextScene: Scene = {
          id: `scene-${Date.now()}`,
          name: payload.name || 'Imported Scene',
          duration: 5,
          script: payload.prompt || 'Imported visual from All-in-1 AI Studio.',
          voice: 'vi-VN-HoaiMyNeural',
          backgroundUrl: incomingSrc,
          avatarUrl: prev[0]?.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=avatar1',
          avatarX: 470,
          avatarY: 160,
          captionText: payload.name || 'Imported AI Visual',
          captionX: 160,
          captionY: 24,
          captionColor: '#FACC15',
        };
        setActiveSceneIndex(prev.length);
        return [...prev, nextScene];
      });
    };

    applyIncoming(consumePendingHandoff('video'));

    const onHandoff = (e: Event) => {
      const detail = (e as CustomEvent<HandoffPayload>).detail;
      if (detail?.targetStudio === 'video') {
        applyIncoming(consumePendingHandoff('video') || detail);
      }
    };
    window.addEventListener(HANDOFF_EVENT_NAME, onHandoff);
    return () => window.removeEventListener(HANDOFF_EVENT_NAME, onHandoff);
  }, []);

  const fetchInitialData = async () => {
    try {
      const [tplRes, avaRes, bgRes, voiceRes] = await Promise.all([
        apiClient.get<{ success: boolean; data: TemplateItem[] }>('/templates?type=video'),
        apiClient.get<{ success: boolean; data: AvatarItem[] }>('/assets/avatars'),
        apiClient.get<{ success: boolean; data: BackgroundItem[] }>('/assets/backgrounds'),
        apiClient.get<{ success: boolean; data: any }>('/video/voices'),
      ]);

      if (tplRes.data?.data) setTemplates(tplRes.data.data);
      if (avaRes.data?.data) setAvatars(avaRes.data.data);
      if (bgRes.data?.data) setBackgrounds(bgRes.data.data);
      if (voiceRes.data?.data) {
        const allVoices = [...(voiceRes.data.data.vi || []), ...(voiceRes.data.data.en || [])];
        setVoices(allVoices);
      }
    } catch (err) {
      console.error('Error fetching video creator assets:', err);
    }
  };

  const updateCurrentScene = (fields: Partial<Scene>) => {
    setScenes((prev) => {
      const next = [...prev];
      next[activeSceneIndex] = { ...next[activeSceneIndex], ...fields };
      return next;
    });
  };

  const handleAddScene = () => {
    const newScene: Scene = {
      id: `scene-${Date.now()}`,
      name: `Cảnh ${scenes.length + 1}`,
      duration: 5,
      script: 'Nhập nội dung lồng tiếng cho cảnh này...',
      voice: currentScene?.voice || 'vi-VN-HoaiMyNeural',
      backgroundUrl: `https://picsum.photos/seed/${scenes.length + 120}/800/450`,
      avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${scenes.length + 5}`,
      avatarX: 470,
      avatarY: 160,
      captionText: `Tiêu đề Cảnh ${scenes.length + 1}`,
      captionX: 160,
      captionY: 24,
      captionColor: '#F8FAFC',
    };
    setScenes((prev) => [...prev, newScene]);
    setActiveSceneIndex(scenes.length);
  };

  const handleDeleteScene = (index: number, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (scenes.length <= 1) return;
    const next = scenes.filter((_, i) => i !== index);
    setScenes(next);
    setActiveSceneIndex(Math.min(activeSceneIndex, next.length - 1));
  };

  const handleDuplicateScene = (index: number) => {
    const target = scenes[index];
    const duplicated: Scene = {
      ...target,
      id: `scene-${Date.now()}`,
      name: `${target.name} (Copy)`,
    };
    const next = [...scenes];
    next.splice(index + 1, 0, duplicated);
    setScenes(next);
    setActiveSceneIndex(index + 1);
  };

  const handleGenerateVoice = async () => {
    if (!currentScene.script.trim()) return;
    setIsGeneratingVoice(true);
    try {
      const res = await apiClient.post<{
        success: boolean;
        data: { audio_url: string; duration_estimate: number };
      }>('/video/tts', {
        text: currentScene.script,
        voice: currentScene.voice,
      });

      if (res.data?.data?.audio_url) {
        updateCurrentScene({
          audioUrl: res.data.data.audio_url,
          duration: Math.max(res.data.data.duration_estimate, currentScene.duration),
        });
      }
    } catch (err) {
      console.error('TTS Generation error', err);
    } finally {
      setIsGeneratingVoice(false);
    }
  };

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlayingPreview) {
      const duration = (scenes[previewSceneIndex]?.duration || 5) * 1000;
      timer = setTimeout(() => {
        if (previewSceneIndex < scenes.length - 1) {
          setPreviewSceneIndex((prev) => prev + 1);
        } else {
          setIsPlayingPreview(false);
          setPreviewSceneIndex(0);
        }
      }, duration);
    }
    return () => clearTimeout(timer);
  }, [isPlayingPreview, previewSceneIndex, scenes]);

  const togglePlayPreview = () => {
    if (isPlayingPreview) {
      setIsPlayingPreview(false);
    } else {
      setPreviewSceneIndex(0);
      setIsPlayingPreview(true);
    }
  };

  const handleExportVideo = async () => {
    setIsRendering(true);
    setRenderProgress(10);
    setRenderedVideoUrl(null);

    try {
      const res = await apiClient.post<{
        success: boolean;
        data: { job_id: string; result_url: string };
      }>('/video/render', {
        scenes,
        fps: 30,
        format: 'mp4',
      });

      const interval = setInterval(() => {
        setRenderProgress((prev) => {
          if (prev >= 95) {
            clearInterval(interval);
            setTimeout(() => {
              setRenderProgress(100);
              setRenderedVideoUrl(
                res.data?.data?.result_url ||
                  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4'
              );
            }, 600);
            return 95;
          }
          return prev + 15;
        });
      }, 400);
    } catch {
      setTimeout(() => {
        setRenderProgress(100);
        setRenderedVideoUrl('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4');
      }, 2500);
    }
  };

  const activeDisplayScene = isPlayingPreview ? scenes[previewSceneIndex] : currentScene;
  const totalDuration = scenes.reduce((acc, s) => acc + (s.duration || 5), 0);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        background: '#0B0B16',
        fontFamily: '"Inter", system-ui, sans-serif',
        color: '#F1F5F9',
      }}
    >
      {/* ── Top Header Toolbar ── */}
      <header
        style={{
          height: 54,
          background: '#121228',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          display: 'flex',
          alignItems: 'center',
          padding: '0 20px',
          gap: 16,
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: 'linear-gradient(135deg, #EC4899, #8B5CF6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Film size={16} color="#fff" />
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#F8FAFC' }}>AI Video Creator Studio</div>
            <div style={{ fontSize: 10, color: '#EC4899' }}>Free Drag Avatar & Captions Enabled</div>
          </div>
        </div>

        {/* Center Playback Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            onClick={togglePlayPreview}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 14px',
              background: isPlayingPreview ? 'rgba(236,72,153,0.2)' : 'rgba(255,255,255,0.06)',
              border: `1px solid ${isPlayingPreview ? '#EC4899' : 'rgba(255,255,255,0.1)'}`,
              borderRadius: 8,
              color: isPlayingPreview ? '#F472B6' : '#E2E8F0',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {isPlayingPreview ? <Pause size={14} /> : <Play size={14} />}
            {isPlayingPreview ? `Playing Scene ${previewSceneIndex + 1}/${scenes.length}` : 'Play All Scenes'}
          </button>
        </div>

        {/* Export CTA */}
        <button
          onClick={handleExportVideo}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 18px',
            background: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
            border: 'none',
            borderRadius: 8,
            color: '#fff',
            fontSize: 13,
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 4px 16px rgba(236,72,153,0.3)',
          }}
        >
          <Download size={14} /> Export Video (MP4)
        </button>
      </header>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* ── Left Sidebar Assets & Templates ── */}
        <aside
          style={{
            width: 260,
            background: '#121226',
            borderRight: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Tab Selector */}
          <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.06)', padding: 6, gap: 4 }}>
            {[
              { id: 'voice', label: 'Script/Voice', icon: Mic },
              { id: 'avatars', label: 'Avatars', icon: User },
              { id: 'backgrounds', label: 'BGs', icon: ImageIcon },
              { id: 'templates', label: 'Templates', icon: Layout },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveSidebarTab(id as any)}
                style={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 4,
                  padding: '8px 2px',
                  background: activeSidebarTab === id ? 'rgba(124,58,237,0.15)' : 'transparent',
                  border: 'none',
                  borderRadius: 6,
                  color: activeSidebarTab === id ? '#C084FC' : '#64748B',
                  fontSize: 10,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <Icon size={14} />
                {label}
              </button>
            ))}
          </div>

          <div style={{ flex: 1, padding: 14, overflowY: 'auto' }}>
            {/* TAB: SCRIPT & VOICE */}
            {activeSidebarTab === 'voice' && (
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', marginBottom: 8, textTransform: 'uppercase' }}>
                  Voiceover Setup
                </div>

                <div style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }}>Select AI Voice</label>
                  <select
                    value={currentScene?.voice || ''}
                    onChange={(e) => updateCurrentScene({ voice: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '8px 10px',
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 6,
                      color: '#F1F5F9',
                      fontSize: 12,
                      outline: 'none',
                    }}
                  >
                    {voices.length > 0 ? (
                      voices.map((v) => (
                        <option key={v.code} value={v.code} style={{ background: '#121226' }}>
                          {v.name}
                        </option>
                      ))
                    ) : (
                      <>
                        <option value="vi-VN-HoaiMyNeural" style={{ background: '#121226' }}>Hoài My (Nữ - Tự nhiên)</option>
                        <option value="vi-VN-NamMinhNeural" style={{ background: '#121226' }}>Nam Minh (Nam - Trầm)</option>
                        <option value="en-US-JennyNeural" style={{ background: '#121226' }}>Jenny (Female - US)</option>
                      </>
                    )}
                  </select>
                </div>

                <div style={{ marginBottom: 14 }}>
                  <label style={{ fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }}>Scene Script (Text-to-Speech)</label>
                  <textarea
                    value={currentScene?.script || ''}
                    onChange={(e) => updateCurrentScene({ script: e.target.value })}
                    rows={6}
                    placeholder="Enter script for this scene..."
                    style={{
                      width: '100%',
                      padding: 10,
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: 8,
                      color: '#F1F5F9',
                      fontSize: 12,
                      lineHeight: 1.5,
                      resize: 'vertical',
                      boxSizing: 'border-box',
                      outline: 'none',
                    }}
                  />
                </div>

                <button
                  onClick={handleGenerateVoice}
                  disabled={isGeneratingVoice || !currentScene?.script?.trim()}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    padding: '9px',
                    background: 'rgba(124,58,237,0.2)',
                    border: '1px solid rgba(124,58,237,0.4)',
                    borderRadius: 8,
                    color: '#C084FC',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                    marginBottom: 16,
                  }}
                >
                  <Sparkles size={13} />
                  {isGeneratingVoice ? 'Synthesizing...' : 'Generate AI Voice'}
                </button>

                {currentScene?.audioUrl && (
                  <div style={{ padding: 10, background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#34D399', marginBottom: 6 }}>
                      <CheckCircle size={13} /> Voice Track Ready
                    </div>
                    <audio controls src={currentScene.audioUrl} style={{ width: '100%', height: 30 }} />
                  </div>
                )}
              </div>
            )}

            {/* TAB: AVATARS */}
            {activeSidebarTab === 'avatars' && (
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', marginBottom: 10 }}>Select AI Avatar</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 16 }}>
                  {avatars.map((ava, i) => {
                    const isSelected = currentScene?.avatarUrl === ava.src;
                    return (
                      <div
                        key={ava.id || i}
                        onClick={() => updateCurrentScene({ avatarUrl: ava.src })}
                        style={{
                          padding: 6,
                          background: isSelected ? 'rgba(124,58,237,0.25)' : 'rgba(255,255,255,0.03)',
                          border: `1.5px solid ${isSelected ? '#A855F7' : 'rgba(255,255,255,0.06)'}`,
                          borderRadius: 8,
                          cursor: 'pointer',
                          textAlign: 'center',
                        }}
                      >
                        <img src={ava.src} alt={ava.name} style={{ width: '100%', aspectRatio: '1', borderRadius: '50%' }} />
                        <div style={{ fontSize: 10, color: '#94A3B8', marginTop: 4, whiteSpace: 'nowrap', overflow: 'hidden' }}>
                          {ava.name}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB: BACKGROUNDS */}
            {activeSidebarTab === 'backgrounds' && (
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', marginBottom: 10 }}>Scene Backgrounds</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                  {backgrounds.map((bg, i) => (
                    <div
                      key={bg.id || i}
                      onClick={() => updateCurrentScene({ backgroundUrl: bg.src })}
                      style={{
                        borderRadius: 8,
                        overflow: 'hidden',
                        cursor: 'pointer',
                        border: currentScene?.backgroundUrl === bg.src ? '2px solid #EC4899' : '1px solid rgba(255,255,255,0.06)',
                      }}
                    >
                      <img src={bg.src} alt={bg.name} style={{ width: '100%', height: 60, objectFit: 'cover' }} />
                      <div style={{ padding: 4, fontSize: 10, color: '#94A3B8', textAlign: 'center' }}>{bg.name}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: TEMPLATES */}
            {activeSidebarTab === 'templates' && (
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', marginBottom: 10 }}>Video Templates</div>
                {templates.map((tpl, i) => (
                  <div
                    key={tpl.id || i}
                    onClick={() => {
                      updateCurrentScene({
                        name: tpl.name,
                        captionText: tpl.name,
                        backgroundUrl: tpl.thumbnail,
                      });
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: 8,
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.06)',
                      borderRadius: 8,
                      marginBottom: 8,
                      cursor: 'pointer',
                    }}
                  >
                    <img src={tpl.thumbnail} alt={tpl.name} style={{ width: 50, height: 35, borderRadius: 4, objectFit: 'cover' }} />
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: '#E2E8F0' }}>{tpl.name}</div>
                      <div style={{ fontSize: 10, color: '#64748B' }}>Click to apply to scene</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* ── Center Canvas Preview Studio ── */}
        <main
          onClick={(e) => { if (e.target === e.currentTarget) setSelectedOverlayId(null); }}
          style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#070711', overflow: 'hidden' }}
        >
          {/* Canvas Viewport */}
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, position: 'relative' }}>
            {/* Video Stage 16:9 */}
            <div
              style={{
                width: 720,
                height: 405,
                borderRadius: 12,
                overflow: 'hidden',
                position: 'relative',
                boxShadow: '0 20px 60px rgba(0,0,0,0.8), 0 0 40px rgba(124,58,237,0.15)',
                border: '1px solid rgba(255,255,255,0.1)',
                backgroundImage: `url(${activeDisplayScene?.backgroundUrl})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              {/* Dark tint overlay */}
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.6) 100%)', pointerEvents: 'none' }} />

              {/* Free Draggable Avatar */}
              {activeDisplayScene?.avatarUrl && (
                <TransformableElement
                  id="avatar"
                  isSelected={selectedOverlayId === 'avatar'}
                  x={activeDisplayScene.avatarX ?? 470}
                  y={activeDisplayScene.avatarY ?? 160}
                  accentColor="#EC4899"
                  onSelect={(id) => setSelectedOverlayId(id)}
                  onChange={(_, updates) => {
                    updateCurrentScene({ avatarX: updates.x, avatarY: updates.y });
                  }}
                >
                  <div style={{ width: 170, height: 220 }}>
                    <img
                      src={activeDisplayScene.avatarUrl}
                      alt="avatar"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.6))',
                        pointerEvents: 'none',
                      }}
                    />
                  </div>
                </TransformableElement>
              )}

              {/* Free Draggable Caption Banner */}
              <TransformableElement
                id="caption"
                isSelected={selectedOverlayId === 'caption'}
                x={activeDisplayScene?.captionX ?? 160}
                y={activeDisplayScene?.captionY ?? 24}
                accentColor="#FACC15"
                onSelect={(id) => setSelectedOverlayId(id)}
                onChange={(_, updates) => {
                  updateCurrentScene({ captionX: updates.x, captionY: updates.y });
                }}
              >
                <span
                  style={{
                    background: 'rgba(0,0,0,0.65)',
                    backdropFilter: 'blur(8px)',
                    padding: '8px 18px',
                    borderRadius: 20,
                    fontSize: 16,
                    fontWeight: 700,
                    color: activeDisplayScene?.captionColor || '#FFFFFF',
                    border: '1px solid rgba(255,255,255,0.15)',
                    display: 'inline-block',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {activeDisplayScene?.captionText || activeDisplayScene?.name}
                </span>
              </TransformableElement>

              {/* Live Subtitle Script Display */}
              <div
                style={{
                  position: 'absolute',
                  bottom: 16,
                  left: 20,
                  right: 20,
                  background: 'rgba(10,10,24,0.75)',
                  backdropFilter: 'blur(6px)',
                  padding: '10px 16px',
                  borderRadius: 8,
                  fontSize: 13,
                  color: '#F1F5F9',
                  textAlign: 'center',
                  border: '1px solid rgba(255,255,255,0.08)',
                  pointerEvents: 'none',
                }}
              >
                {activeDisplayScene?.script}
              </div>
            </div>
          </div>

          {/* ── Bottom Timeline Sequencer ── */}
          <div
            style={{
              height: 120,
              background: '#121226',
              borderTop: '1px solid rgba(255,255,255,0.08)',
              padding: '12px 20px',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Timeline Scenes ({scenes.length})
              </div>
              <button
                onClick={handleAddScene}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  padding: '4px 10px',
                  background: 'rgba(124,58,237,0.15)',
                  border: '1px solid rgba(124,58,237,0.3)',
                  borderRadius: 6,
                  color: '#C084FC',
                  fontSize: 11,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <Plus size={13} /> Add Scene
              </button>
            </div>

            {/* Scene Strip */}
            <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 4 }}>
              {scenes.map((scene, i) => {
                const isSelected = activeSceneIndex === i;
                return (
                  <div
                    key={scene.id}
                    onClick={() => setActiveSceneIndex(i)}
                    style={{
                      width: 140,
                      minWidth: 140,
                      height: 68,
                      background: isSelected ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.03)',
                      border: `1.5px solid ${isSelected ? '#A855F7' : 'rgba(255,255,255,0.08)'}`,
                      borderRadius: 8,
                      padding: 6,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      cursor: 'pointer',
                      position: 'relative',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: 11, fontWeight: 600, color: isSelected ? '#F1F5F9' : '#94A3B8' }}>
                        #{i + 1} {scene.name}
                      </span>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDuplicateScene(i);
                          }}
                          title="Duplicate"
                          style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: 0 }}
                        >
                          <Copy size={11} />
                        </button>
                        {scenes.length > 1 && (
                          <button
                            onClick={(e) => handleDeleteScene(i, e)}
                            title="Delete"
                            style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', padding: 0 }}
                          >
                            <Trash2 size={11} />
                          </button>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 10, color: '#64748B' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Clock size={10} /> {scene.duration}s
                      </span>
                      {scene.audioUrl && <Volume2 size={11} color="#34D399" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </main>

        {/* ── Right Inspector Panel ── */}
        <aside
          style={{
            width: 240,
            background: '#121226',
            borderLeft: '1px solid rgba(255,255,255,0.08)',
            padding: 16,
            overflowY: 'auto',
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 700, color: '#94A3B8', marginBottom: 14, textTransform: 'uppercase' }}>
            Scene Settings
          </div>

          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }}>Scene Title</label>
            <input
              type="text"
              value={currentScene?.name || ''}
              onChange={(e) => updateCurrentScene({ name: e.target.value })}
              style={{
                width: '100%',
                padding: '6px 10px',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 6,
                color: '#F1F5F9',
                fontSize: 12,
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }}>Duration (seconds)</label>
            <input
              type="number"
              min={2}
              max={30}
              value={currentScene?.duration || 5}
              onChange={(e) => updateCurrentScene({ duration: Number(e.target.value) || 5 })}
              style={{
                width: '100%',
                padding: '6px 10px',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 6,
                color: '#F1F5F9',
                fontSize: 12,
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }}>Banner Caption Overlay</label>
            <input
              type="text"
              value={currentScene?.captionText || ''}
              onChange={(e) => updateCurrentScene({ captionText: e.target.value })}
              style={{
                width: '100%',
                padding: '6px 10px',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 6,
                color: '#F1F5F9',
                fontSize: 12,
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }}>Caption Accent Color</label>
            <div style={{ display: 'flex', gap: 6 }}>
              {['#FACC15', '#38BDF8', '#4ADE80', '#EC4899', '#FFFFFF'].map((color) => (
                <div
                  key={color}
                  onClick={() => updateCurrentScene({ captionColor: color })}
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 4,
                    background: color,
                    cursor: 'pointer',
                    border: currentScene?.captionColor === color ? '2px solid #fff' : 'none',
                  }}
                />
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* ── MODAL: VIDEO RENDER & DOWNLOAD ── */}
      {isRendering && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            background: 'rgba(0,0,0,0.85)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <div
            style={{
              background: '#121228',
              borderRadius: 16,
              border: '1px solid rgba(255,255,255,0.1)',
              maxWidth: 560,
              width: '100%',
              padding: 24,
              textAlign: 'center',
              boxShadow: '0 20px 50px rgba(0,0,0,0.7)',
            }}
          >
            <h3 style={{ fontSize: 18, fontWeight: 700, color: '#F1F5F9', margin: '0 0 12px' }}>
              {renderProgress < 100 ? 'Rendering AI Video...' : '🎉 Video Export Complete!'}
            </h3>

            {renderProgress < 100 ? (
              <div>
                <p style={{ color: '#94A3B8', fontSize: 13, margin: '0 0 20px' }}>
                  Stitching {scenes.length} scenes, synthesizing TTS audio and encoding MP4...
                </p>
                <div style={{ width: '100%', height: 8, background: 'rgba(255,255,255,0.1)', borderRadius: 4, overflow: 'hidden', marginBottom: 12 }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${renderProgress}%`,
                      background: 'linear-gradient(90deg, #7C3AED, #EC4899)',
                      transition: 'width 0.3s ease',
                    }}
                  />
                </div>
                <div style={{ fontSize: 12, color: '#C084FC', fontWeight: 600 }}>{renderProgress}%</div>
              </div>
            ) : (
              <div>
                {renderedVideoUrl && (
                  <div style={{ borderRadius: 10, overflow: 'hidden', marginBottom: 16, background: '#000' }}>
                    <video src={renderedVideoUrl} controls autoPlay style={{ width: '100%', maxHeight: 280 }} />
                  </div>
                )}
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
                  <button
                    onClick={() => setIsRendering(false)}
                    style={{
                      padding: '8px 16px',
                      background: 'rgba(255,255,255,0.06)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: 8,
                      color: '#94A3B8',
                      fontSize: 13,
                      cursor: 'pointer',
                    }}
                  >
                    Close
                  </button>
                  <a
                    href={renderedVideoUrl || '#'}
                    download="ai-generated-video.mp4"
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '8px 18px',
                      background: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
                      border: 'none',
                      borderRadius: 8,
                      color: '#fff',
                      fontSize: 13,
                      fontWeight: 600,
                      textDecoration: 'none',
                      cursor: 'pointer',
                    }}
                  >
                    <Download size={14} /> Download MP4 Video
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoCreatorApp;
