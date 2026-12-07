import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const PORT = process.env.PORT || 4001;
const UPLOAD_DIR = process.env.UPLOAD_DIR || '/tmp/ai_platform_uploads';
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.bin';
    cb(null, `${uuidv4()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB limit
});

interface UploadedAsset {
  id: string;
  name: string;
  src: string;
  filename: string;
  mimeType: string;
  size: number;
  createdAt: string;
}

const uploadedAssets: UploadedAsset[] = [];

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// ── Mock Data ─────────────────────────────────────────────────────────────────
const mockImages = Array.from({ length: 20 }, (_, i) => ({
  id: uuidv4(), name: `Image ${i+1}`, src: `https://picsum.photos/seed/${i+10}/400/300`,
  width: 400, height: 300, tags: ['nature','abstract','texture'][i%3] ? [['nature','abstract','texture'][i%3]] : [],
}));

const mockBackgrounds = Array.from({ length: 12 }, (_, i) => ({
  id: uuidv4(), name: `Background ${i+1}`,
  src: `https://picsum.photos/seed/${i+100}/800/600`,
  thumbnail: `https://picsum.photos/seed/${i+100}/200/150`,
  type: ['image','gradient','color'][i%3] as 'image'|'gradient'|'color',
}));

const mockShapes = [
  { id: 'rectangle', name: 'Rectangle', shapeType: 'rectangle', src: `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect x='4' y='4' width='92' height='92' rx='4' fill='%237C3AED'/></svg>`, type: 'svg' },
  { id: 'rounded-rectangle', name: 'Rounded Rectangle', shapeType: 'rounded-rectangle', src: `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect x='4' y='4' width='92' height='92' rx='20' ry='20' fill='%237C3AED'/></svg>`, type: 'svg' },
  { id: 'circle', name: 'Circle', shapeType: 'circle', src: `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='46' fill='%237C3AED'/></svg>`, type: 'svg' },
  { id: 'oval', name: 'Oval', shapeType: 'oval', src: `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><ellipse cx='50' cy='50' rx='46' ry='30' fill='%237C3AED'/></svg>`, type: 'svg' },
  { id: 'triangle', name: 'Triangle', shapeType: 'triangle', src: `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><polygon points='50,6 94,94 6,94' fill='%237C3AED'/></svg>`, type: 'svg' },
  { id: 'star', name: 'Star', shapeType: 'star', src: `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><polygon points='50,4 64,36 98,36 71,57 81,94 50,71 19,94 29,57 2,36 36,36' fill='%237C3AED'/></svg>`, type: 'svg' },
  { id: 'diamond', name: 'Diamond', shapeType: 'diamond', src: `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><polygon points='50,4 96,50 50,96 4,50' fill='%237C3AED'/></svg>`, type: 'svg' },
  { id: 'heart', name: 'Heart', shapeType: 'heart', src: `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='M50 88.9L16.7 55.6C7.2 46.1 7.2 30.9 16.7 21.4C26.2 11.9 41.4 11.9 50.9 21.4L50 22.3L49.1 21.4C58.6 11.9 73.8 11.9 83.3 21.4C92.8 30.9 92.8 46.1 83.3 55.6L50 88.9Z' fill='%237C3AED'/></svg>`, type: 'svg' },
  { id: 'arrow', name: 'Arrow Right', shapeType: 'arrow', src: `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='M6 36 H52 V16 L94 50 L52 84 V64 H6 Z' fill='%237C3AED'/></svg>`, type: 'svg' },
  { id: 'arrow-up', name: 'Arrow Up', shapeType: 'arrow-up', src: `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='M36 94 V48 H16 L50 6 L84 48 H64 V94 Z' fill='%237C3AED'/></svg>`, type: 'svg' },
  { id: 'pentagon', name: 'Pentagon', shapeType: 'pentagon', src: `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><polygon points='50,4 96,38 78,96 22,96 4,38' fill='%237C3AED'/></svg>`, type: 'svg' },
  { id: 'hexagon', name: 'Hexagon', shapeType: 'hexagon', src: `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><polygon points='50,4 96,28 96,72 50,96 4,72 4,28' fill='%237C3AED'/></svg>`, type: 'svg' },
  { id: 'speech-bubble', name: 'Speech Bubble', shapeType: 'speech-bubble', src: `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='M8 18 C8 10 16 4 26 4 H74 C84 4 92 10 92 18 V60 C92 68 84 74 74 74 H36 L18 90 V74 H26 C16 74 8 68 8 60 Z' fill='%237C3AED'/></svg>`, type: 'svg' },
  { id: 'cloud', name: 'Cloud', shapeType: 'cloud', src: `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='M25 75 A18 18 0 0 1 20 42 A24 24 0 0 1 65 32 A20 20 0 0 1 85 55 A16 16 0 0 1 78 75 Z' fill='%237C3AED'/></svg>`, type: 'svg' },
  { id: 'shield', name: 'Shield', shapeType: 'shield', src: `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='M50 6 L88 20 V50 C88 74 50 94 50 94 C50 94 12 74 12 50 V20 Z' fill='%237C3AED'/></svg>`, type: 'svg' },
  { id: 'plus', name: 'Plus', shapeType: 'plus', src: `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><polygon points='36,4 64,4 64,36 96,36 96,64 64,64 64,96 36,96 36,64 4,64 4,36 36,36' fill='%237C3AED'/></svg>`, type: 'svg' },
];

const mockAvatars = Array.from({ length: 8 }, (_, i) => ({
  id: uuidv4(), name: `Avatar ${i+1}`,
  src: `https://api.dicebear.com/7.x/avataaars/svg?seed=${i+1}`,
  thumbnail: `https://api.dicebear.com/7.x/avataaars/svg?seed=${i+1}`,
  language: i % 2 === 0 ? 'vi' : 'en',
}));

// ── Routes ────────────────────────────────────────────────────────────────────
app.get('/health', (_, res) => res.json({ status: 'ok', service: 'asset-service' }));

app.get('/api/assets/images', (req, res) => {
  const { page = 1, limit = 20, search } = req.query;
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.max(1, Math.min(100, Number(limit) || 20));
  let data = mockImages;
  if (search) data = data.filter(i => i.name.toLowerCase().includes(String(search).toLowerCase()));
  const start = (pageNum - 1) * limitNum;
  res.json({ success: true, data: data.slice(start, start + limitNum), total: data.length, page: pageNum });
});

app.get('/api/assets/backgrounds', (_, res) =>
  res.json({ success: true, data: mockBackgrounds, total: mockBackgrounds.length }));

app.get('/api/assets/shapes', (_, res) =>
  res.json({ success: true, data: mockShapes, total: mockShapes.length }));

app.get('/api/assets/avatars', (_, res) =>
  res.json({ success: true, data: mockAvatars, total: mockAvatars.length }));

app.get('/api/assets/uploads/:filename', (req, res) => {
  const safeName = path.basename(req.params.filename);
  const fullPath = path.join(UPLOAD_DIR, safeName);
  if (!fs.existsSync(fullPath)) {
    return res.status(404).json({ success: false, message: 'Uploaded file not found' });
  }
  return res.sendFile(fullPath);
});

app.get('/api/assets/uploads', (_req, res) => {
  res.json({ success: true, data: uploadedAssets, total: uploadedAssets.length });
});

app.post('/api/assets/upload', upload.single('file'), (req, res) => {
  if (req.file) {
    const asset: UploadedAsset = {
      id: uuidv4(),
      name: req.body?.name || req.file.originalname,
      src: `/api/assets/uploads/${req.file.filename}`,
      filename: req.file.filename,
      mimeType: req.file.mimetype,
      size: req.file.size,
      createdAt: new Date().toISOString(),
    };
    uploadedAssets.unshift(asset);
    return res.status(201).json({ success: true, data: asset });
  }

  // Fallback for JSON-only metadata uploads
  const asset: UploadedAsset = {
    id: uuidv4(),
    name: req.body?.name || 'uploaded-asset',
    src: req.body?.src || '/uploads/placeholder.jpg',
    filename: '',
    mimeType: req.body?.mimeType || 'application/octet-stream',
    size: Number(req.body?.size) || 0,
    createdAt: new Date().toISOString(),
  };
  uploadedAssets.unshift(asset);
  return res.status(201).json({ success: true, data: asset });
});

app.delete('/api/assets/:id', (req, res) => {
  const idx = uploadedAssets.findIndex((a) => a.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: `Asset ${req.params.id} not found` });
  }
  const [removed] = uploadedAssets.splice(idx, 1);
  if (removed.filename) {
    const fullPath = path.join(UPLOAD_DIR, path.basename(removed.filename));
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  }
  return res.json({ success: true, message: `Asset ${req.params.id} deleted` });
});

app.listen(PORT, () => console.log(`\x1b[32m[asset-service]\x1b[0m listening on :${PORT}`));
