import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import { createServer as createViteServer } from 'vite';
import { inspectSfntBuffer } from './src/engine/sfntParser.ts';

const PORT = 3000;
const ROOT_DIR = process.cwd();
const ANDROID_DIR = path.join(ROOT_DIR, 'android-app');
const REPO_FONT_PATH = path.join(
  ANDROID_DIR,
  'app/src/main/assets/fonts/DroidSansChinese.ttf'
);

function walkAndroidFiles(dir: string, base: string): Array<{ path: string; size: number; isBinary: boolean }> {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results: Array<{ path: string; size: number; isBinary: boolean }> = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    const rel = path.relative(base, full).replace(/\\/g, '/');
    if (entry.isDirectory()) {
      results.push(...walkAndroidFiles(full, base));
    } else {
      const stat = fs.statSync(full);
      const isBinary = /\.(ttf|otf|png|jpg|webp|jar)$/i.test(entry.name);
      results.push({ path: rel, size: stat.size, isBinary });
    }
  }
  return results.sort((a, b) => a.path.localeCompare(b.path));
}

async function startServer() {
  const app = express();

  app.get('/api/fonts/DroidSansChinese.ttf', (_req, res) => {
    if (!fs.existsSync(REPO_FONT_PATH)) {
      res.status(404).json({ error: 'DroidSansChinese.ttf not found on disk' });
      return;
    }
    res.setHeader('Content-Type', 'font/ttf');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    fs.createReadStream(REPO_FONT_PATH).pipe(res);
  });

  app.get('/api/fonts/inspect', (_req, res) => {
    if (!fs.existsSync(REPO_FONT_PATH)) {
      res.status(404).json({ error: 'Repository font asset missing' });
      return;
    }
    const buf = fs.readFileSync(REPO_FONT_PATH);
    const result = inspectSfntBuffer(buf, 'DroidSansChinese.ttf');
    res.json({
      sourceRepo: 'https://github.com/secretoplatatito-wq/Hehdhj',
      ...result,
    });
  });

  app.get('/api/android-project', (_req, res) => {
    const files = walkAndroidFiles(ANDROID_DIR, ANDROID_DIR);
    const payload = files.map((f) => {
      const full = path.join(ANDROID_DIR, f.path);
      return {
        ...f,
        content: f.isBinary ? null : fs.readFileSync(full, 'utf8'),
      };
    });
    res.json({ files: payload });
  });

  app.get('/api/android-project.zip', async (req, res) => {
    try {
      const includeFont = req.query.includeFont !== '0';
      const zip = new JSZip();
      const files = walkAndroidFiles(ANDROID_DIR, ANDROID_DIR);
      for (const f of files) {
        if (!includeFont && f.path.endsWith('DroidSansChinese.ttf')) continue;
        const full = path.join(ANDROID_DIR, f.path);
        zip.file(`LiquidGlassKeyboard/${f.path}`, fs.readFileSync(full));
      }
      const archive = await zip.generateAsync({
        type: 'nodebuffer',
        compression: includeFont ? 'STORE' : 'DEFLATE',
      });
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="LiquidGlassKeyboard-Android.zip"'
      );
      res.send(archive);
    } catch (err) {
      res.status(500).json({ error: 'Failed to bundle Android project archive' });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.join(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Liquid Glass Keyboard Studio listening on http://localhost:${PORT}`);
  });
}

startServer();
