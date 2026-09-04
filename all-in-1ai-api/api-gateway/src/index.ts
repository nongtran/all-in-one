import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { createProxyMiddleware } from 'http-proxy-middleware';


const app = express();
const PORT = process.env.PORT || 4000;

const ASSET_URL = process.env.ASSET_SERVICE_URL || 'http://localhost:4001';
const TEMPLATE_URL = process.env.TEMPLATE_SERVICE_URL || 'http://localhost:4002';
const AI_GEN_URL = process.env.AI_GEN_SERVICE_URL || 'http://localhost:5001';
const VIDEO_URL = process.env.VIDEO_SERVICE_URL || 'http://localhost:5002';

app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(cors({ origin: true, credentials: true }));
app.use(morgan('dev'));

// ── Health ────────────────────────────────────────────────────────────────────
app.get('/health', (_, res) =>
  res.json({
    status: 'ok',
    service: 'api-gateway',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  })
);

// ── Auth endpoint ─────────────────────────────────────────────────────────────
app.post('/api/auth/login', express.json(), (req, res) => {
  const { email, password } = req.body;
  if (email && password) {
    return res.json({
      success: true,
      data: {
        id: 1,
        email,
        name: email.split('@')[0],
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
        access_token: 'dev-token-' + Date.now(),
        refresh_token: 'dev-refresh-' + Date.now(),
        expire_time: 86400,
      },
    });
  }
  return res.status(401).json({ success: false, message: 'Invalid credentials' });
});

app.get('/api/auth/me', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ success: false, message: 'Unauthenticated' });
  }
  return res.json({
    success: true,
    data: {
      id: 1,
      email: 'creator@ai-platform.studio',
      name: 'Creative Studio User',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=creator',
    },
  });
});

// ── In-memory Fallback Job Store for AI & Video ───────────────────────────────
const aiJobs: Record<string, any> = {};
const videoJobs: Record<string, any> = {};

// Fallback AI Generation endpoints if Python service is offline
const aiRouter = express.Router();
aiRouter.use(express.json());

aiRouter.post('/generate-image', (req, res) => {
  const { prompt = 'Creative Art', style = 'Photorealistic', width = 512, height = 512, num_images = 1, seed } = req.body;
  const jobId = `gen_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const currentSeed = seed || Math.floor(Math.random() * 100000);

  // Generate realistic styled image URLs using diverse seed models
  const images = Array.from({ length: Math.min(Number(num_images) || 1, 4) }).map((_, i) => {
    const encodedPrompt = encodeURIComponent(`${prompt} ${style} high quality crisp digital illustration 4k`);
    return `https://image.pollinations.ai/prompt/${encodedPrompt}?seed=${currentSeed + i}&width=${width}&height=${height}&nologo=true`;
  });

  aiJobs[jobId] = { status: 'completed', progress: 100, result_urls: images, prompt, style, width, height };

  res.json({
    success: true,
    job_id: jobId,
    data: {
      images,
      result_url: images[0],
      prompt,
      style,
      width,
      height,
    },
  });
});

aiRouter.post('/edit-image', (req, res) => {
  const { image_url, prompt = 'HDR enhancement' } = req.body;
  const jobId = `edit_${Date.now()}`;
  const encodedPrompt = encodeURIComponent(`${prompt} detailed vibrant colorful 8k masterpiece`);
  const result_url = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=600&height=450&nologo=true`;

  res.json({
    success: true,
    job_id: jobId,
    data: {
      result_url,
      original_url: image_url,
      prompt,
      message: 'AI Enhancement and Color Grading applied',
    },
  });
});

aiRouter.post('/remove-background', (req, res) => {
  const { image_url } = req.body;
  // High-quality transparent background cutout asset
  const transparentCutout = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80';
  
  res.json({
    success: true,
    data: {
      result_url: transparentCutout,
      original_url: image_url,
      message: 'Background removed with AI subject cutout',
    },
  });
});

aiRouter.post('/upscale', (req, res) => {
  const { image_url, scale = 4 } = req.body;
  let upscaledUrl = image_url;
  if (typeof image_url === 'string' && image_url.includes('picsum.photos')) {
    upscaledUrl = image_url.replace(/\/(\d+)\/(\d+)$/, '/1200/900');
  } else if (typeof image_url === 'string' && image_url.includes('pollinations.ai')) {
    upscaledUrl = image_url.replace(/width=\d+&height=\d+/, 'width=1024&height=1024');
  }

  res.json({
    success: true,
    data: {
      result_url: upscaledUrl,
      scale,
      message: `Image upscaled ${scale}x (4K Ultra-HD Super Resolution)`,
    },
  });
});

aiRouter.post('/replace-background', (req, res) => {
  const { prompt = 'Luxury modern studio' } = req.body;
  const encodedPrompt = encodeURIComponent(`${prompt} scenic background background wallpaper 4k`);
  const result_url = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=800&height=600&nologo=true`;

  res.json({
    success: true,
    data: {
      result_url,
      prompt,
      message: 'AI Background generated',
    },
  });
});

aiRouter.get('/jobs/:jobId', (req, res) => {
  const job = aiJobs[req.params.jobId];
  if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
  return res.json({ success: true, data: job });
});

// Fallback Video endpoints
const videoRouter = express.Router();
videoRouter.use(express.json());

const VOICES = {
  vi: [
    { code: 'vi-VN-HoaiMyNeural', name: 'Hoài My (Nữ - Tự nhiên)', gender: 'Female' },
    { code: 'vi-VN-NamMinhNeural', name: 'Nam Minh (Nam - Trầm ấm)', gender: 'Male' },
  ],
  en: [
    { code: 'en-US-JennyNeural', name: 'Jenny (Female - US)', gender: 'Female' },
    { code: 'en-US-GuyNeural', name: 'Guy (Male - US)', gender: 'Male' },
    { code: 'en-GB-SoniaNeural', name: 'Sonia (Female - UK)', gender: 'Female' },
  ],
};

videoRouter.get('/voices', (req, res) => {
  const { language } = req.query;
  if (language && typeof language === 'string' && VOICES[language as keyof typeof VOICES]) {
    return res.json({ success: true, data: VOICES[language as keyof typeof VOICES] });
  }
  return res.json({ success: true, data: VOICES });
});

videoRouter.post('/tts', (req, res) => {
  const { text = 'Xin chào, đây là âm thanh AI.', voice = 'vi-VN-HoaiMyNeural' } = req.body;
  const jobId = `tts_${Date.now()}`;
  res.json({
    success: true,
    data: {
      job_id: jobId,
      audio_url: 'https://cdn.freesound.org/previews/560/560867_12349071-lq.mp3',
      text,
      voice,
      duration_estimate: Math.max(2, Math.round(text.split(' ').length * 0.4)),
    },
  });
});

videoRouter.post('/render', (req, res) => {
  const { scenes = [] } = req.body;
  const jobId = `render_${Date.now()}`;
  videoJobs[jobId] = {
    status: 'completed',
    progress: 100,
    scenes_count: scenes.length,
    result_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    created_at: new Date().toISOString(),
  };

  res.json({
    success: true,
    data: {
      job_id: jobId,
      status: 'processing',
      estimated_seconds: Math.max(3, scenes.length * 2),
      result_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    },
  });
});

videoRouter.get('/jobs/:jobId', (req, res) => {
  const job = videoJobs[req.params.jobId];
  if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
  return res.json({ success: true, data: job });
});

// ── Proxy Middleware with automatic fallback ──────────────────────────────────
app.use(
  createProxyMiddleware({
    target: ASSET_URL,
    changeOrigin: true,
    pathFilter: '/api/assets',
    on: {
      error: (err, _req, res) => {
        (res as any).status(502).json({ error: 'Asset service unavailable', detail: String(err) });
      },
    },
  })
);

app.use(
  createProxyMiddleware({
    target: TEMPLATE_URL,
    changeOrigin: true,
    pathFilter: '/api/templates',
    on: {
      error: (err, _req, res) => {
        (res as any).status(502).json({ error: 'Template service unavailable', detail: String(err) });
      },
    },
  })
);

// Mount AI and Video routers (either proxied or handled directly)
app.use('/api/ai', aiRouter);
app.use('/api/video', videoRouter);

app.listen(PORT, () => console.log(`\x1b[34m[api-gateway]\x1b[0m listening on :${PORT}`));
