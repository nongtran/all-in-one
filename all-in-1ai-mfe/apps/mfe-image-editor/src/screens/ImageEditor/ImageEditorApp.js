import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState, useEffect, useRef } from 'react';
import { Paintbrush2, Move, Download, Layers, Type, Image as ImageIcon, Shapes, Sparkles, Sliders, ZoomIn, ZoomOut, Trash2, Plus, Wand2, Maximize2, Scissors, Check, Upload, ArrowUp, ArrowDown, ArrowUpToLine, ArrowDownToLine, Edit3, } from 'lucide-react';
import { apiClient } from '@ai/shared-api';
import { TransformableElement } from '@ai/shared-editor-core';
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
    const [assetsShapes, setAssetsShapes] = useState([]);
    // Canvas Viewport Controls
    const [zoomLevel, setZoomLevel] = useState(100);
    const [canvasBgColor, setCanvasBgColor] = useState('#121226');
    const [isDragOverCanvas, setIsDragOverCanvas] = useState(false);
    // Image Filters
    const [brightness, setBrightness] = useState(100);
    const [contrast, setContrast] = useState(100);
    const [saturation, setSaturation] = useState(100);
    const [blur, setBlur] = useState(0);
    // AI Actions State
    const [aiProcessing, setAiProcessing] = useState(false);
    const [aiSuccessMessage, setAiSuccessMessage] = useState(null);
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
            if (shapeRes.data?.data)
                setAssetsShapes(shapeRes.data.data);
        }
        catch (err) {
            console.error('Failed to load editor assets', err);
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
    const handleAddImage = (src, name = 'Image Layer', dropX = 80, dropY = 80) => {
        const newLayer = {
            id: `img-${Date.now()}`,
            type: 'image',
            name,
            x: dropX,
            y: dropY,
            width: 320,
            height: 240,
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
            name: 'Heading Text',
            x: dropX,
            y: dropY,
            content: 'Double-click to edit text',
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
        const newLayer = {
            id: `shp-${Date.now()}`,
            type: 'shape',
            name: shape.name || 'Shape Layer',
            x: dropX,
            y: dropY,
            width: 120,
            height: 120,
            content: shape.src,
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
    const handleRemoveBackground = async () => {
        if (!selectedLayer || selectedLayer.type !== 'image')
            return;
        setAiProcessing(true);
        setAiSuccessMessage(null);
        try {
            const res = await apiClient.post('/ai/remove-background', { image_url: selectedLayer.content });
            if (res.data?.data?.result_url) {
                updateSelectedLayer({ content: res.data.data.result_url });
                setAiSuccessMessage('Background removed cleanly!');
            }
        }
        catch (err) {
            console.error(err);
        }
        finally {
            setAiProcessing(false);
            setTimeout(() => setAiSuccessMessage(null), 3000);
        }
    };
    const handleAiUpscale = async () => {
        if (!selectedLayer || selectedLayer.type !== 'image')
            return;
        setAiProcessing(true);
        try {
            const res = await apiClient.post('/ai/upscale', { image_url: selectedLayer.content, scale: 4 });
            if (res.data?.data?.message) {
                setAiSuccessMessage('Image upscaled to 4K Ultra-HD!');
            }
        }
        catch (err) {
            console.error(err);
        }
        finally {
            setAiProcessing(false);
            setTimeout(() => setAiSuccessMessage(null), 3000);
        }
    };
    const handleAiEnhance = async () => {
        if (!selectedLayer)
            return;
        setAiProcessing(true);
        try {
            const res = await apiClient.post('/ai/edit-image', { image_url: selectedLayer.content, prompt: 'vibrant HDR colorful sharp detail' });
            if (res.data?.data?.result_url) {
                updateSelectedLayer({ content: res.data.data.result_url });
                setAiSuccessMessage('AI Enhancement applied!');
            }
        }
        catch (err) {
            console.error(err);
        }
        finally {
            setAiProcessing(false);
            setTimeout(() => setAiSuccessMessage(null), 3000);
        }
    };
    // Export Canvas to PNG
    const handleExport = () => {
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
        layers.forEach((layer) => {
            if (layer.type === 'text' && layer.content) {
                ctx.fillStyle = layer.color || '#ffffff';
                ctx.font = `bold ${layer.fontSize || 32}px ${layer.fontFamily || 'Inter'}`;
                ctx.fillText(layer.content, layer.x, layer.y + (layer.fontSize || 32));
            }
        });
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
                                        }, children: [_jsx(Plus, { size: 16 }), " Add / Drag Text Box"] })] })), activeTab === 'shapes' && (_jsxs("div", { children: [_jsx("div", { style: { fontSize: 12, fontWeight: 700, color: '#94A3B8', marginBottom: 10 }, children: "Vector Shapes" }), _jsx("div", { style: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }, children: assetsShapes.map((shape, i) => (_jsx("div", { draggable: true, onDragStart: (e) => handleDragStartFromSidebar(e, 'shape', shape), onClick: () => handleAddShape(shape), style: {
                                                padding: 12,
                                                background: 'rgba(255,255,255,0.03)',
                                                border: '1px solid rgba(255,255,255,0.08)',
                                                borderRadius: 8,
                                                cursor: 'grab',
                                                textAlign: 'center',
                                                fontSize: 12,
                                                color: '#CBD5E1',
                                            }, children: shape.name }, shape.id || i))) })] })), activeTab === 'ai' && (_jsxs("div", { children: [_jsx("div", { style: { fontSize: 12, fontWeight: 700, color: '#94A3B8', marginBottom: 10 }, children: "AI Magic Suite" }), _jsx("p", { style: { fontSize: 11, color: '#64748B', marginBottom: 14 }, children: "Select an image layer on the canvas to apply one-click AI enhancements." }), _jsxs("button", { onClick: handleRemoveBackground, disabled: aiProcessing || !selectedLayer, style: {
                                            width: '100%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 8,
                                            padding: '10px 12px',
                                            background: 'rgba(124,58,237,0.15)',
                                            border: '1px solid rgba(124,58,237,0.3)',
                                            borderRadius: 8,
                                            color: '#C084FC',
                                            fontSize: 12,
                                            fontWeight: 600,
                                            marginBottom: 10,
                                            cursor: selectedLayer ? 'pointer' : 'not-allowed',
                                        }, children: [_jsx(Scissors, { size: 14 }), " Remove Background"] }), _jsxs("button", { onClick: handleAiUpscale, disabled: aiProcessing || !selectedLayer, style: {
                                            width: '100%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 8,
                                            padding: '10px 12px',
                                            background: 'rgba(6,182,212,0.15)',
                                            border: '1px solid rgba(6,182,212,0.3)',
                                            borderRadius: 8,
                                            color: '#67E8F9',
                                            fontSize: 12,
                                            fontWeight: 600,
                                            marginBottom: 10,
                                            cursor: selectedLayer ? 'pointer' : 'not-allowed',
                                        }, children: [_jsx(Maximize2, { size: 14 }), " AI Upscale (4K HD)"] }), _jsxs("button", { onClick: handleAiEnhance, disabled: aiProcessing || !selectedLayer, style: {
                                            width: '100%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 8,
                                            padding: '10px 12px',
                                            background: 'linear-gradient(135deg, rgba(16,185,129,0.2), rgba(6,182,212,0.2))',
                                            border: '1px solid rgba(16,185,129,0.3)',
                                            borderRadius: 8,
                                            color: '#34D399',
                                            fontSize: 12,
                                            fontWeight: 600,
                                            cursor: selectedLayer ? 'pointer' : 'not-allowed',
                                        }, children: [_jsx(Wand2, { size: 14 }), " One-Click AI Enhance"] }), aiSuccessMessage && (_jsxs("div", { style: {
                                            marginTop: 14,
                                            padding: 8,
                                            background: 'rgba(16,185,129,0.1)',
                                            border: '1px solid rgba(16,185,129,0.2)',
                                            borderRadius: 6,
                                            fontSize: 11,
                                            color: '#34D399',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 6,
                                        }, children: [_jsx(Check, { size: 12 }), " ", aiSuccessMessage] }))] })), activeTab === 'filters' && (_jsxs("div", { children: [_jsx("div", { style: { fontSize: 12, fontWeight: 700, color: '#94A3B8', marginBottom: 14 }, children: "Adjustments" }), _jsxs("div", { style: { marginBottom: 12 }, children: [_jsxs("div", { style: { display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#CBD5E1', marginBottom: 4 }, children: [_jsx("span", { children: "Brightness" }), _jsxs("span", { children: [brightness, "%"] })] }), _jsx("input", { type: "range", min: 0, max: 200, value: brightness, onChange: (e) => setBrightness(Number(e.target.value)), style: { width: '100%' } })] }), _jsxs("div", { style: { marginBottom: 12 }, children: [_jsxs("div", { style: { display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#CBD5E1', marginBottom: 4 }, children: [_jsx("span", { children: "Contrast" }), _jsxs("span", { children: [contrast, "%"] })] }), _jsx("input", { type: "range", min: 0, max: 200, value: contrast, onChange: (e) => setContrast(Number(e.target.value)), style: { width: '100%' } })] }), _jsxs("div", { style: { marginBottom: 12 }, children: [_jsxs("div", { style: { display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#CBD5E1', marginBottom: 4 }, children: [_jsx("span", { children: "Saturation" }), _jsxs("span", { children: [saturation, "%"] })] }), _jsx("input", { type: "range", min: 0, max: 200, value: saturation, onChange: (e) => setSaturation(Number(e.target.value)), style: { width: '100%' } })] })] }))] }), _jsx("main", { onClick: (e) => {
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
                                                background: layer.color || '#7C3AED',
                                                borderRadius: layer.name.toLowerCase().includes('circle') ? '50%' : 8,
                                                opacity: layer.opacity ?? 1,
                                            } }))] }, layer.id));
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
                                                            } }, col))) })] })] })), selectedLayer.type === 'image' && (_jsx("div", { children: _jsxs("div", { style: { marginBottom: 10 }, children: [_jsxs("div", { style: { display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#CBD5E1', marginBottom: 4 }, children: [_jsx("span", { children: "Opacity" }), _jsxs("span", { children: [Math.round((selectedLayer.opacity ?? 1) * 100), "%"] })] }), _jsx("input", { type: "range", min: 10, max: 100, value: Math.round((selectedLayer.opacity ?? 1) * 100), onChange: (e) => updateSelectedLayer({ opacity: Number(e.target.value) / 100 }), style: { width: '100%' } })] }) }))] }))] })] })] }));
};
export default ImageEditorApp;
//# sourceMappingURL=ImageEditorApp.js.map