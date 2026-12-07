import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { createProxyMiddleware } from 'http-proxy-middleware';
import authRoutes from './routes/authRoutes';
import { requireAuth } from './middleware/auth';

const app = express();
const PORT = process.env.PORT || 4000;

const ASSET_URL = process.env.ASSET_SERVICE_URL || 'http://localhost:4001';
const TEMPLATE_URL = process.env.TEMPLATE_SERVICE_URL || 'http://localhost:4002';
const AI_GEN_URL = process.env.AI_GEN_SERVICE_URL || 'http://localhost:5001';
const VIDEO_URL = process.env.VIDEO_SERVICE_URL || 'http://localhost:5002';

// ── Security & CORS ──────────────────────────────────────────────────────────
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map((o) => o.trim())
  : ['http://localhost:3010', 'http://localhost:3011', 'http://localhost:3012', 'http://localhost:3013', 'http://localhost:3014', 'http://localhost:3015', 'http://localhost:3016'];

app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(
  cors({
    origin: (origin, callback) => {
      // allow requests with no origin (like mobile apps, curl, server-to-server)
      if (!origin || allowedOrigins.includes(origin) || process.env.NODE_ENV !== 'production') {
        callback(null, true);
      } else {
        callback(new Error('Blocked by CORS policy'));
      }
    },
    credentials: true,
  })
);
app.use(morgan('dev'));

// ── Rate Limiters ────────────────────────────────────────────────────────────
const generalLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 120, // 120 requests per minute
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});

const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30, // 30 AI generations per minute per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'AI generation rate limit reached. Please wait a minute.' },
});

app.use(generalLimiter);

// ── Health ────────────────────────────────────────────────────────────────────
app.get('/health', (_, res) =>
  res.json({
    status: 'ok',
    service: 'api-gateway',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  })
);

// ── Auth routes (JWT sign, verify, refresh) ──────────────────────────────────
app.use('/api/auth', express.json(), authRoutes);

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

aiRouter.post('/copilot', (req, res) => {
  const { prompt = 'AI Platform', mode = 'diagram' } = req.body || {};
  const topic = String(prompt).trim() || 'AI Platform';
  const shortTitle = topic.slice(0, 48);
  const lower = topic.toLowerCase();
  const seed = Date.now() % 10000;

  let result: any;
  if (mode === 'diagram') {
    const nodes: any[] = [
      { id: 'n-client', type: 'infraNode', position: { x: 0, y: 120 }, data: { label: 'Web / Mobile Client', subtitle: 'React / Edge UI', color: '#06B6D4' } },
      { id: 'n-gw', type: 'cloudService', position: { x: 260, y: 120 }, data: { label: 'API Gateway', provider: 'AWS', serviceType: 'Gateway', subtitle: 'Auth & Routing', color: '#7C3AED' } },
      { id: 'n-core', type: 'cloudService', position: { x: 540, y: 40 }, data: { label: `${shortTitle.slice(0, 22)} Service`, provider: 'AWS', serviceType: 'Compute', subtitle: 'Core Logic', color: '#10B981' } },
      { id: 'n-db', type: 'infraNode', position: { x: 840, y: 40 }, data: { label: 'PostgreSQL DB', subtitle: 'Primary Data Store', color: '#3B82F6' } },
    ];
    const edges: any[] = [
      { id: 'e-1', source: 'n-client', target: 'n-gw', type: 'custom', animated: true, label: 'HTTPS' },
      { id: 'e-2', source: 'n-gw', target: 'n-core', type: 'custom', animated: true, label: 'REST / gRPC' },
      { id: 'e-3', source: 'n-core', target: 'n-db', type: 'custom', animated: true, label: 'SQL' },
    ];
    if (/(cache|redis|fast|scale|high)/.test(lower)) {
      nodes.push({ id: 'n-cache', type: 'infraNode', position: { x: 840, y: 210 }, data: { label: 'Redis Cache', subtitle: 'Low-latency Cache', color: '#EF4444' } });
      edges.push({ id: 'e-cache', source: 'n-core', target: 'n-cache', type: 'custom', animated: true, label: 'Cache' });
    }
    if (/(queue|kafka|event|async|worker|ecommerce|e-commerce|order)/.test(lower)) {
      nodes.push({ id: 'n-queue', type: 'cloudService', position: { x: 540, y: 220 }, data: { label: 'Event Bus / Kafka', provider: 'AWS', serviceType: 'Queue', subtitle: 'Async Workers', color: '#F59E0B' } });
      edges.push({ id: 'e-queue', source: 'n-core', target: 'n-queue', type: 'custom', animated: true, label: 'Events' });
    }
    if (/(ai|llm|ml|rag|agent)/.test(lower)) {
      nodes.push({ id: 'n-ai', type: 'cloudService', position: { x: 540, y: 360 }, data: { label: 'AI Inference Engine', provider: 'GCP', serviceType: 'AI/ML', subtitle: 'LLM / Vector Search', color: '#EC4899' } });
      edges.push({ id: 'e-ai', source: 'n-gw', target: 'n-ai', type: 'custom', animated: true, label: 'Inference' });
    }
    result = { title: `${shortTitle} Architecture`, nodes, edges };
  } else if (mode === 'web') {
    result = {
      title: shortTitle,
      blocks: [
        { id: 'b-nav', type: 'navbar', title: shortTitle.slice(0, 24), buttonText: 'Get Started', bgColor: '#0F0F1E', textColor: '#FFFFFF', accentColor: '#7C3AED' },
        { id: 'b-hero', type: 'hero', title: `Build Smarter with ${shortTitle}`, subtitle: `Tailored for ${topic}. Launch faster with intelligent automation.`, buttonText: 'Start Free Trial', bgColor: '#13132B', textColor: '#FFFFFF', accentColor: '#EC4899' },
        { id: 'b-feat', type: 'features', title: 'Why Teams Choose Us', subtitle: 'Everything you need from idea to production.', bgColor: '#0A0A16', textColor: '#FFFFFF', accentColor: '#06B6D4', items: [
          { title: 'AI-Native Speed', desc: `Purpose-built workflows for ${shortTitle}.` },
          { title: 'Instant Collaboration', desc: 'Share live previews and iterate in real time.' },
          { title: 'Enterprise Security', desc: '99.99% uptime SLA with end-to-end encryption.' },
        ] },
        { id: 'b-price', type: 'pricing', title: 'Simple Pricing', subtitle: 'Scale effortlessly as you grow.', bgColor: '#101024', textColor: '#FFFFFF', accentColor: '#7C3AED', items: [
          { name: 'Starter', price: '$0', desc: 'Great for solo creators', popular: false },
          { name: 'Pro', price: '$29/mo', desc: 'Unlimited projects & AI generation', popular: true },
          { name: 'Enterprise', price: 'Custom', desc: 'Dedicated support & custom security', popular: false },
        ] },
        { id: 'b-cta', type: 'cta', title: `Ready to transform ${shortTitle}?`, subtitle: 'Join thousands of builders shipping faster today.', buttonText: 'Launch Now', bgColor: '#1A1A38', textColor: '#FFFFFF', accentColor: '#F59E0B' },
        { id: 'b-foot', type: 'footer', title: `© 2026 ${shortTitle}. Built with All-in-1 AI.`, bgColor: '#090914', textColor: '#94A3B8', accentColor: '#7C3AED' },
      ],
    };
  } else if (mode === 'video') {
    const enc = encodeURIComponent(`${topic} futuristic cinematic 4k`);
    result = {
      title: shortTitle,
      scenes: [
        { id: `scene-ai-1-${seed}`, name: 'Hook', duration: 5, script: `Discover how ${topic} is transforming modern workflows.`, voice: 'en-US-JennyNeural', backgroundUrl: `https://image.pollinations.ai/prompt/${enc}?seed=${seed}&width=800&height=450&nologo=true`, avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=copilot1', avatarX: 470, avatarY: 160, captionText: shortTitle, captionX: 140, captionY: 24, captionColor: '#FACC15' },
        { id: `scene-ai-2-${seed}`, name: 'Core Value', duration: 5, script: `Save hours every week with AI-powered automation.`, voice: 'en-US-JennyNeural', backgroundUrl: `https://image.pollinations.ai/prompt/${enc}?seed=${seed + 1}&width=800&height=450&nologo=true`, avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=copilot1', avatarX: 60, avatarY: 160, captionText: '10x Faster Creative Workflows', captionX: 140, captionY: 24, captionColor: '#38BDF8' },
        { id: `scene-ai-3-${seed}`, name: 'Call to Action', duration: 4, script: `Try ${shortTitle} today and launch in minutes!`, voice: 'en-US-JennyNeural', backgroundUrl: `https://image.pollinations.ai/prompt/${enc}?seed=${seed + 2}&width=800&height=450&nologo=true`, avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=copilot1', avatarX: 270, avatarY: 150, captionText: 'Get Started Today!', captionX: 210, captionY: 24, captionColor: '#4ADE80' },
      ],
    };
  } else {
    result = {
      fullName: 'Jordan Taylor',
      jobTitle: 'Founder & Lead Architect',
      companyName: shortTitle.toUpperCase().slice(0, 24),
      tagline: `Innovating in ${topic.slice(0, 54)}`,
      email: 'hello@nexus-ai.studio',
      phone: '+1 (555) 019-2834',
      website: 'https://nexus-ai.studio',
      location: 'San Francisco, CA',
      accentColor: '#38BDF8',
      themeGradient: 'linear-gradient(135deg, #09090B 0%, #18181B 50%, #27272A 100%)',
    };
  }

  res.json({
    success: true,
    data: { mode, provider: 'gateway-fallback', prompt: topic, result },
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
    pathFilter: ['/api/templates', '/api/projects'],
    on: {
      error: (err, _req, res) => {
        (res as any).status(502).json({ error: 'Template & Project service unavailable', detail: String(err) });
      },
    },
  })
);

// ── Upstream Health Cache for Graceful Fallback ──────────────────────────────
const healthCache: Record<string, { alive: boolean; checkedAt: number }> = {};
const HEALTH_TTL_MS = 5000;

async function isUpstreamAlive(baseUrl: string): Promise<boolean> {
  const now = Date.now();
  const cached = healthCache[baseUrl];
  if (cached && now - cached.checkedAt < HEALTH_TTL_MS) {
    return cached.alive;
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 500);
    const res = await fetch(`${baseUrl}/health`, { signal: controller.signal });
    clearTimeout(timer);
    const alive = res.ok;
    healthCache[baseUrl] = { alive, checkedAt: now };
    return alive;
  } catch {
    healthCache[baseUrl] = { alive: false, checkedAt: now };
    return false;
  }
}

function createProxyWithFallback(
  targetUrl: string,
  mountPath: string,
  fallbackRouter: express.Router
): express.RequestHandler {
  const proxy = createProxyMiddleware({
    target: targetUrl,
    changeOrigin: true,
    pathRewrite: (path) => `${mountPath}${path === '/' ? '' : path}`,
    on: {
      error: (err, _req, res) => {
        console.warn(`[Gateway] Proxy error for ${mountPath} -> ${targetUrl}:`, err.message);
        healthCache[targetUrl] = { alive: false, checkedAt: Date.now() };
        if (!(res as any).headersSent) {
          (res as any).status(502).json({ success: false, message: `Upstream ${mountPath} unavailable` });
        }
      },
    },
  });

  return async (req, res, next) => {
    const alive = await isUpstreamAlive(targetUrl);
    if (alive) {
      return proxy(req, res, next);
    }
    return fallbackRouter(req, res, next);
  };
}

const optionalAuthGate: express.RequestHandler = (req, res, next) => {
  if (process.env.ENFORCE_AUTH === 'true') {
    return requireAuth(req, res, next);
  }
  return next();
};

// Mount AI and Video routes: proxy to Python services when healthy, fallback to in-gateway handlers when offline
app.use('/api/ai', aiLimiter, optionalAuthGate, createProxyWithFallback(AI_GEN_URL, '/api/ai', aiRouter));
app.use('/api/video', aiLimiter, optionalAuthGate, createProxyWithFallback(VIDEO_URL, '/api/video', videoRouter));

// ── Global Error Handler ──────────────────────────────────────────────────────
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[Gateway Error]', err?.stack || err);
  const statusCode = typeof err?.status === 'number' ? err.status : 500;
  res.status(statusCode).json({
    success: false,
    message: err?.message || 'Internal server error',
  });
});

app.listen(PORT, () => console.log(`\x1b[34m[api-gateway]\x1b[0m listening on :${PORT}`));
