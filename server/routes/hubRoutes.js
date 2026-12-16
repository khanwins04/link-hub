import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import mongoose from 'mongoose';
import { HubProfile } from '../models/HubProfile.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CONFIG_PATH = path.resolve(__dirname, '../../src/data/links.json');

async function readJsonFallback() {
  const raw = await fs.readFile(CONFIG_PATH, 'utf-8');
  return JSON.parse(raw);
}

export function createHubRouter() {
  const router = express.Router();

  router.get('/health', (_req, res) => {
    const isMongoConnected = mongoose.connection.readyState === 1;
    res.json({
      ok: true,
      database: isMongoConnected ? 'mongodb' : 'json-fallback',
    });
  });

  router.get('/hub', async (_req, res, next) => {
    try {
      if (mongoose.connection.readyState === 1) {
        const doc = await HubProfile.findOne({ slug: 'default' }).lean();
        if (doc) {
          return res.json(doc);
        }
      }
      const fallback = await readJsonFallback();
      return res.json(fallback);
    } catch (error) {
      return next(error);
    }
  });

  router.put('/hub', async (req, res, next) => {
    try {
      const adminToken = process.env.ADMIN_TOKEN;
      if (!adminToken) {
        return res.status(403).json({
          error: 'ADMIN_TOKEN sozlanmagan. Yozish amali o‘chirilgan.',
        });
      }

      const provided = req.headers.authorization?.replace(/^Bearer\s+/i, '');
      if (provided !== adminToken) {
        return res.status(401).json({ error: 'Ruxsat etilmagan so‘rov.' });
      }

      if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({
          error: 'MongoDB ulanmagan. Yangilash uchun MONGODB_URI ni sozlang.',
        });
      }

      const payload = req.body;
      const updated = await HubProfile.findOneAndUpdate(
        { slug: 'default' },
        { ...payload, slug: 'default' },
        { new: true, upsert: true, runValidators: true }
      ).lean();

      return res.json(updated);
    } catch (error) {
      return next(error);
    }
  });

  return router;
}
