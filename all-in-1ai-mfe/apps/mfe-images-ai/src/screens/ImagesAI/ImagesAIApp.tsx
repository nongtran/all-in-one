import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Image as ImageIcon,
  Grid,
  Search,
  Download,
  Copy,
  Trash2,
  RefreshCw,
  Sliders,
  Maximize2,
  ExternalLink,
  Check,
  Zap,
  Wand2,
  Filter,
  Paintbrush2,
  Video,
} from 'lucide-react';
import { apiClient } from '@ai/shared-api';
import { sendAssetToStudio } from '@ai/shared-editor-core';
import type { ImageItem } from '@ai/shared-types';

type Tab = 'create' | 'inspiration' | 'gallery';

interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  style: string;
  width: number;
  height: number;
  createdAt: string;
}

const STYLES = [
  { id: 'Photorealistic', name: 'Photorealistic', icon: '📸', desc: '8K Ultra-realistic photographic rendering' },
  { id: 'Anime', name: 'Anime & Manga', icon: '✨', desc: 'Japanese animation visual style' },
  { id: 'Cyberpunk', name: 'Cyberpunk', icon: '🌆', desc: 'Neon lights, futuristic dystopian aesthetics' },
  { id: '3D Render', name: '3D Render', icon: '🧊', desc: 'Octane render, Pixar & Unreal Engine style' },
  { id: 'Oil Painting', name: 'Oil Painting', icon: '🎨', desc: 'Classic canvas oil with visible brushstrokes' },
  { id: 'Watercolor', name: 'Watercolor', icon: '🖌️', desc: 'Soft gradient watercolor wash art' },
  { id: 'Pixel Art', name: 'Pixel Art', icon: '👾', desc: '16-bit retro arcade game style' },
  { id: 'Cinematic', name: 'Cinematic', icon: '🎬', desc: 'Anamorphic movie stills with dramatic lighting' },
];

const ASPECT_RATIOS = [
  { label: '1:1 Square', width: 512, height: 512, desc: 'Social posts & Avatars' },
  { label: '16:9 Landscape', width: 768, height: 432, desc: 'Thumbnails & Wallpapers' },
  { label: '9:16 Portrait', width: 432, height: 768, desc: 'Stories & Reels' },
  { label: '4:3 Standard', width: 640, height: 480, desc: 'Presentation slides' },
];

const PROMPT_SUGGESTIONS = [
  'A neon glowing cyberpunk samurai cat walking through rainy Neo-Tokyo streets at night, volumetric fog, 8k',
  'Astronaut floating peacefully in a bioluminescent cosmic ocean with crystal jellyfish, cinematic lighting',
  'Cozy ancient library inside a giant hollowed redwood tree, glowing lanterns, floating magical spellbooks',
  'Futuristic sleek electric supercar charging on a cliff overlooking futuristic Dubai skyline during sunset',
  'Mythical white dragon perched on snow-capped mountain peak, aurora borealis sky, hyper-detailed scales',
];

const LOCAL_STORAGE_KEY = 'ai_platform_images_gallery';

export const ImagesAIApp: React.FC<{ initialTab?: string }> = ({ initialTab = 'create' }) => {
  const [tab, setTab] = useState<Tab>((initialTab as Tab) || 'create');
  const [prompt, setPrompt] = useState('');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('Photorealistic');
  const [aspectRatio, setAspectRatio] = useState(ASPECT_RATIOS[0]);
  const [numImages, setNumImages] = useState(2);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  // Results & Gallery State
  const [currentBatch, setCurrentBatch] = useState<GeneratedImage[]>([]);
  const [gallery, setGallery] = useState<GeneratedImage[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Inspiration State
  const [inspirationList, setInspirationList] = useState<ImageItem[]>([]);
  const [inspirationLoading, setInspirationLoading] = useState(false);
  const [searchInspiration, setSearchInspiration] = useState('');
  const [activeInspirationTag, setActiveInspirationTag] = useState('all');

  // Preview Modal State
  const [selectedImage, setSelectedImage] = useState<GeneratedImage | ImageItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Save gallery to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(gallery));
    } catch (e) {
      console.error('Failed to save gallery', e);
    }
  }, [gallery]);

  // Load Inspiration items from API
  useEffect(() => {
    if (tab === 'inspiration') {
      fetchInspirations();
    }
  }, [tab]);

  const fetchInspirations = async () => {
    setInspirationLoading(true);
    try {
      const res = await apiClient.get<{ success: boolean; data: ImageItem[] }>('/assets/images', {
        params: { limit: 30, search: searchInspiration },
      });
      if (res.data?.data) {
        setInspirationList(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch inspiration images', err);
    } finally {
      setInspirationLoading(false);
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim() || isGenerating) return;
    setIsGenerating(true);

    try {
      const res = await apiClient.post<{
        success: boolean;
        job_id: string;
        data: { images: string[]; prompt: string; style: string; width: number; height: number };
      }>('/ai/generate-image', {
        prompt: prompt.trim(),
        negative_prompt: negativePrompt.trim(),
        style: selectedStyle,
        width: aspectRatio.width,
        height: aspectRatio.height,
        num_images: numImages,
      });

      if (res.data?.data?.images) {
        const newImages: GeneratedImage[] = res.data.data.images.map((url, idx) => ({
          id: `${res.data.job_id}_${idx}`,
          url,
          prompt: prompt.trim(),
          style: selectedStyle,
          width: aspectRatio.width,
          height: aspectRatio.height,
          createdAt: new Date().toLocaleTimeString(),
        }));

        setCurrentBatch(newImages);
        setGallery((prev) => [...newImages, ...prev]);
      }
    } catch (error) {
      console.error('Generation error:', error);
      // Fallback local visual creation if network error
      const mockImages: GeneratedImage[] = Array.from({ length: numImages }).map((_, i) => ({
        id: `local_${Date.now()}_${i}`,
        url: `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt + ' ' + selectedStyle)}?seed=${Date.now() + i}&width=${aspectRatio.width}&height=${aspectRatio.height}&nologo=true`,
        prompt: prompt.trim(),
        style: selectedStyle,
        width: aspectRatio.width,
        height: aspectRatio.height,
        createdAt: new Date().toLocaleTimeString(),
      }));
      setCurrentBatch(mockImages);
      setGallery((prev) => [...mockImages, ...prev]);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async (url: string, filename: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = `${filename || 'ai-image'}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(url, '_blank');
    }
  };

  const handleCopyPrompt = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDeleteFromGallery = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setGallery((prev) => prev.filter((img) => img.id !== id));
    if (selectedImage && 'id' in selectedImage && selectedImage.id === id) {
      setSelectedImage(null);
    }
  };

  const handleUsePrompt = (newPrompt: string) => {
    setPrompt(newPrompt);
    setTab('create');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0F0F1A', fontFamily: '"Inter", system-ui, sans-serif', color: '#F1F5F9' }}>
      {/* ── Top Header Navigation Tabs ── */}
      <div style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', padding: '0 32px', background: 'rgba(18,18,42,0.6)', backdropFilter: 'blur(10px)', position: 'sticky', top: 0, zIndex: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 8, paddingTop: 14 }}>
            {[
              { id: 'create', label: 'Create Studio', icon: Sparkles },
              { id: 'inspiration', label: 'Inspiration Hub', icon: Grid },
              { id: 'gallery', label: `My Gallery (${gallery.length})`, icon: ImageIcon },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id as Tab)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '10px 18px',
                  background: tab === id ? 'rgba(124,58,237,0.12)' : 'transparent',
                  border: 'none',
                  borderBottom: tab === id ? '2px solid #7C3AED' : '2px solid transparent',
                  borderRadius: '6px 6px 0 0',
                  color: tab === id ? '#A78BFA' : '#94A3B8',
                  fontSize: 13,
                  fontWeight: tab === id ? 600 : 500,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
          </div>

          <div style={{ fontSize: 12, color: '#64748B', display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10B981' }} />
            AI Model: SDXL / Pollinations Engine Online
          </div>
        </div>
      </div>

      {/* ── TAB 1: CREATE STUDIO ── */}
      {tab === 'create' && (
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>
          {/* Main Prompt Generator Card */}
          <div
            style={{
              background: 'linear-gradient(180deg, rgba(26,26,50,0.8) 0%, rgba(18,18,36,0.9) 100%)',
              border: '1px solid rgba(124,58,237,0.25)',
              borderRadius: 16,
              padding: 24,
              boxShadow: '0 12px 40px rgba(0,0,0,0.35)',
              marginBottom: 32,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <label style={{ fontSize: 14, fontWeight: 700, color: '#E2E8F0', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Wand2 size={16} color="#7C3AED" />
                Prompt Description
              </label>
              <button
                onClick={() => {
                  const randomPrompt = PROMPT_SUGGESTIONS[Math.floor(Math.random() * PROMPT_SUGGESTIONS.length)];
                  setPrompt(randomPrompt);
                }}
                style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 6,
                  padding: '4px 10px',
                  color: '#A78BFA',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <Zap size={12} /> Surprise Me
              </button>
            </div>

            {/* Input Box */}
            <div style={{ position: 'relative', marginBottom: 18 }}>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe your imagination in detail (e.g., A cybernetic fox standing in an ancient neon Tokyo temple with cherry blossoms, cinematic volumetric lighting, 8k resolution)..."
                rows={3}
                style={{
                  width: '100%',
                  padding: '14px 16px',
                  background: 'rgba(10,10,24,0.7)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: 12,
                  color: '#F8FAFC',
                  fontSize: 14,
                  lineHeight: 1.6,
                  resize: 'vertical',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            {/* Advanced Negative Prompt Toggle */}
            {showAdvanced && (
              <div style={{ marginBottom: 18 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#94A3B8', display: 'block', marginBottom: 6 }}>
                  Negative Prompt (Elements to avoid)
                </label>
                <input
                  type="text"
                  value={negativePrompt}
                  onChange={(e) => setNegativePrompt(e.target.value)}
                  placeholder="blurry, distorted, low quality, deformed anatomy, watermark..."
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    background: 'rgba(10,10,24,0.7)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 8,
                    color: '#CBD5E1',
                    fontSize: 13,
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            )}

            {/* Quick Presets & Controls Bar */}
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
              {/* Aspect Ratio Selector */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#94A3B8' }}>Aspect Ratio:</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  {ASPECT_RATIOS.map((ratio) => (
                    <button
                      key={ratio.label}
                      onClick={() => setAspectRatio(ratio)}
                      style={{
                        padding: '6px 12px',
                        background: aspectRatio.label === ratio.label ? 'rgba(124,58,237,0.25)' : 'rgba(255,255,255,0.04)',
                        border: `1px solid ${aspectRatio.label === ratio.label ? '#7C3AED' : 'rgba(255,255,255,0.08)'}`,
                        borderRadius: 6,
                        color: aspectRatio.label === ratio.label ? '#E2E8F0' : '#94A3B8',
                        fontSize: 12,
                        fontWeight: aspectRatio.label === ratio.label ? 600 : 400,
                        cursor: 'pointer',
                      }}
                    >
                      {ratio.label.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Number of outputs */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: '#94A3B8' }}>Quantity:</span>
                {[1, 2, 4].map((n) => (
                  <button
                    key={n}
                    onClick={() => setNumImages(n)}
                    style={{
                      width: 32,
                      height: 32,
                      background: numImages === n ? 'rgba(124,58,237,0.25)' : 'rgba(255,255,255,0.04)',
                      border: `1px solid ${numImages === n ? '#7C3AED' : 'rgba(255,255,255,0.08)'}`,
                      borderRadius: 6,
                      color: numImages === n ? '#A78BFA' : '#94A3B8',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {n}x
                  </button>
                ))}
              </div>

              {/* Advanced toggle & Generate Action */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <button
                  onClick={() => setShowAdvanced((p) => !p)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: showAdvanced ? '#A78BFA' : '#64748B',
                    fontSize: 12,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <Sliders size={13} />
                  {showAdvanced ? 'Hide Advanced' : 'Advanced'}
                </button>

                <button
                  onClick={handleGenerate}
                  disabled={isGenerating || !prompt.trim()}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '12px 24px',
                    background: prompt.trim()
                      ? 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)'
                      : 'rgba(255,255,255,0.06)',
                    border: 'none',
                    borderRadius: 10,
                    color: '#FFFFFF',
                    fontSize: 14,
                    fontWeight: 700,
                    cursor: prompt.trim() && !isGenerating ? 'pointer' : 'not-allowed',
                    boxShadow: prompt.trim() ? '0 4px 20px rgba(124,58,237,0.4)' : 'none',
                    opacity: isGenerating ? 0.7 : 1,
                    transition: 'all 0.2s ease',
                  }}
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw size={16} className="spin" style={{ animation: 'spin 1s linear infinite' }} />
                      Generating AI Art...
                    </>
                  ) : (
                    <>
                      <Sparkles size={16} />
                      Generate {numImages} {numImages > 1 ? 'Images' : 'Image'}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Style Presets Grid */}
          <div style={{ marginBottom: 36 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
              <span style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94A3B8' }}>
                Select Artistic Style
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 10 }}>
              {STYLES.map((style) => {
                const isSelected = selectedStyle === style.id;
                return (
                  <div
                    key={style.id}
                    onClick={() => setSelectedStyle(style.id)}
                    style={{
                      padding: '12px 10px',
                      background: isSelected ? 'rgba(124,58,237,0.2)' : 'rgba(255,255,255,0.03)',
                      border: `1.5px solid ${isSelected ? '#7C3AED' : 'rgba(255,255,255,0.06)'}`,
                      borderRadius: 10,
                      cursor: 'pointer',
                      textAlign: 'center',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div style={{ fontSize: 22, marginBottom: 6 }}>{style.icon}</div>
                    <div style={{ fontSize: 12, fontWeight: isSelected ? 700 : 500, color: isSelected ? '#F1F5F9' : '#94A3B8' }}>
                      {style.name}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Current Batch Generation Results */}
          {currentBatch.length > 0 && (
            <div style={{ marginBottom: 40 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: '#F1F5F9', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Sparkles size={18} color="#EC4899" />
                  Latest Creations ({currentBatch.length})
                </h3>
                <span style={{ fontSize: 12, color: '#64748B' }}>Style: {selectedStyle}</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(currentBatch.length, 4)}, 1fr)`, gap: 16 }}>
                {currentBatch.map((img) => (
                  <div
                    key={img.id}
                    style={{
                      background: '#12122A',
                      borderRadius: 12,
                      overflow: 'hidden',
                      border: '1px solid rgba(255,255,255,0.08)',
                      boxShadow: '0 8px 30px rgba(0,0,0,0.3)',
                    }}
                  >
                    <div style={{ position: 'relative', overflow: 'hidden', aspectRatio: `${img.width}/${img.height}`, background: '#0A0A18' }}>
                      <img
                        src={img.url}
                        alt={img.prompt}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        loading="lazy"
                      />
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          background: 'rgba(0,0,0,0.5)',
                          opacity: 0,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 10,
                          transition: 'opacity 0.2s',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
                        onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}
                      >
                        <button
                          onClick={() => setSelectedImage(img)}
                          title="Preview Full Screen"
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: '50%',
                            background: 'rgba(255,255,255,0.2)',
                            backdropFilter: 'blur(4px)',
                            border: 'none',
                            color: '#fff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                          }}
                        >
                          <Maximize2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDownload(img.url, `ai-art-${img.id}`)}
                          title="Download Image"
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: '50%',
                            background: '#7C3AED',
                            border: 'none',
                            color: '#fff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                          }}
                        >
                          <Download size={16} />
                        </button>
                      </div>
                    </div>

                    <div style={{ padding: '12px 14px' }}>
                      <p style={{ fontSize: 12, color: '#94A3B8', margin: '0 0 10px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {img.prompt}
                      </p>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 4, background: 'rgba(124,58,237,0.15)', color: '#A78BFA' }}>
                          {img.style}
                        </span>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            onClick={() => handleCopyPrompt(img.prompt, img.id)}
                            title="Copy Prompt"
                            style={{ background: 'none', border: 'none', color: copiedId === img.id ? '#10B981' : '#64748B', cursor: 'pointer' }}
                          >
                            {copiedId === img.id ? <Check size={14} /> : <Copy size={14} />}
                          </button>
                          <button
                            onClick={() => handleDownload(img.url, `ai-${img.id}`)}
                            title="Download"
                            style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer' }}
                          >
                            <Download size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 2: INSPIRATION HUB ── */}
      {tab === 'inspiration' && (
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: 24 }}>
            <div style={{ position: 'relative', flex: 1, maxWidth: 450 }}>
              <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#64748B' }} />
              <input
                type="text"
                value={searchInspiration}
                onChange={(e) => setSearchInspiration(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchInspirations()}
                placeholder="Search ideas (cyberpunk, scenery, fantasy, anime)..."
                style={{
                  width: '100%',
                  padding: '10px 14px 10px 40px',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 10,
                  color: '#F1F5F9',
                  fontSize: 13,
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            <button
              onClick={fetchInspirations}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '9px 16px',
                background: 'rgba(124,58,237,0.15)',
                border: '1px solid rgba(124,58,237,0.3)',
                borderRadius: 8,
                color: '#A78BFA',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <RefreshCw size={14} className={inspirationLoading ? 'spin' : ''} />
              Refresh
            </button>
          </div>

          {/* Inspiration Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14 }}>
            {inspirationList.map((item, idx) => (
              <div
                key={item.id || idx}
                onClick={() => handleUsePrompt(`High detail masterpiece of ${item.name || 'scenic view'}, cinematic lighting, 8k`)}
                style={{
                  background: '#14142A',
                  borderRadius: 10,
                  overflow: 'hidden',
                  border: '1px solid rgba(255,255,255,0.06)',
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-3px)';
                  e.currentTarget.style.boxShadow = '0 10px 25px rgba(124,58,237,0.2)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'none';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <img
                  src={item.src}
                  alt={item.name}
                  style={{ width: '100%', height: 170, objectFit: 'cover', display: 'block' }}
                  loading="lazy"
                />
                <div style={{ padding: '10px 12px' }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#E2E8F0', marginBottom: 4 }}>{item.name}</div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 11, color: '#64748B' }}>Click to use prompt</span>
                    <Sparkles size={12} color="#7C3AED" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── TAB 3: MY GALLERY ── */}
      {tab === 'gallery' && (
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 24px' }}>
          {gallery.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '80px 20px' }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  background: 'rgba(124,58,237,0.1)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 16,
                }}
              >
                <ImageIcon size={32} color="#7C3AED" />
              </div>
              <h3 style={{ fontSize: 18, fontWeight: 700, color: '#E2E8F0', margin: '0 0 8px' }}>Your Gallery is Empty</h3>
              <p style={{ color: '#64748B', fontSize: 14, margin: '0 0 20px' }}>
                Images you generate in the Create Studio will be automatically saved here.
              </p>
              <button
                onClick={() => setTab('create')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '10px 20px',
                  background: 'linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)',
                  border: 'none',
                  borderRadius: 8,
                  color: '#fff',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <Sparkles size={15} /> Start Generating
              </button>
            </div>
          ) : (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: '#F1F5F9', margin: 0 }}>
                  Saved AI Artworks ({gallery.length})
                </h3>
                <button
                  onClick={() => {
                    if (confirm('Clear all gallery items?')) {
                      setGallery([]);
                    }
                  }}
                  style={{
                    background: 'rgba(239,68,68,0.1)',
                    border: '1px solid rgba(239,68,68,0.2)',
                    borderRadius: 6,
                    padding: '6px 12px',
                    color: '#F87171',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Trash2 size={13} /> Clear Gallery
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
                {gallery.map((img) => (
                  <div
                    key={img.id}
                    onClick={() => setSelectedImage(img)}
                    style={{
                      background: '#12122A',
                      borderRadius: 12,
                      overflow: 'hidden',
                      border: '1px solid rgba(255,255,255,0.06)',
                      cursor: 'pointer',
                      transition: 'transform 0.15s ease',
                    }}
                  >
                    <div style={{ position: 'relative', aspectRatio: `${img.width}/${img.height}` }}>
                      <img src={img.url} alt={img.prompt} style={{ width: '100%', height: '100%', objectFit: 'cover' }} loading="lazy" />
                    </div>
                    <div style={{ padding: '10px 14px' }}>
                      <div style={{ fontSize: 12, color: '#CBD5E1', marginBottom: 8, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {img.prompt}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: 10, color: '#64748B' }}>{img.style} · {img.createdAt}</span>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            title="Open in Image Editor"
                            onClick={(e) => {
                              e.stopPropagation();
                              sendAssetToStudio({
                                type: 'image',
                                src: img.url,
                                name: img.prompt.slice(0, 28),
                                prompt: img.prompt,
                                sourceStudio: 'images',
                                targetStudio: 'editor',
                              });
                            }}
                            style={{ background: 'none', border: 'none', color: '#10B981', cursor: 'pointer' }}
                          >
                            <Paintbrush2 size={14} />
                          </button>
                          <button
                            title="Use in Video Creator"
                            onClick={(e) => {
                              e.stopPropagation();
                              sendAssetToStudio({
                                type: 'image',
                                src: img.url,
                                name: img.prompt.slice(0, 28),
                                prompt: img.prompt,
                                sourceStudio: 'images',
                                targetStudio: 'video',
                              });
                            }}
                            style={{ background: 'none', border: 'none', color: '#EC4899', cursor: 'pointer' }}
                          >
                            <Video size={14} />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDownload(img.url, `gallery-${img.id}`);
                            }}
                            style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer' }}
                          >
                            <Download size={14} />
                          </button>
                          <button
                            onClick={(e) => handleDeleteFromGallery(img.id, e)}
                            style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer' }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── MODAL: IMAGE PREVIEW & ACTIONS ── */}
      {selectedImage && (
        <div
          onClick={() => setSelectedImage(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            background: 'rgba(0,0,0,0.85)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#121228',
              borderRadius: 16,
              border: '1px solid rgba(255,255,255,0.1)',
              maxWidth: 700,
              width: '100%',
              overflow: 'hidden',
              boxShadow: '0 25px 60px rgba(0,0,0,0.6)',
            }}
          >
            <div style={{ maxHeight: '60vh', overflow: 'hidden', background: '#0A0A14', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <img
                src={'url' in selectedImage ? selectedImage.url : selectedImage.src}
                alt="preview"
                style={{ maxHeight: '60vh', width: '100%', objectFit: 'contain' }}
              />
            </div>
            <div style={{ padding: 20 }}>
              <p style={{ fontSize: 13, color: '#E2E8F0', lineHeight: 1.5, margin: '0 0 16px' }}>
                {'prompt' in selectedImage ? selectedImage.prompt : selectedImage.name}
              </p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                <button
                  onClick={() => setSelectedImage(null)}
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
                <button
                  onClick={() => {
                    const url = 'url' in selectedImage ? selectedImage.url : selectedImage.src;
                    const label = 'prompt' in selectedImage ? selectedImage.prompt : selectedImage.name;
                    setSelectedImage(null);
                    sendAssetToStudio({
                      type: 'image',
                      src: url,
                      name: (label || 'AI Artwork').slice(0, 28),
                      prompt: label,
                      sourceStudio: 'images',
                      targetStudio: 'editor',
                    });
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '8px 14px',
                    background: 'rgba(16,185,129,0.15)',
                    border: '1px solid rgba(16,185,129,0.35)',
                    borderRadius: 8,
                    color: '#34D399',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <Paintbrush2 size={14} /> Open in Editor
                </button>
                <button
                  onClick={() => {
                    const url = 'url' in selectedImage ? selectedImage.url : selectedImage.src;
                    const label = 'prompt' in selectedImage ? selectedImage.prompt : selectedImage.name;
                    setSelectedImage(null);
                    sendAssetToStudio({
                      type: 'image',
                      src: url,
                      name: (label || 'AI Artwork').slice(0, 28),
                      prompt: label,
                      sourceStudio: 'images',
                      targetStudio: 'video',
                    });
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '8px 14px',
                    background: 'rgba(236,72,153,0.15)',
                    border: '1px solid rgba(236,72,153,0.35)',
                    borderRadius: 8,
                    color: '#F472B6',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <Video size={14} /> Use in Video
                </button>
                <button
                  onClick={() => {
                    const url = 'url' in selectedImage ? selectedImage.url : selectedImage.src;
                    handleDownload(url, 'artwork');
                  }}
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
                    cursor: 'pointer',
                  }}
                >
                  <Download size={15} /> Download High-Res
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImagesAIApp;
