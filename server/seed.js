import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import 'dotenv/config';
import mongoose from 'mongoose';
import { HubProfile } from './models/HubProfile.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CONFIG_PATH = path.resolve(__dirname, '../src/data/links.json');

async function seed() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('Xato: .env faylida MONGODB_URI ko‘rsatilmagan.');
    process.exit(1);
  }

  const raw = await fs.readFile(CONFIG_PATH, 'utf-8');
  const data = JSON.parse(raw);

  await mongoose.connect(mongoUri);
  await HubProfile.findOneAndUpdate(
    { slug: 'default' },
    { ...data, slug: 'default' },
    { upsert: true, new: true, runValidators: true }
  );

  console.log('MongoDB bazasi src/data/links.json ma’lumotlari bilan muvaffaqiyatli to‘ldirildi.');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed jarayonida xatolik:', err);
  process.exit(1);
});
