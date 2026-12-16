import path from 'node:path';
import { fileURLToPath } from 'node:url';
import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import { createHubRouter } from './routes/hubRoutes.js';
import { HubProfile } from './models/HubProfile.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.disable('x-powered-by');
app.use(express.json({ limit: '256kb' }));

// API yo‘nalishlari
app.use('/api', createHubRouter());

// MongoDB ulanganida `/src/data/links.json` so‘rovini ham bazadan uzatish
app.get('/src/data/links.json', async (_req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const doc = await HubProfile.findOne({ slug: 'default' }).lean();
      if (doc) {
        return res.json(doc);
      }
    }
    return next();
  } catch (error) {
    return next(error);
  }
});

// Faqat ommaviy frontend fayllarini uzatish
app.use('/src', express.static(path.join(ROOT_DIR, 'src')));
app.use('/public', express.static(path.join(ROOT_DIR, 'public')));

app.get('/', (_req, res) => {
  res.sendFile(path.join(ROOT_DIR, 'index.html'));
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Serverda ichki xatolik yuz berdi.' });
});

async function startServer() {
  const mongoUri = process.env.MONGODB_URI;
  if (mongoUri) {
    try {
      await mongoose.connect(mongoUri);
      console.log('MongoDB bilan aloqa o‘rnatildi.');
    } catch (err) {
      console.warn('MongoDB ga ulanib bo‘lmadi, JSON rejimida davom etiladi:', err.message);
    }
  } else {
    console.log('MONGODB_URI berilmagan — src/data/links.json rejimida ishlamoqda.');
  }

  app.listen(PORT, () => {
    console.log(`Shaxsiy havolalar markazi ishga tushdi: http://localhost:${PORT}`);
  });
}

startServer();
