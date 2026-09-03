import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const PORT = process.env.PORT || 4001;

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

const mockShapes = Array.from({ length: 10 }, (_, i) => ({
  id: uuidv4(), name: ['Circle','Rectangle','Triangle','Star','Arrow','Diamond','Heart','Pentagon','Hexagon','Oval'][i],
  src: `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100'><circle cx='50' cy='50' r='40' fill='%237C3AED'/></svg>`,
  type: 'svg',
}));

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
  let data = mockImages;
  if (search) data = data.filter(i => i.name.toLowerCase().includes(String(search).toLowerCase()));
  res.json({ success: true, data: data.slice(0, Number(limit)), total: data.length, page: Number(page) });
});

app.get('/api/assets/backgrounds', (_, res) =>
  res.json({ success: true, data: mockBackgrounds, total: mockBackgrounds.length }));

app.get('/api/assets/shapes', (_, res) =>
  res.json({ success: true, data: mockShapes, total: mockShapes.length }));

app.get('/api/assets/avatars', (_, res) =>
  res.json({ success: true, data: mockAvatars, total: mockAvatars.length }));

app.post('/api/assets/upload', (req, res) => {
  const asset = { id: uuidv4(), name: req.body?.name || 'uploaded-file', src: '/uploads/placeholder.jpg', createdAt: new Date().toISOString() };
  res.json({ success: true, data: asset });
});

app.delete('/api/assets/:id', (req, res) =>
  res.json({ success: true, message: `Asset ${req.params.id} deleted` }));

app.listen(PORT, () => console.log(`\x1b[32m[asset-service]\x1b[0m listening on :${PORT}`));
