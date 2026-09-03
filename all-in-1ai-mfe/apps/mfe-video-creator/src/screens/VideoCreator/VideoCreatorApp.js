import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { Play, Pause, Mic, Layout, Download, Plus, Trash2, Copy, Volume2, Image as ImageIcon, User, Clock, Sparkles, CheckCircle, Film, } from 'lucide-react';
import { apiClient } from '@ai/shared-api';
import { TransformableElement } from '@ai/shared-editor-core';
const DEFAULT_SCENES = [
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
export const VideoCreatorApp = () => {
    const [scenes, setScenes] = useState(DEFAULT_SCENES);
    const [activeSceneIndex, setActiveSceneIndex] = useState(0);
    const [selectedOverlayId, setSelectedOverlayId] = useState(null);
    const [activeSidebarTab, setActiveSidebarTab] = useState('voice');
    // Backend Assets & Templates State
    const [templates, setTemplates] = useState([]);
    const [avatars, setAvatars] = useState([]);
    const [backgrounds, setBackgrounds] = useState([]);
    const [voices, setVoices] = useState([]);
    // Audio generation & preview
    const [isGeneratingVoice, setIsGeneratingVoice] = useState(false);
    const [isPlayingPreview, setIsPlayingPreview] = useState(false);
    const [previewSceneIndex, setPreviewSceneIndex] = useState(0);
    // Render & Export Video Modal
    const [isRendering, setIsRendering] = useState(false);
    const [renderProgress, setRenderProgress] = useState(0);
    const [renderedVideoUrl, setRenderedVideoUrl] = useState(null);
    const currentScene = scenes[activeSceneIndex] || scenes[0];
    useEffect(() => {
        fetchInitialData();
    }, []);
    const fetchInitialData = async () => {
        try {
            const [tplRes, avaRes, bgRes, voiceRes] = await Promise.all([
                apiClient.get('/templates?type=video'),
                apiClient.get('/assets/avatars'),
                apiClient.get('/assets/backgrounds'),
                apiClient.get('/video/voices'),
            ]);
            if (tplRes.data?.data)
                setTemplates(tplRes.data.data);
            if (avaRes.data?.data)
                setAvatars(avaRes.data.data);
            if (bgRes.data?.data)
                setBackgrounds(bgRes.data.data);
            if (voiceRes.data?.data) {
                const allVoices = [...(voiceRes.data.data.vi || []), ...(voiceRes.data.data.en || [])];
                setVoices(allVoices);
            }
        }
        catch (err) {
            console.error('Error fetching video creator assets:', err);
        }
    };
    const updateCurrentScene = (fields) => {
        setScenes((prev) => {
            const next = [...prev];
            next[activeSceneIndex] = { ...next[activeSceneIndex], ...fields };
            return next;
        });
    };
    const handleAddScene = () => {
        const newScene = {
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
    const handleDeleteScene = (index, e) => {
        e?.stopPropagation();
        if (scenes.length <= 1)
            return;
        const next = scenes.filter((_, i) => i !== index);
        setScenes(next);
        setActiveSceneIndex(Math.min(activeSceneIndex, next.length - 1));
    };
    const handleDuplicateScene = (index) => {
        const target = scenes[index];
        const duplicated = {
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
        if (!currentScene.script.trim())
            return;
        setIsGeneratingVoice(true);
        try {
            const res = await apiClient.post('/video/tts', {
                text: currentScene.script,
                voice: currentScene.voice,
            });
            if (res.data?.data?.audio_url) {
                updateCurrentScene({
                    audioUrl: res.data.data.audio_url,
                    duration: Math.max(res.data.data.duration_estimate, currentScene.duration),
                });
            }
        }
        catch (err) {
            console.error('TTS Generation error', err);
        }
        finally {
            setIsGeneratingVoice(false);
        }
    };
    useEffect(() => {
        let timer;
        if (isPlayingPreview) {
            const duration = (scenes[previewSceneIndex]?.duration || 5) * 1000;
            timer = setTimeout(() => {
                if (previewSceneIndex < scenes.length - 1) {
                    setPreviewSceneIndex((prev) => prev + 1);
                }
                else {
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
        }
        else {
            setPreviewSceneIndex(0);
            setIsPlayingPreview(true);
        }
    };
    const handleExportVideo = async () => {
        setIsRendering(true);
        setRenderProgress(10);
        setRenderedVideoUrl(null);
        try {
            const res = await apiClient.post('/video/render', {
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
                            setRenderedVideoUrl(res.data?.data?.result_url ||
                                'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4');
                        }, 600);
                        return 95;
                    }
                    return prev + 15;
                });
            }, 400);
        }
        catch {
            setTimeout(() => {
                setRenderProgress(100);
                setRenderedVideoUrl('https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4');
            }, 2500);
        }
    };
    const activeDisplayScene = isPlayingPreview ? scenes[previewSceneIndex] : currentScene;
    const totalDuration = scenes.reduce((acc, s) => acc + (s.duration || 5), 0);
    return (_jsxs("div", { style: {
            display: 'flex',
            flexDirection: 'column',
            height: '100vh',
            background: '#0B0B16',
            fontFamily: '"Inter", system-ui, sans-serif',
            color: '#F1F5F9',
        }, children: [_jsxs("header", { style: {
                    height: 54,
                    background: '#121228',
                    borderBottom: '1px solid rgba(255,255,255,0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0 20px',
                    gap: 16,
                    justifyContent: 'space-between',
                }, children: [_jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 10 }, children: [_jsx("div", { style: {
                                    width: 32,
                                    height: 32,
                                    borderRadius: 8,
                                    background: 'linear-gradient(135deg, #EC4899, #8B5CF6)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }, children: _jsx(Film, { size: 16, color: "#fff" }) }), _jsxs("div", { children: [_jsx("div", { style: { fontSize: 14, fontWeight: 700, color: '#F8FAFC' }, children: "AI Video Creator Studio" }), _jsx("div", { style: { fontSize: 10, color: '#EC4899' }, children: "Free Drag Avatar & Captions Enabled" })] })] }), _jsx("div", { style: { display: 'flex', alignItems: 'center', gap: 10 }, children: _jsxs("button", { onClick: togglePlayPreview, style: {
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
                            }, children: [isPlayingPreview ? _jsx(Pause, { size: 14 }) : _jsx(Play, { size: 14 }), isPlayingPreview ? `Playing Scene ${previewSceneIndex + 1}/${scenes.length}` : 'Play All Scenes'] }) }), _jsxs("button", { onClick: handleExportVideo, style: {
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
                        }, children: [_jsx(Download, { size: 14 }), " Export Video (MP4)"] })] }), _jsxs("div", { style: { display: 'flex', flex: 1, overflow: 'hidden' }, children: [_jsxs("aside", { style: {
                            width: 260,
                            background: '#121226',
                            borderRight: '1px solid rgba(255,255,255,0.08)',
                            display: 'flex',
                            flexDirection: 'column',
                        }, children: [_jsx("div", { style: { display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.06)', padding: 6, gap: 4 }, children: [
                                    { id: 'voice', label: 'Script/Voice', icon: Mic },
                                    { id: 'avatars', label: 'Avatars', icon: User },
                                    { id: 'backgrounds', label: 'BGs', icon: ImageIcon },
                                    { id: 'templates', label: 'Templates', icon: Layout },
                                ].map(({ id, label, icon: Icon }) => (_jsxs("button", { onClick: () => setActiveSidebarTab(id), style: {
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
                                    }, children: [_jsx(Icon, { size: 14 }), label] }, id))) }), _jsxs("div", { style: { flex: 1, padding: 14, overflowY: 'auto' }, children: [activeSidebarTab === 'voice' && (_jsxs("div", { children: [_jsx("div", { style: { fontSize: 12, fontWeight: 700, color: '#94A3B8', marginBottom: 8, textTransform: 'uppercase' }, children: "Voiceover Setup" }), _jsxs("div", { style: { marginBottom: 14 }, children: [_jsx("label", { style: { fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }, children: "Select AI Voice" }), _jsx("select", { value: currentScene?.voice || '', onChange: (e) => updateCurrentScene({ voice: e.target.value }), style: {
                                                            width: '100%',
                                                            padding: '8px 10px',
                                                            background: 'rgba(255,255,255,0.05)',
                                                            border: '1px solid rgba(255,255,255,0.1)',
                                                            borderRadius: 6,
                                                            color: '#F1F5F9',
                                                            fontSize: 12,
                                                            outline: 'none',
                                                        }, children: voices.length > 0 ? (voices.map((v) => (_jsx("option", { value: v.code, style: { background: '#121226' }, children: v.name }, v.code)))) : (_jsxs(_Fragment, { children: [_jsx("option", { value: "vi-VN-HoaiMyNeural", style: { background: '#121226' }, children: "Ho\u00E0i My (N\u1EEF - T\u1EF1 nhi\u00EAn)" }), _jsx("option", { value: "vi-VN-NamMinhNeural", style: { background: '#121226' }, children: "Nam Minh (Nam - Tr\u1EA7m)" }), _jsx("option", { value: "en-US-JennyNeural", style: { background: '#121226' }, children: "Jenny (Female - US)" })] })) })] }), _jsxs("div", { style: { marginBottom: 14 }, children: [_jsx("label", { style: { fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }, children: "Scene Script (Text-to-Speech)" }), _jsx("textarea", { value: currentScene?.script || '', onChange: (e) => updateCurrentScene({ script: e.target.value }), rows: 6, placeholder: "Enter script for this scene...", style: {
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
                                                        } })] }), _jsxs("button", { onClick: handleGenerateVoice, disabled: isGeneratingVoice || !currentScene?.script?.trim(), style: {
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
                                                }, children: [_jsx(Sparkles, { size: 13 }), isGeneratingVoice ? 'Synthesizing...' : 'Generate AI Voice'] }), currentScene?.audioUrl && (_jsxs("div", { style: { padding: 10, background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 8 }, children: [_jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#34D399', marginBottom: 6 }, children: [_jsx(CheckCircle, { size: 13 }), " Voice Track Ready"] }), _jsx("audio", { controls: true, src: currentScene.audioUrl, style: { width: '100%', height: 30 } })] }))] })), activeSidebarTab === 'avatars' && (_jsxs("div", { children: [_jsx("div", { style: { fontSize: 12, fontWeight: 700, color: '#94A3B8', marginBottom: 10 }, children: "Select AI Avatar" }), _jsx("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 16 }, children: avatars.map((ava, i) => {
                                                    const isSelected = currentScene?.avatarUrl === ava.src;
                                                    return (_jsxs("div", { onClick: () => updateCurrentScene({ avatarUrl: ava.src }), style: {
                                                            padding: 6,
                                                            background: isSelected ? 'rgba(124,58,237,0.25)' : 'rgba(255,255,255,0.03)',
                                                            border: `1.5px solid ${isSelected ? '#A855F7' : 'rgba(255,255,255,0.06)'}`,
                                                            borderRadius: 8,
                                                            cursor: 'pointer',
                                                            textAlign: 'center',
                                                        }, children: [_jsx("img", { src: ava.src, alt: ava.name, style: { width: '100%', aspectRatio: '1', borderRadius: '50%' } }), _jsx("div", { style: { fontSize: 10, color: '#94A3B8', marginTop: 4, whiteSpace: 'nowrap', overflow: 'hidden' }, children: ava.name })] }, ava.id || i));
                                                }) })] })), activeSidebarTab === 'backgrounds' && (_jsxs("div", { children: [_jsx("div", { style: { fontSize: 12, fontWeight: 700, color: '#94A3B8', marginBottom: 10 }, children: "Scene Backgrounds" }), _jsx("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }, children: backgrounds.map((bg, i) => (_jsxs("div", { onClick: () => updateCurrentScene({ backgroundUrl: bg.src }), style: {
                                                        borderRadius: 8,
                                                        overflow: 'hidden',
                                                        cursor: 'pointer',
                                                        border: currentScene?.backgroundUrl === bg.src ? '2px solid #EC4899' : '1px solid rgba(255,255,255,0.06)',
                                                    }, children: [_jsx("img", { src: bg.src, alt: bg.name, style: { width: '100%', height: 60, objectFit: 'cover' } }), _jsx("div", { style: { padding: 4, fontSize: 10, color: '#94A3B8', textAlign: 'center' }, children: bg.name })] }, bg.id || i))) })] })), activeSidebarTab === 'templates' && (_jsxs("div", { children: [_jsx("div", { style: { fontSize: 12, fontWeight: 700, color: '#94A3B8', marginBottom: 10 }, children: "Video Templates" }), templates.map((tpl, i) => (_jsxs("div", { onClick: () => {
                                                    updateCurrentScene({
                                                        name: tpl.name,
                                                        captionText: tpl.name,
                                                        backgroundUrl: tpl.thumbnail,
                                                    });
                                                }, style: {
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 10,
                                                    padding: 8,
                                                    background: 'rgba(255,255,255,0.03)',
                                                    border: '1px solid rgba(255,255,255,0.06)',
                                                    borderRadius: 8,
                                                    marginBottom: 8,
                                                    cursor: 'pointer',
                                                }, children: [_jsx("img", { src: tpl.thumbnail, alt: tpl.name, style: { width: 50, height: 35, borderRadius: 4, objectFit: 'cover' } }), _jsxs("div", { children: [_jsx("div", { style: { fontSize: 12, fontWeight: 600, color: '#E2E8F0' }, children: tpl.name }), _jsx("div", { style: { fontSize: 10, color: '#64748B' }, children: "Click to apply to scene" })] })] }, tpl.id || i)))] }))] })] }), _jsxs("main", { onClick: (e) => { if (e.target === e.currentTarget)
                            setSelectedOverlayId(null); }, style: { flex: 1, display: 'flex', flexDirection: 'column', background: '#070711', overflow: 'hidden' }, children: [_jsx("div", { style: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, position: 'relative' }, children: _jsxs("div", { style: {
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
                                    }, children: [_jsx("div", { style: { position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.6) 100%)', pointerEvents: 'none' } }), activeDisplayScene?.avatarUrl && (_jsx(TransformableElement, { id: "avatar", isSelected: selectedOverlayId === 'avatar', x: activeDisplayScene.avatarX ?? 470, y: activeDisplayScene.avatarY ?? 160, accentColor: "#EC4899", onSelect: (id) => setSelectedOverlayId(id), onChange: (_, updates) => {
                                                updateCurrentScene({ avatarX: updates.x, avatarY: updates.y });
                                            }, children: _jsx("div", { style: { width: 170, height: 220 }, children: _jsx("img", { src: activeDisplayScene.avatarUrl, alt: "avatar", style: {
                                                        width: '100%',
                                                        height: '100%',
                                                        objectFit: 'contain',
                                                        filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.6))',
                                                        pointerEvents: 'none',
                                                    } }) }) })), _jsx(TransformableElement, { id: "caption", isSelected: selectedOverlayId === 'caption', x: activeDisplayScene?.captionX ?? 160, y: activeDisplayScene?.captionY ?? 24, accentColor: "#FACC15", onSelect: (id) => setSelectedOverlayId(id), onChange: (_, updates) => {
                                                updateCurrentScene({ captionX: updates.x, captionY: updates.y });
                                            }, children: _jsx("span", { style: {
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
                                                }, children: activeDisplayScene?.captionText || activeDisplayScene?.name }) }), _jsx("div", { style: {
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
                                            }, children: activeDisplayScene?.script })] }) }), _jsxs("div", { style: {
                                    height: 120,
                                    background: '#121226',
                                    borderTop: '1px solid rgba(255,255,255,0.08)',
                                    padding: '12px 20px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: 8,
                                }, children: [_jsxs("div", { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' }, children: [_jsxs("div", { style: { fontSize: 11, fontWeight: 700, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.05em' }, children: ["Timeline Scenes (", scenes.length, ")"] }), _jsxs("button", { onClick: handleAddScene, style: {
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
                                                }, children: [_jsx(Plus, { size: 13 }), " Add Scene"] })] }), _jsx("div", { style: { display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 4 }, children: scenes.map((scene, i) => {
                                            const isSelected = activeSceneIndex === i;
                                            return (_jsxs("div", { onClick: () => setActiveSceneIndex(i), style: {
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
                                                }, children: [_jsxs("div", { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' }, children: [_jsxs("span", { style: { fontSize: 11, fontWeight: 600, color: isSelected ? '#F1F5F9' : '#94A3B8' }, children: ["#", i + 1, " ", scene.name] }), _jsxs("div", { style: { display: 'flex', gap: 4 }, children: [_jsx("button", { onClick: (e) => {
                                                                            e.stopPropagation();
                                                                            handleDuplicateScene(i);
                                                                        }, title: "Duplicate", style: { background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', padding: 0 }, children: _jsx(Copy, { size: 11 }) }), scenes.length > 1 && (_jsx("button", { onClick: (e) => handleDeleteScene(i, e), title: "Delete", style: { background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', padding: 0 }, children: _jsx(Trash2, { size: 11 }) }))] })] }), _jsxs("div", { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 10, color: '#64748B' }, children: [_jsxs("span", { style: { display: 'flex', alignItems: 'center', gap: 2 }, children: [_jsx(Clock, { size: 10 }), " ", scene.duration, "s"] }), scene.audioUrl && _jsx(Volume2, { size: 11, color: "#34D399" })] })] }, scene.id));
                                        }) })] })] }), _jsxs("aside", { style: {
                            width: 240,
                            background: '#121226',
                            borderLeft: '1px solid rgba(255,255,255,0.08)',
                            padding: 16,
                            overflowY: 'auto',
                        }, children: [_jsx("div", { style: { fontSize: 12, fontWeight: 700, color: '#94A3B8', marginBottom: 14, textTransform: 'uppercase' }, children: "Scene Settings" }), _jsxs("div", { style: { marginBottom: 14 }, children: [_jsx("label", { style: { fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }, children: "Scene Title" }), _jsx("input", { type: "text", value: currentScene?.name || '', onChange: (e) => updateCurrentScene({ name: e.target.value }), style: {
                                            width: '100%',
                                            padding: '6px 10px',
                                            background: 'rgba(255,255,255,0.04)',
                                            border: '1px solid rgba(255,255,255,0.08)',
                                            borderRadius: 6,
                                            color: '#F1F5F9',
                                            fontSize: 12,
                                            outline: 'none',
                                            boxSizing: 'border-box',
                                        } })] }), _jsxs("div", { style: { marginBottom: 14 }, children: [_jsx("label", { style: { fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }, children: "Duration (seconds)" }), _jsx("input", { type: "number", min: 2, max: 30, value: currentScene?.duration || 5, onChange: (e) => updateCurrentScene({ duration: Number(e.target.value) || 5 }), style: {
                                            width: '100%',
                                            padding: '6px 10px',
                                            background: 'rgba(255,255,255,0.04)',
                                            border: '1px solid rgba(255,255,255,0.08)',
                                            borderRadius: 6,
                                            color: '#F1F5F9',
                                            fontSize: 12,
                                            outline: 'none',
                                            boxSizing: 'border-box',
                                        } })] }), _jsxs("div", { style: { marginBottom: 14 }, children: [_jsx("label", { style: { fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }, children: "Banner Caption Overlay" }), _jsx("input", { type: "text", value: currentScene?.captionText || '', onChange: (e) => updateCurrentScene({ captionText: e.target.value }), style: {
                                            width: '100%',
                                            padding: '6px 10px',
                                            background: 'rgba(255,255,255,0.04)',
                                            border: '1px solid rgba(255,255,255,0.08)',
                                            borderRadius: 6,
                                            color: '#F1F5F9',
                                            fontSize: 12,
                                            outline: 'none',
                                            boxSizing: 'border-box',
                                        } })] }), _jsxs("div", { style: { marginBottom: 14 }, children: [_jsx("label", { style: { fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }, children: "Caption Accent Color" }), _jsx("div", { style: { display: 'flex', gap: 6 }, children: ['#FACC15', '#38BDF8', '#4ADE80', '#EC4899', '#FFFFFF'].map((color) => (_jsx("div", { onClick: () => updateCurrentScene({ captionColor: color }), style: {
                                                width: 24,
                                                height: 24,
                                                borderRadius: 4,
                                                background: color,
                                                cursor: 'pointer',
                                                border: currentScene?.captionColor === color ? '2px solid #fff' : 'none',
                                            } }, color))) })] })] })] }), isRendering && (_jsx("div", { style: {
                    position: 'fixed',
                    inset: 0,
                    zIndex: 100,
                    background: 'rgba(0,0,0,0.85)',
                    backdropFilter: 'blur(8px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 20,
                }, children: _jsxs("div", { style: {
                        background: '#121228',
                        borderRadius: 16,
                        border: '1px solid rgba(255,255,255,0.1)',
                        maxWidth: 560,
                        width: '100%',
                        padding: 24,
                        textAlign: 'center',
                        boxShadow: '0 20px 50px rgba(0,0,0,0.7)',
                    }, children: [_jsx("h3", { style: { fontSize: 18, fontWeight: 700, color: '#F1F5F9', margin: '0 0 12px' }, children: renderProgress < 100 ? 'Rendering AI Video...' : '🎉 Video Export Complete!' }), renderProgress < 100 ? (_jsxs("div", { children: [_jsxs("p", { style: { color: '#94A3B8', fontSize: 13, margin: '0 0 20px' }, children: ["Stitching ", scenes.length, " scenes, synthesizing TTS audio and encoding MP4..."] }), _jsx("div", { style: { width: '100%', height: 8, background: 'rgba(255,255,255,0.1)', borderRadius: 4, overflow: 'hidden', marginBottom: 12 }, children: _jsx("div", { style: {
                                            height: '100%',
                                            width: `${renderProgress}%`,
                                            background: 'linear-gradient(90deg, #7C3AED, #EC4899)',
                                            transition: 'width 0.3s ease',
                                        } }) }), _jsxs("div", { style: { fontSize: 12, color: '#C084FC', fontWeight: 600 }, children: [renderProgress, "%"] })] })) : (_jsxs("div", { children: [renderedVideoUrl && (_jsx("div", { style: { borderRadius: 10, overflow: 'hidden', marginBottom: 16, background: '#000' }, children: _jsx("video", { src: renderedVideoUrl, controls: true, autoPlay: true, style: { width: '100%', maxHeight: 280 } }) })), _jsxs("div", { style: { display: 'flex', gap: 10, justifyContent: 'center' }, children: [_jsx("button", { onClick: () => setIsRendering(false), style: {
                                                padding: '8px 16px',
                                                background: 'rgba(255,255,255,0.06)',
                                                border: '1px solid rgba(255,255,255,0.1)',
                                                borderRadius: 8,
                                                color: '#94A3B8',
                                                fontSize: 13,
                                                cursor: 'pointer',
                                            }, children: "Close" }), _jsxs("a", { href: renderedVideoUrl || '#', download: "ai-generated-video.mp4", target: "_blank", rel: "noreferrer", style: {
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
                                            }, children: [_jsx(Download, { size: 14 }), " Download MP4 Video"] })] })] }))] }) }))] }));
};
export default VideoCreatorApp;
//# sourceMappingURL=VideoCreatorApp.js.map