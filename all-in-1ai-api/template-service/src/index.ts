import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const PORT = process.env.PORT || 4002;
app.use(cors()); app.use(morgan('dev')); app.use(express.json());

type TemplateType = 'video' | 'image' | 'card' | 'web';

const MOCK_TEMPLATES = [
  ...['Marketing Video','Product Demo','Social Story','Corporate Presentation','Tutorial'].map((n,i) => ({ id: uuidv4(), name:n, type:'video' as TemplateType, thumbnail:`https://picsum.photos/seed/${i+200}/320/180`, category:'business', data:{} })),
  ...['Portrait Photo','Landscape Scene','Abstract Art','Product Shot','Social Post'].map((n,i) => ({ id: uuidv4(), name:n, type:'image' as TemplateType, thumbnail:`https://picsum.photos/seed/${i+210}/320/240`, category:'photography', data:{} })),
  ...['Professional Card','Creative Card','Minimal Card','Bold Card'].map((n,i) => ({ id: uuidv4(), name:n, type:'card' as TemplateType, thumbnail:`https://picsum.photos/seed/${i+220}/320/180`, category:'business', data:{} })),
  ...['Landing Page','Portfolio','Blog','E-Commerce','Agency'].map((n,i) => ({ id: uuidv4(), name:n, type:'web' as TemplateType, thumbnail:`https://picsum.photos/seed/${i+230}/320/240`, category:'website', data:{} })),
];

const userTemplates: typeof MOCK_TEMPLATES = [];

app.get('/health', (_, res) => res.json({ status:'ok', service:'template-service' }));

app.get('/api/templates', (req, res) => {
  const { type, category, page=1, limit=20 } = req.query;
  let data = [...MOCK_TEMPLATES, ...userTemplates];
  if (type) data = data.filter(t => t.type === type);
  if (category) data = data.filter(t => t.category === category);
  res.json({ success:true, data: data.slice(0,Number(limit)), total:data.length, page:Number(page) });
});

app.get('/api/templates/recent', (_, res) =>
  res.json({ success:true, data: MOCK_TEMPLATES.slice(0,6) }));

app.get('/api/templates/:id', (req, res) => {
  const t = MOCK_TEMPLATES.find(t => t.id === req.params.id);
  if (!t) return res.status(404).json({ success:false, message:'Template not found' });
  return res.json({ success:true, data:t });
});

app.post('/api/templates', (req, res) => {
  const t = { id:uuidv4(), ...req.body, createdAt:new Date().toISOString() };
  userTemplates.push(t);
  res.status(201).json({ success:true, data:t });
});

app.put('/api/templates/:id', (req, res) => {
  const idx = userTemplates.findIndex(t => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success:false, message:'Not found' });
  userTemplates[idx] = { ...userTemplates[idx], ...req.body, updatedAt: new Date().toISOString() } as any;
  return res.json({ success:true, data:userTemplates[idx] });
});

app.delete('/api/templates/:id', (req, res) => {
  const idx = userTemplates.findIndex(t => t.id === req.params.id);
  if (idx > -1) userTemplates.splice(idx, 1);
  res.json({ success:true, message:`Template ${req.params.id} deleted` });
});

app.listen(PORT, () => console.log(`\x1b[33m[template-service]\x1b[0m listening on :${PORT}`));
