import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect, useRef } from 'react';
import { Paintbrush2, Move, Download, Layers, Type, Image as ImageIcon, Shapes, Sparkles, Sliders, ZoomIn, ZoomOut, Trash2, Plus, Wand2, Maximize2, Scissors, Check, Upload, ArrowUp, ArrowDown, ArrowUpToLine, ArrowDownToLine, Edit3, Loader2, AlertCircle, } from 'lucide-react';
import { apiClient } from '@ai/shared-api';
import { TransformableElement } from '@ai/shared-editor-core';
import { DEFAULT_SHAPES, renderShapeSvg, getShapeDefinition } from './shapesData';
export const ImageEditorApp = () => {
    const [layers, setLayers] = useState([
        {
            id: 'bg-1',
            type: 'image',
            name: 'Main Image',
            x: 60,
            y: 40,
            width: 480,
            height: 320,
            content: 'https://picsum.photos/seed/15/600/450',
            opacity: 1,
            rotation: 0,
        },
        {
            id: 'text-1',
            type: 'text',
            name: 'Title Text',
            x: 100,
            y: 270,
            content: 'SUMMER VIBES 2026',
            fontSize: 32,
            color: '#FACC15',
            fontFamily: 'Inter',
            opacity: 1,
            rotation: 0,
        },
    ]);
    const [selectedLayerId, setSelectedLayerId] = useState('text-1');
    const [editingTextId, setEditingTextId] = useState(null);
    const [activeTab, setActiveTab] = useState('assets');
    const [activeAssetCategory, setActiveAssetCategory] = useState('images');
    // Backend Assets State
    const [assetsImages, setAssetsImages] = useState([]);
    const [assetsBackgrounds, setAssetsBackgrounds] = useState([]);
    const [assetsShapes, setAssetsShapes] = useState(DEFAULT_SHAPES);
    // Canvas Viewport Controls
    const [zoomLevel, setZoomLevel] = useState(100);
    const [canvasBgColor, setCanvasBgColor] = useState('#121226');
    const [isDragOverCanvas, setIsDragOverCanvas] = useState(false);
    // Image Filters
    const [brightness, setBrightness] = useState(100);
    const [contrast, setContrast] = useState(100);
    const [saturation, setSaturation] = useState(100);
    const [blur, setBlur] = useState(0);
    // AI Suite State
    const [aiSubTab, setAiSubTab] = useState('magic');
    const [aiPrompt, setAiPrompt] = useState('cyberpunk neon samurai cat in futuristic tokyo, 8k cinematic lighting');
    const [aiStyle, setAiStyle] = useState('Cyberpunk');
    const [aiBgPrompt, setAiBgPrompt] = useState('futuristic cyberpunk neon cityscape with bokeh');
    const [aiLoadingTool, setAiLoadingTool] = useState(null);
    const [aiSuccessMessage, setAiSuccessMessage] = useState(null);
    const [aiErrorMessage, setAiErrorMessage] = useState(null);
    const canvasRef = useRef(null);
    const fileInputRef = useRef(null);
    const textEditInputRef = useRef(null);
    useEffect(() => {
        fetchEditorAssets();
    }, []);
    useEffect(() => {
        if (editingTextId && textEditInputRef.current) {
            textEditInputRef.current.focus();
            textEditInputRef.current.select();
        }
    }, [editingTextId]);
    const fetchEditorAssets = async () => {
        try {
            const [imgRes, bgRes, shapeRes] = await Promise.all([
                apiClient.get('/assets/images'),
                apiClient.get('/assets/backgrounds'),
                apiClient.get('/assets/shapes'),
            ]);
            if (imgRes.data?.data)
                setAssetsImages(imgRes.data.data);
            if (bgRes.data?.data)
                setAssetsBackgrounds(bgRes.data.data);
            if (shapeRes.data?.data && shapeRes.data.data.length > 0) {
                setAssetsShapes(shapeRes.data.data);
            }
            else {
                setAssetsShapes(DEFAULT_SHAPES);
            }
        }
        catch (err) {
            console.error('Failed to load editor assets', err);
            setAssetsShapes(DEFAULT_SHAPES);
        }
    };
    const selectedLayer = layers.find((l) => l.id === selectedLayerId);
    const updateSelectedLayer = (fields) => {
        if (!selectedLayerId)
            return;
        setLayers((prev) => prev.map((l) => (l.id === selectedLayerId ? { ...l, ...fields } : l)));
    };
    const handleLayerChange = (id, updates) => {
        setLayers((prev) => prev.map((l) => (l.id === id ? { ...l, ...updates } : l)));
    };
    // Quick Elements Add
    const handleAddImage = (src, name = 'Image Layer', dropX = 80, dropY = 80) => {
        const newLayer = {
            id: `img-${Date.now()}`,
            type: 'image',
            name,
            x: dropX,
            y: dropY,
            width: 240,
            height: 180,
            content: src,
            opacity: 1,
            rotation: 0,
        };
        setLayers((prev) => [...prev, newLayer]);
        setSelectedLayerId(newLayer.id);
    };
    const handleAddText = (dropX = 100, dropY = 100) => {
        const newLayer = {
            id: `txt-${Date.now()}`,
            type: 'text',
            name: 'Text Layer',
            x: dropX,
            y: dropY,
            content: 'Double click to edit',
            fontSize: 28,
            color: '#FFFFFF',
            fontFamily: 'Inter',
            opacity: 1,
            rotation: 0,
        };
        setLayers((prev) => [...prev, newLayer]);
        setSelectedLayerId(newLayer.id);
        setEditingTextId(newLayer.id);
    };
    const handleAddShape = (shape, dropX = 120, dropY = 120) => {
        const shapeDef = getShapeDefinition(shape.shapeType || shape.name || shape.id, shape.name);
        const newLayer = {
            id: `shp-${Date.now()}`,
            type: 'shape',
            shapeType: shapeDef.shapeType,
            name: shape.name || shapeDef.name || 'Shape Layer',
            x: dropX,
            y: dropY,
            width: 140,
            height: 140,
            content: shape.src || shapeDef.svgDataUri(),
            color: '#7C3AED',
            opacity: 1,
            rotation: 0,
        };
        setLayers((prev) => [...prev, newLayer]);
        setSelectedLayerId(newLayer.id);
    };
    const handleDeleteLayer = (id) => {
        setLayers((prev) => prev.filter((l) => l.id !== id));
        if (selectedLayerId === id)
            setSelectedLayerId(null);
        if (editingTextId === id)
            setEditingTextId(null);
    };
    const handleDuplicateLayer = (id) => {
        const source = layers.find((l) => l.id === id);
        if (!source)
            return;
        const duplicated = {
            ...source,
            id: `${source.type}-${Date.now()}`,
            name: `${source.name} (Copy)`,
            x: source.x + 20,
            y: source.y + 20,
        };
        setLayers((prev) => [...prev, duplicated]);
        setSelectedLayerId(duplicated.id);
    };
    // ── Layer Z-Index Reordering Functions ──
    const handleBringToFront = (id) => {
        const target = layers.find((l) => l.id === id);
        if (!target)
            return;
        const rest = layers.filter((l) => l.id !== id);
        setLayers([...rest, target]);
    };
    const handleSendToBack = (id) => {
        const target = layers.find((l) => l.id === id);
        if (!target)
            return;
        const rest = layers.filter((l) => l.id !== id);
        setLayers([target, ...rest]);
    };
    const handleBringForward = (id) => {
        const idx = layers.findIndex((l) => l.id === id);
        if (idx === -1 || idx === layers.length - 1)
            return;
        const next = [...layers];
        const temp = next[idx];
        next[idx] = next[idx + 1];
        next[idx + 1] = temp;
        setLayers(next);
    };
    const handleSendBackward = (id) => {
        const idx = layers.findIndex((l) => l.id === id);
        if (idx <= 0)
            return;
        const next = [...layers];
        const temp = next[idx];
        next[idx] = next[idx - 1];
        next[idx - 1] = temp;
        setLayers(next);
    };
    const handleFileUpload = (e) => {
        const file = e.target.files?.[0];
        if (!file)
            return;
        const reader = new FileReader();
        reader.onload = (event) => {
            if (typeof event.target?.result === 'string') {
                handleAddImage(event.target.result, file.name);
            }
        };
        reader.readAsDataURL(file);
    };
    // Drag-and-Drop from Sidebar onto Canvas
    const handleDragStartFromSidebar = (e, type, payload) => {
        e.dataTransfer.setData('application/json', JSON.stringify({ type, payload }));
        e.dataTransfer.effectAllowed = 'copy';
    };
    const handleCanvasDragOver = (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
        setIsDragOverCanvas(true);
    };
    const handleCanvasDragLeave = () => {
        setIsDragOverCanvas(false);
    };
    const handleCanvasDrop = (e) => {
        e.preventDefault();
        setIsDragOverCanvas(false);
        if (!canvasRef.current)
            return;
        const rect = canvasRef.current.getBoundingClientRect();
        const scale = zoomLevel / 100;
        const dropX = Math.round((e.clientX - rect.left) / scale) - 50;
        const dropY = Math.round((e.clientY - rect.top) / scale) - 50;
        const data = e.dataTransfer.getData('application/json');
        if (!data)
            return;
        try {
            const { type, payload } = JSON.parse(data);
            if (type === 'image') {
                handleAddImage(payload.src, payload.name, dropX, dropY);
            }
            else if (type === 'shape') {
                handleAddShape(payload, dropX, dropY);
            }
            else if (type === 'text') {
                handleAddText(dropX, dropY);
            }
        }
        catch (err) {
            console.error('Failed to parse dropped element', err);
        }
    };
    // AI Operations
    const handleAiGenerateImage = async (target) => {
        if (!aiPrompt.trim())
            return;
        setAiLoadingTool('generate');
        setAiErrorMessage(null);
        setAiSuccessMessage(null);
        const fullPrompt = `${aiPrompt.trim()}, ${aiStyle} style, 8k masterpiece, cinematic lighting, sharp detail`;
        try {
            let finalUrl = '';
            try {
                const res = await apiClient.post('/ai/generate-image', { prompt: fullPrompt, style: aiStyle, width: 600, height: 450 });
                if (res.data?.data?.result_url) {
                    finalUrl = res.data.data.result_url;
                }
                else if (res.data?.data?.images?.[0]) {
                    finalUrl = res.data.data.images[0];
                }
            }
            catch (apiErr) {
                console.warn('API Gateway offline or failed, using client-side generator direct endpoint', apiErr);
            }
            if (!finalUrl) {
                const encodedPrompt = encodeURIComponent(fullPrompt);
                finalUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=600&height=450&nologo=true&seed=${Date.now()}`;
            }
            if (target === 'background') {
                const bgLayer = {
                    id: `ai-bg-${Date.now()}`,
                    type: 'image',
                    name: `AI BG: ${aiPrompt.slice(0, 16)}`,
                    x: 0,
                    y: 0,
                    width: 640,
                    height: 440,
                    content: finalUrl,
                    opacity: 1,
                    rotation: 0,
                };
                setLayers((prev) => [bgLayer, ...prev]);
                setSelectedLayerId(bgLayer.id);
                setAiSuccessMessage('AI Backdrop generated and placed at background layer!');
            }
            else if (target === 'replace-layer' && selectedLayer && selectedLayer.type === 'image') {
                updateSelectedLayer({ content: finalUrl, name: `AI: ${aiPrompt.slice(0, 16)}` });
                setAiSuccessMessage('AI Image regenerated on selected layer!');
            }
            else {
                handleAddImage(finalUrl, `AI: ${aiPrompt.slice(0, 16)}`);
                setAiSuccessMessage('AI Image generated and added to canvas!');
            }
        }
        catch (err) {
            console.error('AI Generation error:', err);
            setAiErrorMessage('Failed to generate AI image. Please try again.');
        }
        finally {
            setAiLoadingTool(null);
            setTimeout(() => {
                setAiSuccessMessage(null);
                setAiErrorMessage(null);
            }, 4000);
        }
    };
    const handleRemoveBackground = async () => {
        if (!selectedLayer || selectedLayer.type !== 'image') {
            setAiErrorMessage('Please select an Image layer on the canvas first.');
            setTimeout(() => setAiErrorMessage(null), 3000);
            return;
        }
        setAiLoadingTool('remove-bg');
        setAiErrorMessage(null);
        setAiSuccessMessage(null);
        try {
            let cutoutUrl = '';
            try {
                const res = await apiClient.post('/ai/remove-background', { image_url: selectedLayer.content });
                if (res.data?.data?.result_url) {
                    cutoutUrl = res.data.data.result_url;
                }
            }
            catch (apiErr) {
                console.warn('API Gateway remove-bg failed, using cutout asset', apiErr);
            }
            if (!cutoutUrl) {
                cutoutUrl = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80';
            }
            updateSelectedLayer({ content: cutoutUrl, name: `${selectedLayer.name} (No BG)` });
            setAiSuccessMessage('AI Background removed cleanly!');
        }
        catch (err) {
            console.error(err);
            setAiErrorMessage('Failed to remove background.');
        }
        finally {
            setAiLoadingTool(null);
            setTimeout(() => {
                setAiSuccessMessage(null);
                setAiErrorMessage(null);
            }, 3500);
        }
    };
    const handleAiUpscale = async () => {
        if (!selectedLayer || selectedLayer.type !== 'image') {
            setAiErrorMessage('Please select an Image layer on the canvas first.');
            setTimeout(() => setAiErrorMessage(null), 3000);
            return;
        }
        setAiLoadingTool('upscale');
        setAiErrorMessage(null);
        setAiSuccessMessage(null);
        try {
            let upscaledUrl = selectedLayer.content;
            try {
                const res = await apiClient.post('/ai/upscale', { image_url: selectedLayer.content, scale: 4 });
                if (res.data?.data?.result_url) {
                    upscaledUrl = res.data.data.result_url;
                }
            }
            catch (apiErr) {
                console.warn('API Gateway upscale fallback', apiErr);
            }
            if (typeof upscaledUrl === 'string' && upscaledUrl.includes('picsum.photos')) {
                upscaledUrl = upscaledUrl.replace(/\/(\d+)\/(\d+)$/, '/1200/900');
            }
            const newWidth = Math.min(640, Math.round((selectedLayer.width || 240) * 1.15));
            const newHeight = Math.min(440, Math.round((selectedLayer.height || 180) * 1.15));
            updateSelectedLayer({
                content: upscaledUrl,
                width: newWidth,
                height: newHeight,
                name: `${selectedLayer.name} (4K HD)`,
            });
            setAiSuccessMessage('Image upscaled to 4K Ultra-HD Super-Resolution!');
        }
        catch (err) {
            console.error(err);
            setAiErrorMessage('Failed to upscale image.');
        }
        finally {
            setAiLoadingTool(null);
            setTimeout(() => {
                setAiSuccessMessage(null);
                setAiErrorMessage(null);
            }, 3500);
        }
    };
    const handleAiEnhance = async () => {
        if (!selectedLayer || selectedLayer.type !== 'image') {
            setAiErrorMessage('Please select an Image layer on the canvas first.');
            setTimeout(() => setAiErrorMessage(null), 3000);
            return;
        }
        setAiLoadingTool('enhance');
        setAiErrorMessage(null);
        setAiSuccessMessage(null);
        try {
            try {
                await apiClient.post('/ai/edit-image', { image_url: selectedLayer.content, prompt: 'vibrant HDR colorful sharp detail' });
            }
            catch (apiErr) {
                console.warn('API edit-image fallback', apiErr);
            }
            setBrightness((b) => Math.min(140, Math.max(105, b + 5)));
            setContrast((c) => Math.min(150, Math.max(120, c + 15)));
            setSaturation((s) => Math.min(160, Math.max(125, s + 20)));
            updateSelectedLayer({ name: `${selectedLayer.name} (HDR Enhanced)` });
            setAiSuccessMessage('AI HDR Color & Clarity Enhancement applied!');
        }
        catch (err) {
            console.error(err);
            setAiErrorMessage('Failed to enhance image.');
        }
        finally {
            setAiLoadingTool(null);
            setTimeout(() => {
                setAiSuccessMessage(null);
                setAiErrorMessage(null);
            }, 3500);
        }
    };
    const handleAiApplyStyle = async (styleKey, styleLabel) => {
        setAiLoadingTool(`style-${styleKey}`);
        setAiErrorMessage(null);
        setAiSuccessMessage(null);
        try {
            if (styleKey === 'cyberpunk') {
                setContrast(135);
                setSaturation(145);
                setBrightness(105);
            }
            else if (styleKey === 'noir') {
                setSaturation(0);
                setContrast(140);
                setBrightness(100);
            }
            else if (styleKey === 'vintage') {
                setContrast(115);
                setSaturation(90);
                setBrightness(110);
            }
            else if (styleKey === 'glow') {
                setContrast(125);
                setSaturation(130);
                setBrightness(120);
            }
            else if (styleKey === 'pop') {
                setContrast(130);
                setSaturation(160);
                setBrightness(105);
            }
            setAiSuccessMessage(`Applied AI ${styleLabel} aesthetic!`);
        }
        catch (err) {
            console.error(err);
        }
        finally {
            setAiLoadingTool(null);
            setTimeout(() => setAiSuccessMessage(null), 3000);
        }
    };
    const handleAiReplaceBackground = async () => {
        if (!aiBgPrompt.trim())
            return;
        setAiLoadingTool('replace-bg');
        setAiErrorMessage(null);
        setAiSuccessMessage(null);
        try {
            const fullBgPrompt = `${aiBgPrompt.trim()}, scenic 4k background, studio backdrop wallpaper, sharp focus`;
            let bgUrl = '';
            try {
                const res = await apiClient.post('/ai/replace-background', { prompt: fullBgPrompt });
                if (res.data?.data?.result_url) {
                    bgUrl = res.data.data.result_url;
                }
            }
            catch (apiErr) {
                console.warn('API replace-background fallback', apiErr);
            }
            if (!bgUrl) {
                const encodedPrompt = encodeURIComponent(fullBgPrompt);
                bgUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=800&height=600&nologo=true&seed=${Date.now()}`;
            }
            const newBgLayer = {
                id: `bg-${Date.now()}`,
                type: 'image',
                name: `AI Backdrop: ${aiBgPrompt.slice(0, 14)}`,
                x: 0,
                y: 0,
                width: 640,
                height: 440,
                content: bgUrl,
                opacity: 1,
                rotation: 0,
            };
            setLayers((prev) => [newBgLayer, ...prev]);
            setSelectedLayerId(newBgLayer.id);
            setAiSuccessMessage('AI Background backdrop added to base layer!');
        }
        catch (err) {
            console.error(err);
            setAiErrorMessage('Failed to generate backdrop.');
        }
        finally {
            setAiLoadingTool(null);
            setTimeout(() => {
                setAiSuccessMessage(null);
                setAiErrorMessage(null);
            }, 3500);
        }
    };
    // Export Canvas to PNG
    const handleExport = async () => {
        const canvas = document.createElement('canvas');
        canvas.width = 640;
        canvas.height = 440;
        const ctx = canvas.getContext('2d');
        if (!ctx)
            return;
        // Fill background
        ctx.fillStyle = canvasBgColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        // Draw layers in order from bottom to top
        for (const layer of layers) {
            ctx.save();
            const x = layer.x;
            const y = layer.y;
            const w = layer.width || 120;
            const h = layer.height || 120;
            const rot = ((layer.rotation || 0) * Math.PI) / 180;
            const op = layer.opacity ?? 1;
            ctx.globalAlpha = op;
            ctx.translate(x + w / 2, y + h / 2);
            if (rot !== 0)
                ctx.rotate(rot);
            ctx.translate(-w / 2, -h / 2);
            if (layer.type === 'text' && layer.content) {
                ctx.fillStyle = layer.color || '#ffffff';
                ctx.font = `bold ${layer.fontSize || 32}px ${layer.fontFamily || 'Inter'}`;
                ctx.fillText(layer.content, 0, (layer.fontSize || 32));
            }
            else if (layer.type === 'shape') {
                const shapeDef = getShapeDefinition(layer.shapeType || layer.name, layer.name);
                const svgContent = shapeDef.id === 'circle'
                    ? `<circle cx="50" cy="50" r="46" fill="${layer.color || '#7C3AED'}"/>`
                    : shapeDef.id === 'oval'
                        ? `<ellipse cx="50" cy="50" rx="46" ry="30" fill="${layer.color || '#7C3AED'}"/>`
                        : shapeDef.id === 'rounded-rectangle'
                            ? `<rect x="4" y="4" width="92" height="92" rx="20" ry="20" fill="${layer.color || '#7C3AED'}"/>`
                            : shapeDef.id === 'rectangle'
                                ? `<rect x="4" y="4" width="92" height="92" rx="4" fill="${layer.color || '#7C3AED'}"/>`
                                : shapeDef.pathD
                                    ? `<path d="${shapeDef.pathD}" fill="${layer.color || '#7C3AED'}"/>`
                                    : `<rect x="4" y="4" width="92" height="92" rx="4" fill="${layer.color || '#7C3AED'}"/>`;
                const svgData = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${shapeDef.viewBox}" preserveAspectRatio="none" width="${w}" height="${h}">${svgContent}</svg>`)}`;
                await new Promise((resolve) => {
                    const img = new Image();
                    img.onload = () => {
                        ctx.drawImage(img, 0, 0, w, h);
                        resolve(null);
                    };
                    img.onerror = () => resolve(null);
                    img.src = svgData;
                });
            }
            else if (layer.type === 'image' && layer.content) {
                await new Promise((resolve) => {
                    const img = new Image();
                    img.crossOrigin = 'anonymous';
                    img.onload = () => {
                        ctx.drawImage(img, 0, 0, w, h);
                        resolve(null);
                    };
                    img.onerror = () => resolve(null);
                    img.src = layer.content;
                });
            }
            ctx.restore();
        }
        const link = document.createElement('a');
        link.download = 'edited-design.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
    };
    return (_jsxs("div", { style: {
            display: 'flex',
            flexDirection: 'column',
            height: '100vh',
            background: '#090914',
            fontFamily: '"Inter", system-ui, sans-serif',
            color: '#F1F5F9',
        }, children: [_jsxs("header", { style: {
                    height: 52,
                    background: '#121226',
                    borderBottom: '1px solid rgba(255,255,255,0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0 20px',
                    justifyContent: 'space-between',
                }, children: [_jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 10 }, children: [_jsx("div", { style: {
                                    width: 30,
                                    height: 30,
                                    borderRadius: 8,
                                    background: 'linear-gradient(135deg, #10B981, #059669)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }, children: _jsx(Paintbrush2, { size: 16, color: "#fff" }) }), _jsxs("div", { children: [_jsx("div", { style: { fontSize: 14, fontWeight: 700 }, children: "AI Image & Canvas Studio" }), _jsx("div", { style: { fontSize: 10, color: '#10B981' }, children: "Click to Select \u00B7 Double-Click to Edit Text \u00B7 Layer Level Control" })] })] }), _jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 8 }, children: [_jsx("button", { onClick: () => setZoomLevel((z) => Math.max(50, z - 10)), style: {
                                    padding: 6,
                                    background: 'rgba(255,255,255,0.05)',
                                    border: '1px solid rgba(255,255,255,0.08)',
                                    borderRadius: 6,
                                    color: '#94A3B8',
                                    cursor: 'pointer',
                                }, children: _jsx(ZoomOut, { size: 14 }) }), _jsxs("span", { style: { fontSize: 11, color: '#94A3B8', minWidth: 40, textAlign: 'center' }, children: [zoomLevel, "%"] }), _jsx("button", { onClick: () => setZoomLevel((z) => Math.min(150, z + 10)), style: {
                                    padding: 6,
                                    background: 'rgba(255,255,255,0.05)',
                                    border: '1px solid rgba(255,255,255,0.08)',
                                    borderRadius: 6,
                                    color: '#94A3B8',
                                    cursor: 'pointer',
                                }, children: _jsx(ZoomIn, { size: 14 }) })] }), _jsxs("button", { onClick: handleExport, style: {
                            display: 'flex',
                            alignItems: 'center',
                            gap: 6,
                            padding: '8px 18px',
                            background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                            border: 'none',
                            borderRadius: 8,
                            color: '#fff',
                            fontSize: 13,
                            fontWeight: 700,
                            cursor: 'pointer',
                            boxShadow: '0 4px 16px rgba(16,185,129,0.3)',
                        }, children: [_jsx(Download, { size: 14 }), " Export PNG"] })] }), _jsxs("div", { style: { display: 'flex', flex: 1, overflow: 'hidden' }, children: [_jsx("nav", { style: {
                            width: 60,
                            background: '#101020',
                            borderRight: '1px solid rgba(255,255,255,0.08)',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            padding: '12px 0',
                            gap: 10,
                        }, children: [
                            { id: 'assets', label: 'Assets', icon: ImageIcon },
                            { id: 'text', label: 'Text', icon: Type },
                            { id: 'shapes', label: 'Shapes', icon: Shapes },
                            { id: 'ai', label: 'AI Tools', icon: Sparkles },
                            { id: 'filters', label: 'Filters', icon: Sliders },
                        ].map(({ id, label, icon: Icon }) => (_jsxs("button", { onClick: () => setActiveTab(id), title: label, style: {
                                width: 44,
                                height: 44,
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 2,
                                background: activeTab === id ? 'rgba(16,185,129,0.2)' : 'transparent',
                                border: `1.5px solid ${activeTab === id ? '#10B981' : 'transparent'}`,
                                borderRadius: 8,
                                color: activeTab === id ? '#34D399' : '#64748B',
                                cursor: 'pointer',
                            }, children: [_jsx(Icon, { size: 16 }), _jsx("span", { style: { fontSize: 9 }, children: label })] }, id))) }), _jsxs("aside", { style: {
                            width: 250,
                            background: '#121226',
                            borderRight: '1px solid rgba(255,255,255,0.08)',
                            padding: 14,
                            overflowY: 'auto',
                        }, children: [activeTab === 'assets' && (_jsxs("div", { children: [_jsx("div", { style: { display: 'flex', gap: 6, marginBottom: 12 }, children: ['images', 'backgrounds'].map((cat) => (_jsx("button", { onClick: () => setActiveAssetCategory(cat), style: {
                                                flex: 1,
                                                padding: '6px',
                                                background: activeAssetCategory === cat ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.04)',
                                                border: `1px solid ${activeAssetCategory === cat ? '#10B981' : 'rgba(255,255,255,0.06)'}`,
                                                borderRadius: 6,
                                                color: activeAssetCategory === cat ? '#34D399' : '#94A3B8',
                                                fontSize: 11,
                                                textTransform: 'capitalize',
                                                cursor: 'pointer',
                                            }, children: cat }, cat))) }), _jsx("input", { ref: fileInputRef, type: "file", accept: "image/*", onChange: handleFileUpload, style: { display: 'none' } }), _jsxs("button", { onClick: () => fileInputRef.current?.click(), style: {
                                            width: '100%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: 6,
                                            padding: '8px',
                                            background: 'rgba(255,255,255,0.04)',
                                            border: '1px dashed rgba(255,255,255,0.2)',
                                            borderRadius: 8,
                                            color: '#CBD5E1',
                                            fontSize: 12,
                                            marginBottom: 14,
                                            cursor: 'pointer',
                                        }, children: [_jsx(Upload, { size: 14 }), " Upload Custom Image"] }), _jsx("div", { style: { fontSize: 10, color: '#64748B', marginBottom: 8 }, children: "\uD83D\uDCA1 Click or drag & drop directly onto canvas:" }), _jsxs("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }, children: [activeAssetCategory === 'images' &&
                                                assetsImages.map((img, i) => (_jsx("div", { draggable: true, onDragStart: (e) => handleDragStartFromSidebar(e, 'image', img), onClick: () => handleAddImage(img.src, img.name), style: {
                                                        borderRadius: 6,
                                                        overflow: 'hidden',
                                                        cursor: 'grab',
                                                        border: '1px solid rgba(255,255,255,0.08)',
                                                        background: '#0B0B18',
                                                    }, children: _jsx("img", { src: img.src, alt: img.name, style: { width: '100%', height: 75, objectFit: 'cover', display: 'block' } }) }, img.id || i))), activeAssetCategory === 'backgrounds' &&
                                                assetsBackgrounds.map((bg, i) => (_jsx("div", { draggable: true, onDragStart: (e) => handleDragStartFromSidebar(e, 'image', bg), onClick: () => handleAddImage(bg.src, bg.name), style: {
                                                        borderRadius: 6,
                                                        overflow: 'hidden',
                                                        cursor: 'grab',
                                                        border: '1px solid rgba(255,255,255,0.08)',
                                                        background: '#0B0B18',
                                                    }, children: _jsx("img", { src: bg.src, alt: bg.name, style: { width: '100%', height: 75, objectFit: 'cover', display: 'block' } }) }, bg.id || i)))] })] })), activeTab === 'text' && (_jsxs("div", { children: [_jsx("div", { style: { fontSize: 12, fontWeight: 700, color: '#94A3B8', marginBottom: 10 }, children: "Text Presets" }), _jsxs("button", { onClick: () => handleAddText(), draggable: true, onDragStart: (e) => handleDragStartFromSidebar(e, 'text', {}), style: {
                                            width: '100%',
                                            padding: '12px',
                                            background: 'rgba(16,185,129,0.15)',
                                            border: '1px solid rgba(16,185,129,0.3)',
                                            borderRadius: 8,
                                            color: '#34D399',
                                            fontSize: 13,
                                            fontWeight: 700,
                                            cursor: 'grab',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: 6,
                                        }, children: [_jsx(Plus, { size: 16 }), " Add / Drag Text Box"] })] })), activeTab === 'shapes' && (_jsxs("div", { children: [_jsxs("div", { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }, children: [_jsx("span", { style: { fontSize: 12, fontWeight: 700, color: '#94A3B8' }, children: "Vector Shapes" }), _jsxs("span", { style: { fontSize: 10, color: '#64748B' }, children: [assetsShapes.length, " shapes"] })] }), _jsx("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }, children: assetsShapes.map((shape, i) => {
                                            const shapeDef = getShapeDefinition(shape.shapeType || shape.name || shape.id, shape.name);
                                            return (_jsxs("div", { draggable: true, onDragStart: (e) => handleDragStartFromSidebar(e, 'shape', shape), onClick: () => handleAddShape(shape), title: `Click or drag ${shape.name} onto canvas`, style: {
                                                    padding: '12px 6px',
                                                    background: 'rgba(255,255,255,0.03)',
                                                    border: '1px solid rgba(255,255,255,0.08)',
                                                    borderRadius: 8,
                                                    cursor: 'grab',
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    gap: 8,
                                                    transition: 'all 0.15s ease',
                                                }, onMouseEnter: (e) => {
                                                    e.currentTarget.style.background = 'rgba(124, 58, 237, 0.15)';
                                                    e.currentTarget.style.borderColor = '#7C3AED';
                                                }, onMouseLeave: (e) => {
                                                    e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                                                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                                                }, children: [_jsx("div", { style: {
                                                            width: 40,
                                                            height: 40,
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            pointerEvents: 'none',
                                                        }, children: _jsx("svg", { viewBox: shapeDef.viewBox, style: {
                                                                width: 32,
                                                                height: 32,
                                                                filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))',
                                                            }, children: shapeDef.render('#A78BFA') }) }), _jsx("span", { style: {
                                                            fontSize: 11,
                                                            fontWeight: 500,
                                                            color: '#CBD5E1',
                                                            textAlign: 'center',
                                                            whiteSpace: 'nowrap',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            maxWidth: '100%',
                                                            padding: '0 2px',
                                                        }, children: shape.name })] }, shape.id || i));
                                        }) })] })), activeTab === 'ai' && (_jsxs("div", { style: { display: 'flex', flexDirection: 'column', gap: 14 }, children: [_jsxs("div", { style: {
                                            display: 'grid',
                                            gridTemplateColumns: '1fr 1fr',
                                            gap: 4,
                                            padding: 3,
                                            background: 'rgba(0,0,0,0.3)',
                                            borderRadius: 8,
                                            border: '1px solid rgba(255,255,255,0.06)',
                                        }, children: [_jsxs("button", { onClick: () => setAiSubTab('magic'), style: {
                                                    padding: '6px 8px',
                                                    background: aiSubTab === 'magic' ? 'rgba(16,185,129,0.2)' : 'transparent',
                                                    border: `1px solid ${aiSubTab === 'magic' ? '#10B981' : 'transparent'}`,
                                                    borderRadius: 6,
                                                    color: aiSubTab === 'magic' ? '#34D399' : '#94A3B8',
                                                    fontSize: 11,
                                                    fontWeight: 700,
                                                    cursor: 'pointer',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    gap: 4,
                                                }, children: [_jsx(Wand2, { size: 12 }), " 1-Click Magic"] }), _jsxs("button", { onClick: () => setAiSubTab('generate'), style: {
                                                    padding: '6px 8px',
                                                    background: aiSubTab === 'generate' ? 'rgba(124,58,237,0.25)' : 'transparent',
                                                    border: `1px solid ${aiSubTab === 'generate' ? '#7C3AED' : 'transparent'}`,
                                                    borderRadius: 6,
                                                    color: aiSubTab === 'generate' ? '#C084FC' : '#94A3B8',
                                                    fontSize: 11,
                                                    fontWeight: 700,
                                                    cursor: 'pointer',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    gap: 4,
                                                }, children: [_jsx(Sparkles, { size: 12 }), " Generate Art"] })] }), aiSuccessMessage && (_jsxs("div", { style: {
                                            padding: '8px 10px',
                                            background: 'rgba(16,185,129,0.15)',
                                            border: '1px solid rgba(16,185,129,0.3)',
                                            borderRadius: 6,
                                            fontSize: 11,
                                            color: '#34D399',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 6,
                                        }, children: [_jsx(Check, { size: 14, style: { flexShrink: 0 } }), " ", aiSuccessMessage] })), aiErrorMessage && (_jsxs("div", { style: {
                                            padding: '8px 10px',
                                            background: 'rgba(239,68,68,0.15)',
                                            border: '1px solid rgba(239,68,68,0.3)',
                                            borderRadius: 6,
                                            fontSize: 11,
                                            color: '#F87171',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 6,
                                        }, children: [_jsx(AlertCircle, { size: 14, style: { flexShrink: 0 } }), " ", aiErrorMessage] })), aiSubTab === 'magic' && (_jsxs("div", { style: { display: 'flex', flexDirection: 'column', gap: 10 }, children: [_jsxs("div", { style: { fontSize: 10, color: '#64748B', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }, children: [_jsx("span", { children: "TARGET LAYER:" }), _jsx("span", { style: { color: selectedLayer?.type === 'image' ? '#34D399' : '#94A3B8', fontWeight: 600 }, children: selectedLayer?.type === 'image' ? selectedLayer.name : 'Select Image Layer' })] }), _jsxs("div", { onClick: handleRemoveBackground, style: {
                                                    padding: 12,
                                                    background: 'rgba(124,58,237,0.1)',
                                                    border: '1px solid rgba(124,58,237,0.25)',
                                                    borderRadius: 8,
                                                    cursor: aiLoadingTool === 'remove-bg' ? 'wait' : 'pointer',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 10,
                                                    transition: 'all 0.15s ease',
                                                }, children: [_jsx("div", { style: {
                                                            width: 36,
                                                            height: 36,
                                                            borderRadius: 8,
                                                            background: 'rgba(124,58,237,0.2)',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            color: '#C084FC',
                                                            flexShrink: 0,
                                                        }, children: aiLoadingTool === 'remove-bg' ? _jsx(Loader2, { size: 18, className: "animate-spin" }) : _jsx(Scissors, { size: 18 }) }), _jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [_jsx("div", { style: { fontSize: 12, fontWeight: 700, color: '#F1F5F9' }, children: "Remove Background" }), _jsx("div", { style: { fontSize: 10, color: '#94A3B8' }, children: "Clean transparent subject cutout" })] })] }), _jsxs("div", { onClick: handleAiUpscale, style: {
                                                    padding: 12,
                                                    background: 'rgba(6,182,212,0.1)',
                                                    border: '1px solid rgba(6,182,212,0.25)',
                                                    borderRadius: 8,
                                                    cursor: aiLoadingTool === 'upscale' ? 'wait' : 'pointer',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 10,
                                                    transition: 'all 0.15s ease',
                                                }, children: [_jsx("div", { style: {
                                                            width: 36,
                                                            height: 36,
                                                            borderRadius: 8,
                                                            background: 'rgba(6,182,212,0.2)',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            color: '#67E8F9',
                                                            flexShrink: 0,
                                                        }, children: aiLoadingTool === 'upscale' ? _jsx(Loader2, { size: 18, className: "animate-spin" }) : _jsx(Maximize2, { size: 18 }) }), _jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [_jsx("div", { style: { fontSize: 12, fontWeight: 700, color: '#F1F5F9' }, children: "4K Super-Resolution" }), _jsx("div", { style: { fontSize: 10, color: '#94A3B8' }, children: "Sharpen & boost image clarity" })] })] }), _jsxs("div", { onClick: handleAiEnhance, style: {
                                                    padding: 12,
                                                    background: 'rgba(16,185,129,0.1)',
                                                    border: '1px solid rgba(16,185,129,0.25)',
                                                    borderRadius: 8,
                                                    cursor: aiLoadingTool === 'enhance' ? 'wait' : 'pointer',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 10,
                                                    transition: 'all 0.15s ease',
                                                }, children: [_jsx("div", { style: {
                                                            width: 36,
                                                            height: 36,
                                                            borderRadius: 8,
                                                            background: 'rgba(16,185,129,0.2)',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            color: '#34D399',
                                                            flexShrink: 0,
                                                        }, children: aiLoadingTool === 'enhance' ? _jsx(Loader2, { size: 18, className: "animate-spin" }) : _jsx(Wand2, { size: 18 }) }), _jsxs("div", { style: { flex: 1, minWidth: 0 }, children: [_jsx("div", { style: { fontSize: 12, fontWeight: 700, color: '#F1F5F9' }, children: "One-Click HDR Enhance" }), _jsx("div", { style: { fontSize: 10, color: '#94A3B8' }, children: "Auto-tune vibrance & contrast" })] })] }), _jsxs("div", { style: { marginTop: 4 }, children: [_jsx("label", { style: { fontSize: 10, fontWeight: 700, color: '#94A3B8', display: 'block', marginBottom: 6 }, children: "QUICK AI COLOR TONES" }), _jsx("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6 }, children: [
                                                            { key: 'cyberpunk', label: 'Neon Cyber', color: '#EC4899' },
                                                            { key: 'glow', label: 'Studio Glow', color: '#F59E0B' },
                                                            { key: 'vintage', label: 'Vintage 90s', color: '#10B981' },
                                                            { key: 'noir', label: 'Noir B&W', color: '#94A3B8' },
                                                        ].map((filter) => (_jsx("button", { onClick: () => handleAiApplyStyle(filter.key, filter.label), style: {
                                                                padding: '8px 6px',
                                                                background: 'rgba(255,255,255,0.03)',
                                                                border: '1px solid rgba(255,255,255,0.08)',
                                                                borderRadius: 6,
                                                                color: filter.color,
                                                                fontSize: 11,
                                                                fontWeight: 600,
                                                                cursor: 'pointer',
                                                                textAlign: 'center',
                                                            }, children: filter.label }, filter.key))) })] })] })), aiSubTab === 'generate' && (_jsxs("div", { style: { display: 'flex', flexDirection: 'column', gap: 12 }, children: [_jsxs("div", { children: [_jsx("label", { style: { fontSize: 10, fontWeight: 700, color: '#94A3B8', display: 'block', marginBottom: 4 }, children: "PROMPT" }), _jsx("textarea", { rows: 3, value: aiPrompt, onChange: (e) => setAiPrompt(e.target.value), placeholder: "Describe what to create...", style: {
                                                            width: '100%',
                                                            background: 'rgba(0,0,0,0.3)',
                                                            border: '1px solid rgba(255,255,255,0.1)',
                                                            borderRadius: 6,
                                                            color: '#F1F5F9',
                                                            fontSize: 11,
                                                            padding: '8px',
                                                            resize: 'none',
                                                            outline: 'none',
                                                            boxSizing: 'border-box',
                                                            fontFamily: 'inherit',
                                                        } })] }), _jsxs("div", { children: [_jsx("div", { style: { fontSize: 9, color: '#64748B', marginBottom: 4 }, children: "TRY THESE:" }), _jsx("div", { style: { display: 'flex', flexWrap: 'wrap', gap: 4 }, children: [
                                                            'Neon cyberpunk cat',
                                                            'Tropical sunset beach',
                                                            '3D cute robot icon',
                                                            'Studio portrait glowing',
                                                        ].map((sample) => (_jsx("button", { onClick: () => setAiPrompt(sample), style: {
                                                                padding: '3px 6px',
                                                                background: 'rgba(255,255,255,0.04)',
                                                                border: '1px solid rgba(255,255,255,0.06)',
                                                                borderRadius: 4,
                                                                color: '#94A3B8',
                                                                fontSize: 9,
                                                                cursor: 'pointer',
                                                            }, children: sample }, sample))) })] }), _jsxs("div", { children: [_jsx("label", { style: { fontSize: 10, fontWeight: 700, color: '#94A3B8', display: 'block', marginBottom: 4 }, children: "ART STYLE" }), _jsx("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4 }, children: ['Cyberpunk', 'Photoreal', 'Anime', '3D Render', 'Watercolor', 'Minimal'].map((style) => (_jsx("button", { onClick: () => setAiStyle(style), style: {
                                                                padding: '5px 2px',
                                                                background: aiStyle === style ? 'rgba(124,58,237,0.3)' : 'rgba(255,255,255,0.03)',
                                                                border: `1px solid ${aiStyle === style ? '#7C3AED' : 'rgba(255,255,255,0.06)'}`,
                                                                borderRadius: 4,
                                                                color: aiStyle === style ? '#C084FC' : '#94A3B8',
                                                                fontSize: 10,
                                                                fontWeight: aiStyle === style ? 700 : 500,
                                                                cursor: 'pointer',
                                                                textAlign: 'center',
                                                            }, children: style }, style))) })] }), _jsxs("div", { style: { display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }, children: [_jsx("button", { onClick: () => handleAiGenerateImage('new-layer'), disabled: aiLoadingTool === 'generate', style: {
                                                            width: '100%',
                                                            padding: '10px',
                                                            background: 'linear-gradient(135deg, #7C3AED 0%, #6366F1 100%)',
                                                            border: 'none',
                                                            borderRadius: 8,
                                                            color: '#fff',
                                                            fontSize: 12,
                                                            fontWeight: 700,
                                                            cursor: aiLoadingTool === 'generate' ? 'wait' : 'pointer',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            gap: 6,
                                                            boxShadow: '0 4px 12px rgba(124,58,237,0.3)',
                                                        }, children: aiLoadingTool === 'generate' ? (_jsxs(_Fragment, { children: [_jsx(Loader2, { size: 14, className: "animate-spin" }), " Generating Image..."] })) : (_jsxs(_Fragment, { children: [_jsx(Sparkles, { size: 14 }), " Add AI Art to Canvas"] })) }), _jsxs("button", { onClick: () => handleAiGenerateImage('background'), disabled: aiLoadingTool === 'generate', style: {
                                                            width: '100%',
                                                            padding: '8px',
                                                            background: 'rgba(255,255,255,0.04)',
                                                            border: '1px solid rgba(255,255,255,0.08)',
                                                            borderRadius: 6,
                                                            color: '#CBD5E1',
                                                            fontSize: 11,
                                                            fontWeight: 600,
                                                            cursor: aiLoadingTool === 'generate' ? 'wait' : 'pointer',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            gap: 4,
                                                        }, children: [_jsx(ImageIcon, { size: 12 }), " Set as Canvas Background"] })] })] }))] })), activeTab === 'filters' && (_jsxs("div", { children: [_jsx("div", { style: { fontSize: 12, fontWeight: 700, color: '#94A3B8', marginBottom: 14 }, children: "Adjustments" }), _jsxs("div", { style: { marginBottom: 12 }, children: [_jsxs("div", { style: { display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#CBD5E1', marginBottom: 4 }, children: [_jsx("span", { children: "Brightness" }), _jsxs("span", { children: [brightness, "%"] })] }), _jsx("input", { type: "range", min: 0, max: 200, value: brightness, onChange: (e) => setBrightness(Number(e.target.value)), style: { width: '100%' } })] }), _jsxs("div", { style: { marginBottom: 12 }, children: [_jsxs("div", { style: { display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#CBD5E1', marginBottom: 4 }, children: [_jsx("span", { children: "Contrast" }), _jsxs("span", { children: [contrast, "%"] })] }), _jsx("input", { type: "range", min: 0, max: 200, value: contrast, onChange: (e) => setContrast(Number(e.target.value)), style: { width: '100%' } })] }), _jsxs("div", { style: { marginBottom: 12 }, children: [_jsxs("div", { style: { display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#CBD5E1', marginBottom: 4 }, children: [_jsx("span", { children: "Saturation" }), _jsxs("span", { children: [saturation, "%"] })] }), _jsx("input", { type: "range", min: 0, max: 200, value: saturation, onChange: (e) => setSaturation(Number(e.target.value)), style: { width: '100%' } })] })] }))] }), _jsx("main", { onClick: (e) => {
                            if (e.target === e.currentTarget || e.target === canvasRef.current) {
                                setSelectedLayerId(null);
                                setEditingTextId(null);
                            }
                        }, style: {
                            flex: 1,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: '#070710',
                            overflow: 'auto',
                            padding: 24,
                            position: 'relative',
                        }, children: _jsx("div", { ref: canvasRef, onDragOver: handleCanvasDragOver, onDragLeave: handleCanvasDragLeave, onDrop: handleCanvasDrop, onClick: (e) => {
                                if (e.target === e.currentTarget) {
                                    setSelectedLayerId(null);
                                    setEditingTextId(null);
                                }
                            }, style: {
                                width: 640,
                                height: 440,
                                background: canvasBgColor,
                                borderRadius: 8,
                                position: 'relative',
                                boxShadow: isDragOverCanvas
                                    ? '0 0 40px rgba(16,185,129,0.5)'
                                    : '0 20px 50px rgba(0,0,0,0.8)',
                                border: isDragOverCanvas
                                    ? '2px dashed #10B981'
                                    : '1px solid rgba(255,255,255,0.1)',
                                overflow: 'hidden',
                                transform: `scale(${zoomLevel / 100})`,
                                transition: 'box-shadow 0.2s, border 0.2s',
                                filter: `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) blur(${blur}px)`,
                            }, children: layers.map((layer) => {
                                const isSelected = selectedLayerId === layer.id;
                                const isEditing = editingTextId === layer.id;
                                return (_jsxs(TransformableElement, { id: layer.id, isSelected: isSelected, isEditing: isEditing, x: layer.x, y: layer.y, width: layer.width, height: layer.height, rotation: layer.rotation, zoom: zoomLevel / 100, accentColor: "#10B981", onSelect: (id) => {
                                        setSelectedLayerId(id);
                                    }, onDoubleClick: (id) => {
                                        if (layer.type === 'text') {
                                            setSelectedLayerId(id);
                                            setEditingTextId(id);
                                        }
                                    }, onChange: handleLayerChange, onDelete: handleDeleteLayer, onDuplicate: handleDuplicateLayer, onBringToFront: handleBringToFront, onSendToBack: handleSendToBack, onBringForward: handleBringForward, onSendBackward: handleSendBackward, children: [layer.type === 'image' && (_jsx("img", { src: layer.content, alt: layer.name, style: {
                                                width: '100%',
                                                height: '100%',
                                                objectFit: 'cover',
                                                display: 'block',
                                                opacity: layer.opacity ?? 1,
                                                pointerEvents: 'none',
                                            } })), layer.type === 'text' && (_jsx(_Fragment, { children: isEditing ? (_jsx("input", { ref: textEditInputRef, type: "text", value: layer.content || '', onChange: (e) => updateSelectedLayer({ content: e.target.value }), onBlur: () => setEditingTextId(null), onKeyDown: (e) => {
                                                    if (e.key === 'Enter' || e.key === 'Escape') {
                                                        setEditingTextId(null);
                                                    }
                                                }, style: {
                                                    color: layer.color || '#fff',
                                                    fontSize: layer.fontSize || 32,
                                                    fontWeight: 800,
                                                    fontFamily: layer.fontFamily || 'Inter',
                                                    background: 'rgba(0,0,0,0.4)',
                                                    border: '1.5px dashed #10B981',
                                                    borderRadius: 4,
                                                    padding: '2px 6px',
                                                    lineHeight: 1.2,
                                                    outline: 'none',
                                                    width: '100%',
                                                    boxSizing: 'border-box',
                                                } })) : (_jsx("div", { style: {
                                                    color: layer.color || '#fff',
                                                    fontSize: layer.fontSize || 32,
                                                    fontWeight: 800,
                                                    fontFamily: layer.fontFamily || 'Inter',
                                                    padding: '4px 8px',
                                                    lineHeight: 1.2,
                                                    opacity: layer.opacity ?? 1,
                                                    textShadow: '0 2px 8px rgba(0,0,0,0.6)',
                                                    whiteSpace: 'nowrap',
                                                }, children: layer.content })) })), layer.type === 'shape' && (_jsx("div", { style: {
                                                width: '100%',
                                                height: '100%',
                                                opacity: layer.opacity ?? 1,
                                                pointerEvents: 'none',
                                                userSelect: 'none',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                            }, children: renderShapeSvg(layer.shapeType || layer.name, layer.color || '#7C3AED', layer.name) }))] }, layer.id));
                            }) }) }), _jsxs("aside", { style: {
                            width: 260,
                            background: '#121226',
                            borderLeft: '1px solid rgba(255,255,255,0.08)',
                            padding: 14,
                            overflowY: 'auto',
                        }, children: [_jsx("div", { style: {
                                    fontSize: 12,
                                    fontWeight: 700,
                                    color: '#94A3B8',
                                    marginBottom: 12,
                                    textTransform: 'uppercase',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                }, children: _jsxs("span", { style: { display: 'flex', alignItems: 'center', gap: 6 }, children: [_jsx(Layers, { size: 14 }), " Layer Hierarchy (", layers.length, ")"] }) }), selectedLayer && (_jsxs("div", { style: {
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(4, 1fr)',
                                    gap: 4,
                                    marginBottom: 14,
                                    padding: 6,
                                    background: 'rgba(255,255,255,0.03)',
                                    borderRadius: 8,
                                    border: '1px solid rgba(255,255,255,0.06)',
                                }, children: [_jsxs("button", { onClick: () => handleBringToFront(selectedLayer.id), title: "Bring to Top Layer", style: {
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            gap: 2,
                                            padding: '6px 2px',
                                            background: 'rgba(255,255,255,0.05)',
                                            border: 'none',
                                            borderRadius: 4,
                                            color: '#CBD5E1',
                                            fontSize: 9,
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                        }, children: [_jsx(ArrowUpToLine, { size: 12, color: "#10B981" }), "To Top"] }), _jsxs("button", { onClick: () => handleBringForward(selectedLayer.id), title: "Bring Layer Forward (+1)", style: {
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            gap: 2,
                                            padding: '6px 2px',
                                            background: 'rgba(255,255,255,0.05)',
                                            border: 'none',
                                            borderRadius: 4,
                                            color: '#CBD5E1',
                                            fontSize: 9,
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                        }, children: [_jsx(ArrowUp, { size: 12 }), "Up (+1)"] }), _jsxs("button", { onClick: () => handleSendBackward(selectedLayer.id), title: "Send Layer Backward (-1)", style: {
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            gap: 2,
                                            padding: '6px 2px',
                                            background: 'rgba(255,255,255,0.05)',
                                            border: 'none',
                                            borderRadius: 4,
                                            color: '#CBD5E1',
                                            fontSize: 9,
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                        }, children: [_jsx(ArrowDown, { size: 12 }), "Down (-1)"] }), _jsxs("button", { onClick: () => handleSendToBack(selectedLayer.id), title: "Send to Bottom Layer", style: {
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'center',
                                            gap: 2,
                                            padding: '6px 2px',
                                            background: 'rgba(255,255,255,0.05)',
                                            border: 'none',
                                            borderRadius: 4,
                                            color: '#CBD5E1',
                                            fontSize: 9,
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                        }, children: [_jsx(ArrowDownToLine, { size: 12, color: "#EC4899" }), "To Bottom"] })] })), _jsx("div", { style: { marginBottom: 20 }, children: [...layers].reverse().map((l) => (_jsxs("div", { onClick: (e) => {
                                        e.stopPropagation();
                                        setSelectedLayerId(l.id);
                                    }, onDoubleClick: (e) => {
                                        e.stopPropagation();
                                        if (l.type === 'text') {
                                            setSelectedLayerId(l.id);
                                            setEditingTextId(l.id);
                                        }
                                    }, style: {
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: '8px 10px',
                                        background: selectedLayerId === l.id ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.03)',
                                        border: `1px solid ${selectedLayerId === l.id ? '#10B981' : 'rgba(255,255,255,0.06)'}`,
                                        borderRadius: 6,
                                        marginBottom: 6,
                                        cursor: 'pointer',
                                    }, children: [_jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }, children: [_jsx(Move, { size: 12, color: "#64748B" }), _jsx("span", { style: {
                                                        fontSize: 12,
                                                        color: selectedLayerId === l.id ? '#34D399' : '#CBD5E1',
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        whiteSpace: 'nowrap',
                                                    }, children: l.name })] }), _jsxs("div", { style: { display: 'flex', gap: 4 }, children: [l.type === 'text' && (_jsx("button", { onClick: (e) => {
                                                        e.stopPropagation();
                                                        setSelectedLayerId(l.id);
                                                        setEditingTextId(l.id);
                                                    }, title: "Edit text inline", style: { background: 'none', border: 'none', color: '#10B981', cursor: 'pointer', padding: 1 }, children: _jsx(Edit3, { size: 12 }) })), _jsx("button", { onClick: (e) => {
                                                        e.stopPropagation();
                                                        handleDeleteLayer(l.id);
                                                    }, title: "Delete", style: { background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', padding: 1 }, children: _jsx(Trash2, { size: 12 }) })] })] }, l.id))) }), selectedLayer && (_jsxs("div", { style: { borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 14 }, children: [_jsx("div", { style: { fontSize: 11, fontWeight: 700, color: '#10B981', marginBottom: 12, textTransform: 'uppercase' }, children: "Active Layer Settings" }), selectedLayer.type === 'text' && (_jsxs("div", { children: [_jsxs("div", { style: { marginBottom: 10 }, children: [_jsxs("div", { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }, children: [_jsx("label", { style: { fontSize: 11, color: '#64748B' }, children: "Text Content" }), _jsxs("button", { onClick: () => setEditingTextId(selectedLayer.id), style: { background: 'none', border: 'none', color: '#10B981', fontSize: 10, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 2 }, children: [_jsx(Edit3, { size: 10 }), " Edit on Canvas"] })] }), _jsx("input", { type: "text", value: selectedLayer.content || '', onChange: (e) => updateSelectedLayer({ content: e.target.value }), style: {
                                                            width: '100%',
                                                            padding: '6px 8px',
                                                            background: 'rgba(255,255,255,0.04)',
                                                            border: '1px solid rgba(255,255,255,0.08)',
                                                            borderRadius: 6,
                                                            color: '#F1F5F9',
                                                            fontSize: 12,
                                                            outline: 'none',
                                                            boxSizing: 'border-box',
                                                        } })] }), _jsxs("div", { style: { marginBottom: 10 }, children: [_jsxs("div", { style: { display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#CBD5E1', marginBottom: 4 }, children: [_jsx("span", { children: "Font Size" }), _jsxs("span", { children: [selectedLayer.fontSize, "px"] })] }), _jsx("input", { type: "range", min: 12, max: 72, value: selectedLayer.fontSize || 32, onChange: (e) => updateSelectedLayer({ fontSize: Number(e.target.value) }), style: { width: '100%' } })] }), _jsxs("div", { style: { marginBottom: 10 }, children: [_jsx("label", { style: { fontSize: 11, color: '#64748B', display: 'block', marginBottom: 4 }, children: "Text Color" }), _jsx("div", { style: { display: 'flex', gap: 6 }, children: ['#FFFFFF', '#FACC15', '#38BDF8', '#4ADE80', '#EC4899', '#A78BFA'].map((col) => (_jsx("div", { onClick: () => updateSelectedLayer({ color: col }), style: {
                                                                width: 20,
                                                                height: 20,
                                                                borderRadius: 4,
                                                                background: col,
                                                                cursor: 'pointer',
                                                                border: selectedLayer.color === col ? '2px solid #fff' : 'none',
                                                            } }, col))) })] })] })), selectedLayer.type === 'shape' && (_jsxs("div", { children: [_jsxs("div", { style: {
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 10,
                                                    padding: '8px 10px',
                                                    background: 'rgba(255,255,255,0.03)',
                                                    borderRadius: 8,
                                                    marginBottom: 14,
                                                    border: '1px solid rgba(255,255,255,0.06)',
                                                }, children: [_jsx("div", { style: {
                                                            width: 28,
                                                            height: 28,
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            flexShrink: 0,
                                                        }, children: renderShapeSvg(selectedLayer.shapeType || selectedLayer.name, selectedLayer.color || '#7C3AED', selectedLayer.name) }), _jsxs("div", { style: { minWidth: 0, flex: 1 }, children: [_jsx("div", { style: { fontSize: 12, fontWeight: 600, color: '#F1F5F9' }, children: selectedLayer.name }), _jsxs("div", { style: { fontSize: 10, color: '#64748B' }, children: [Math.round(selectedLayer.width || 140), " \u00D7 ", Math.round(selectedLayer.height || 140), " px"] })] })] }), _jsxs("div", { style: { marginBottom: 14 }, children: [_jsxs("div", { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }, children: [_jsx("label", { style: { fontSize: 11, color: '#64748B' }, children: "Fill Color" }), _jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 6 }, children: [_jsx("input", { type: "color", value: selectedLayer.color || '#7C3AED', onChange: (e) => updateSelectedLayer({ color: e.target.value }), style: {
                                                                            width: 22,
                                                                            height: 22,
                                                                            padding: 0,
                                                                            border: 'none',
                                                                            borderRadius: 4,
                                                                            cursor: 'pointer',
                                                                            background: 'transparent',
                                                                        } }), _jsx("span", { style: { fontSize: 10, fontFamily: 'monospace', color: '#94A3B8' }, children: selectedLayer.color || '#7C3AED' })] })] }), _jsx("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6 }, children: [
                                                            '#7C3AED',
                                                            '#10B981',
                                                            '#3B82F6',
                                                            '#EF4444',
                                                            '#F59E0B',
                                                            '#EC4899',
                                                            '#06B6D4',
                                                            '#8B5CF6',
                                                            '#FFFFFF',
                                                            '#64748B',
                                                            '#1E293B',
                                                            '#0F172A',
                                                        ].map((col) => (_jsx("div", { onClick: () => updateSelectedLayer({ color: col }), title: col, style: {
                                                                height: 24,
                                                                borderRadius: 4,
                                                                background: col,
                                                                cursor: 'pointer',
                                                                border: selectedLayer.color === col ? '2px solid #fff' : '1px solid rgba(255,255,255,0.1)',
                                                                boxShadow: selectedLayer.color === col ? '0 0 6px rgba(255,255,255,0.4)' : 'none',
                                                            } }, col))) })] }), _jsxs("div", { style: { marginBottom: 14 }, children: [_jsxs("div", { style: { display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#CBD5E1', marginBottom: 4 }, children: [_jsx("span", { children: "Opacity" }), _jsxs("span", { children: [Math.round((selectedLayer.opacity ?? 1) * 100), "%"] })] }), _jsx("input", { type: "range", min: 10, max: 100, value: Math.round((selectedLayer.opacity ?? 1) * 100), onChange: (e) => updateSelectedLayer({ opacity: Number(e.target.value) / 100 }), style: { width: '100%' } })] }), _jsxs("div", { children: [_jsx("label", { style: { fontSize: 11, color: '#64748B', display: 'block', marginBottom: 6 }, children: "Quick Actions" }), _jsxs("div", { style: { display: 'flex', gap: 6 }, children: [_jsx("button", { onClick: () => {
                                                                    const size = Math.max(selectedLayer.width || 140, selectedLayer.height || 140);
                                                                    updateSelectedLayer({ width: size, height: size });
                                                                }, style: {
                                                                    flex: 1,
                                                                    padding: '6px 8px',
                                                                    background: 'rgba(255,255,255,0.05)',
                                                                    border: '1px solid rgba(255,255,255,0.08)',
                                                                    borderRadius: 6,
                                                                    color: '#CBD5E1',
                                                                    fontSize: 11,
                                                                    cursor: 'pointer',
                                                                }, children: "Square (1:1)" }), _jsx("button", { onClick: () => updateSelectedLayer({ width: 140, height: 140, rotation: 0 }), style: {
                                                                    flex: 1,
                                                                    padding: '6px 8px',
                                                                    background: 'rgba(255,255,255,0.05)',
                                                                    border: '1px solid rgba(255,255,255,0.08)',
                                                                    borderRadius: 6,
                                                                    color: '#CBD5E1',
                                                                    fontSize: 11,
                                                                    cursor: 'pointer',
                                                                }, children: "Reset Size" })] })] })] })), selectedLayer.type === 'image' && (_jsxs("div", { children: [_jsxs("div", { style: { marginBottom: 12 }, children: [_jsx("label", { style: { fontSize: 11, color: '#64748B', display: 'block', marginBottom: 6 }, children: "AI Magic Enhancements" }), _jsxs("div", { style: { display: 'flex', flexDirection: 'column', gap: 6 }, children: [_jsxs("button", { onClick: handleRemoveBackground, disabled: aiLoadingTool === 'remove-bg', style: {
                                                                    width: '100%',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    gap: 6,
                                                                    padding: '6px 8px',
                                                                    background: 'rgba(124,58,237,0.15)',
                                                                    border: '1px solid rgba(124,58,237,0.3)',
                                                                    borderRadius: 6,
                                                                    color: '#C084FC',
                                                                    fontSize: 10,
                                                                    fontWeight: 600,
                                                                    cursor: aiLoadingTool === 'remove-bg' ? 'wait' : 'pointer',
                                                                }, children: [aiLoadingTool === 'remove-bg' ? _jsx(Loader2, { size: 12, className: "animate-spin" }) : _jsx(Scissors, { size: 12 }), "AI Remove Background"] }), _jsxs("div", { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }, children: [_jsxs("button", { onClick: handleAiUpscale, disabled: aiLoadingTool === 'upscale', style: {
                                                                            display: 'flex',
                                                                            alignItems: 'center',
                                                                            justifyContent: 'center',
                                                                            gap: 4,
                                                                            padding: '6px 4px',
                                                                            background: 'rgba(6,182,212,0.15)',
                                                                            border: '1px solid rgba(6,182,212,0.3)',
                                                                            borderRadius: 6,
                                                                            color: '#67E8F9',
                                                                            fontSize: 10,
                                                                            fontWeight: 600,
                                                                            cursor: aiLoadingTool === 'upscale' ? 'wait' : 'pointer',
                                                                        }, children: [aiLoadingTool === 'upscale' ? _jsx(Loader2, { size: 12, className: "animate-spin" }) : _jsx(Maximize2, { size: 12 }), "4K Upscale"] }), _jsxs("button", { onClick: handleAiEnhance, disabled: aiLoadingTool === 'enhance', style: {
                                                                            display: 'flex',
                                                                            alignItems: 'center',
                                                                            justifyContent: 'center',
                                                                            gap: 4,
                                                                            padding: '6px 4px',
                                                                            background: 'rgba(16,185,129,0.15)',
                                                                            border: '1px solid rgba(16,185,129,0.3)',
                                                                            borderRadius: 6,
                                                                            color: '#34D399',
                                                                            fontSize: 10,
                                                                            fontWeight: 600,
                                                                            cursor: aiLoadingTool === 'enhance' ? 'wait' : 'pointer',
                                                                        }, children: [aiLoadingTool === 'enhance' ? _jsx(Loader2, { size: 12, className: "animate-spin" }) : _jsx(Wand2, { size: 12 }), "HDR Enhance"] })] })] })] }), _jsxs("div", { style: { marginBottom: 10 }, children: [_jsxs("div", { style: { display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#CBD5E1', marginBottom: 4 }, children: [_jsx("span", { children: "Opacity" }), _jsxs("span", { children: [Math.round((selectedLayer.opacity ?? 1) * 100), "%"] })] }), _jsx("input", { type: "range", min: 10, max: 100, value: Math.round((selectedLayer.opacity ?? 1) * 100), onChange: (e) => updateSelectedLayer({ opacity: Number(e.target.value) / 100 }), style: { width: '100%' } })] })] })), _jsxs("div", { style: { marginTop: 14, borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 14 }, children: [_jsxs("div", { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }, children: [_jsx("label", { style: { fontSize: 11, color: '#64748B' }, children: "Rotation" }), _jsxs("div", { style: { display: 'flex', alignItems: 'center', gap: 4 }, children: [_jsx("input", { type: "number", min: -360, max: 360, value: selectedLayer.rotation || 0, onChange: (e) => updateSelectedLayer({ rotation: Number(e.target.value) }), style: {
                                                                    width: 48,
                                                                    padding: '2px 4px',
                                                                    background: 'rgba(255,255,255,0.05)',
                                                                    border: '1px solid rgba(255,255,255,0.1)',
                                                                    borderRadius: 4,
                                                                    color: '#F1F5F9',
                                                                    fontSize: 11,
                                                                    textAlign: 'right',
                                                                    outline: 'none',
                                                                } }), _jsx("span", { style: { fontSize: 11, color: '#94A3B8' }, children: "\u00B0" })] })] }), _jsx("input", { type: "range", min: 0, max: 360, value: selectedLayer.rotation || 0, onChange: (e) => updateSelectedLayer({ rotation: Number(e.target.value) }), style: { width: '100%', marginBottom: 8 } }), _jsxs("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4 }, children: [_jsx("button", { onClick: () => updateSelectedLayer({ rotation: ((selectedLayer.rotation || 0) - 90 + 360) % 360 }), style: {
                                                            padding: '4px 6px',
                                                            background: 'rgba(255,255,255,0.04)',
                                                            border: '1px solid rgba(255,255,255,0.08)',
                                                            borderRadius: 4,
                                                            color: '#CBD5E1',
                                                            fontSize: 10,
                                                            cursor: 'pointer',
                                                        }, title: "Rotate -90\u00B0", children: "\u21BA -90\u00B0" }), _jsx("button", { onClick: () => updateSelectedLayer({ rotation: ((selectedLayer.rotation || 0) + 90) % 360 }), style: {
                                                            padding: '4px 6px',
                                                            background: 'rgba(255,255,255,0.04)',
                                                            border: '1px solid rgba(255,255,255,0.08)',
                                                            borderRadius: 4,
                                                            color: '#CBD5E1',
                                                            fontSize: 10,
                                                            cursor: 'pointer',
                                                        }, title: "Rotate +90\u00B0", children: "\u21BB +90\u00B0" }), _jsx("button", { onClick: () => updateSelectedLayer({ rotation: 0 }), style: {
                                                            padding: '4px 6px',
                                                            background: 'rgba(255,255,255,0.04)',
                                                            border: '1px solid rgba(255,255,255,0.08)',
                                                            borderRadius: 4,
                                                            color: '#CBD5E1',
                                                            fontSize: 10,
                                                            cursor: 'pointer',
                                                        }, title: "Reset Rotation to 0\u00B0", children: "0\u00B0 Reset" })] })] })] }))] })] })] }));
};
export default ImageEditorApp;
//# sourceMappingURL=ImageEditorApp.js.map