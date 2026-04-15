'use strict';

const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { spawn, exec } = require('child_process');
const crypto = require('crypto');

const { validateCrf, deriveCompressedName, CRF_MIN, CRF_MAX, CRF_DEFAULT } = require('./lib/util');

const ROOT = __dirname;
const TMP_DIR = path.join(ROOT, '.tmp');
const UPLOAD_DIR = path.join(TMP_DIR, 'uploads');
const OUTPUT_DIR = path.join(TMP_DIR, 'outputs');
const COMPRESS_SH = path.join(ROOT, 'compress.sh');
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024 * 1024;
const HOST = '127.0.0.1';
const PORT = Number(process.env.PORT) || 3100;

for (const dir of [TMP_DIR, UPLOAD_DIR, OUTPUT_DIR]) {
  fs.mkdirSync(dir, { recursive: true });
}

const downloads = new Map();
let busy = false;

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (_req, file, cb) => {
      const id = crypto.randomBytes(8).toString('hex');
      const safe = file.originalname.replace(/[/\\]/g, '_');
      cb(null, `${id}__${safe}`);
    },
  }),
  limits: { fileSize: MAX_UPLOAD_BYTES },
});

const app = express();
app.use(express.static(path.join(ROOT, 'public')));

app.get('/api/config', (_req, res) => {
  res.json({ crfMin: CRF_MIN, crfMax: CRF_MAX, crfDefault: CRF_DEFAULT, maxUploadBytes: MAX_UPLOAD_BYTES });
});

app.post('/compress', (req, res) => {
  if (busy) {
    res.status(409).json({ error: '另一個壓縮任務進行中，請稍候再試。' });
    return;
  }
  busy = true;

  upload.single('video')(req, res, (err) => {
    if (err) {
      busy = false;
      const msg = err.code === 'LIMIT_FILE_SIZE'
        ? `檔案超過上限 (${Math.round(MAX_UPLOAD_BYTES / 1024 / 1024 / 1024)} GB)`
        : `上傳失敗：${err.message}`;
      res.status(400).json({ error: msg });
      return;
    }
    if (!req.file) {
      busy = false;
      res.status(400).json({ error: '沒有收到影片檔。' });
      return;
    }

    let crf;
    try {
      crf = validateCrf(req.body.crf);
    } catch (e) {
      busy = false;
      fs.unlink(req.file.path, () => {});
      res.status(400).json({ error: e.message });
      return;
    }

    const inputPath = req.file.path;
    const originalSize = req.file.size;
    const expectedOutput = path.join(
      path.dirname(inputPath),
      `${path.basename(inputPath, path.extname(inputPath))}_compressed.mp4`,
    );

    const child = spawn('bash', [COMPRESS_SH, inputPath, String(crf)], { cwd: ROOT });
    let stderr = '';
    let settled = false;
    const finish = (status, body) => {
      if (settled) return;
      settled = true;
      busy = false;
      res.status(status).json(body);
    };
    child.stderr.on('data', (chunk) => { stderr += chunk.toString(); });
    child.stdout.on('data', () => {});

    child.on('error', (spawnErr) => {
      finish(500, { error: `無法執行 compress.sh：${spawnErr.message}` });
    });

    child.on('close', (code) => {
      if (settled) return;
      if (code !== 0) {
        const ffmpegMissing = /ffmpeg/i.test(stderr) && /not found|找不到|請先安裝/i.test(stderr);
        const msg = ffmpegMissing
          ? '系統未安裝 ffmpeg，請先執行 `brew install ffmpeg`。'
          : `壓縮失敗 (exit ${code})：${stderr.trim().split('\n').pop() || '未知錯誤'}`;
        finish(500, { error: msg });
        return;
      }

      if (!fs.existsSync(expectedOutput)) {
        finish(500, { error: '壓縮腳本完成但找不到輸出檔。' });
        return;
      }

      const id = crypto.randomBytes(8).toString('hex');
      const downloadName = deriveCompressedName(req.file.originalname);
      const finalPath = path.join(OUTPUT_DIR, `${id}.mp4`);
      fs.renameSync(expectedOutput, finalPath);
      const compressedSize = fs.statSync(finalPath).size;
      downloads.set(id, { path: finalPath, downloadName });

      finish(200, {
        downloadUrl: `/download/${id}`,
        downloadName,
        originalSize,
        compressedSize,
        ratio: originalSize > 0 ? 1 - compressedSize / originalSize : 0,
      });
    });
  });
});

app.get('/download/:id', (req, res) => {
  const entry = downloads.get(req.params.id);
  if (!entry || !fs.existsSync(entry.path)) {
    res.status(404).send('檔案不存在或已被清理。');
    return;
  }
  res.setHeader('Content-Type', 'video/mp4');
  const asciiFallback = entry.downloadName.replace(/[^\x20-\x7e]/g, '_');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${asciiFallback}"; filename*=UTF-8''${encodeURIComponent(entry.downloadName)}`,
  );
  fs.createReadStream(entry.path).pipe(res);
});

function openBrowser(url) {
  const cmd = process.platform === 'darwin' ? `open "${url}"`
    : process.platform === 'win32' ? `start "" "${url}"`
    : `xdg-open "${url}"`;
  exec(cmd, () => {});
}

const server = app.listen(PORT, HOST, () => {
  const url = `http://${HOST}:${PORT}`;
  console.log(`影片壓縮 UI 已啟動：${url}`);
  console.log('按 Ctrl+C 可停止伺服器。');
  openBrowser(url);
});

module.exports = { app, server };
