import { createHash } from 'node:crypto';
import { createReadStream, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import { normalizeUzbekForTTS } from './src/engine/uzbekNormalizer.js';

const root = join(process.cwd(), 'dist');
const cacheDir = process.env.TTS_CACHE_DIR || join(process.cwd(), 'data', 'tts-cache');
mkdirSync(cacheDir, { recursive: true });

const PROVIDER_VERSION = 'v2-uz-neural';
const ALLOWED_VOICES = new Set(['uz-UZ-MadinaNeural', 'uz-UZ-SardorNeural']);

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.wasm': 'application/wasm',
  '.riv': 'application/octet-stream',
  '.glb': 'model/gltf-binary',
  '.ico': 'image/x-icon',
};

function makeCacheKey({ normalizedText, voiceId, rate, pitch, provider }) {
  return createHash('sha256')
    .update(`${PROVIDER_VERSION}|${provider}|${voiceId}|${rate}|${pitch}|${normalizedText}`)
    .digest('hex')
    .slice(0, 32);
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function synthesizeWithAzure({ text, voiceId, rate, pitch }) {
  const key = process.env.AZURE_SPEECH_KEY;
  const region = process.env.AZURE_SPEECH_REGION;
  if (!key || !region) return null;
  const ratePct = `${Math.round((Number(rate || 1) - 1) * 100)}%`;
  const pitchHz = `${Number(pitch || 0) >= 0 ? '+' : ''}${Math.round(Number(pitch || 0))}Hz`;
  const ssml = `<speak version='1.0' xml:lang='uz-UZ'><voice name='${voiceId}'><prosody rate='${ratePct}' pitch='${pitchHz}'>${escapeXml(text)}</prosody></voice></speak>`;
  const res = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': key,
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
      'User-Agent': 'HallaymStudio/2.0',
    },
    body: ssml,
  });
  if (!res.ok) throw new Error(`Azure TTS error ${res.status}`);
  const buffer = Buffer.from(await res.arrayBuffer());
  return { buffer, words: [], provider: 'azure-speech' };
}

async function synthesizeWithEdge({ text, voiceId, rate = 1, pitch = 0 }) {
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voiceId, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3, {
    wordBoundaryEnabled: true,
  });
  const rateStr = `${Math.round((Number(rate) - 1) * 100)}%`;
  const pitchStr = `${Number(pitch) >= 0 ? '+' : ''}${Math.round(Number(pitch))}Hz`;
  const { audioStream, metadataStream } = tts.toStream(text, { rate: rateStr, pitch: pitchStr });

  const chunks = [];
  const words = [];

  await new Promise((resolve, reject) => {
    audioStream.on('data', (chunk) => chunks.push(chunk));
    metadataStream?.on('data', (raw) => {
      try {
        const parsed = JSON.parse(raw.toString());
        for (const item of parsed.Metadata || []) {
          if (item.Type === 'WordBoundary' && item.Data) {
            words.push({
              text: item.Data.text?.Text || '',
              offsetMs: Math.round((item.Data.Offset || 0) / 10000),
              durationMs: Math.round((item.Data.Duration || 0) / 10000),
            });
          }
        }
      } catch {
        // Ignore partial metadata chunk
      }
    });
    audioStream.on('end', resolve);
    audioStream.on('error', reject);
  });
  try { tts.close?.(); } catch {}
  return { buffer: Buffer.concat(chunks), words, provider: 'edge-tts' };
}

function readJsonBody(req, maxBytes = 64 * 1024) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const parts = [];
    req.on('data', (c) => {
      total += c.length;
      if (total > maxBytes) {
        reject(new Error('Body too large'));
        req.destroy();
        return;
      }
      parts.push(c);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(parts).toString('utf8') || '{}'));
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });
}

function jsonResponse(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-cache',
  });
  res.end(JSON.stringify(data));
}

createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (urlPath === '/api/tts/status' && req.method === 'GET') {
    return jsonResponse(res, 200, {
      ok: true,
      voices: [...ALLOWED_VOICES],
      azureConfigured: Boolean(process.env.AZURE_SPEECH_KEY && process.env.AZURE_SPEECH_REGION),
      edgeTtsAvailable: true,
      cacheDir,
      providerVersion: PROVIDER_VERSION,
    });
  }

  if (urlPath.startsWith('/api/tts/cache/') && req.method === 'GET') {
    const fileKey = urlPath.slice('/api/tts/cache/'.length).replace(/[^a-f0-9.]/gi, '');
    const target = join(cacheDir, fileKey);
    if (!target.startsWith(cacheDir + sep) || !existsSync(target)) {
      res.writeHead(404);
      res.end();
      return;
    }
    const stat = statSync(target);
    res.setHeader('Content-Type', fileKey.endsWith('.json') ? 'application/json; charset=utf-8' : 'audio/mpeg');
    res.setHeader('Content-Length', stat.size);
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    createReadStream(target).pipe(res);
    return;
  }

  if (urlPath === '/api/tts' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const rawText = String(body.text || '').trim().slice(0, 4000);
      if (!rawText) return jsonResponse(res, 400, { error: 'Matn bo‘sh bo‘lishi mumkin emas.' });
      const voiceId = ALLOWED_VOICES.has(body.voiceId) ? body.voiceId : 'uz-UZ-MadinaNeural';
      const rate = Math.min(1.6, Math.max(0.6, Number(body.rate ?? 1)));
      const pitch = Math.min(30, Math.max(-30, Number(body.pitch ?? 0)));
      const normalizedText = body.normalize === false ? rawText : normalizeUzbekForTTS(rawText);
      const preferredProvider = process.env.AZURE_SPEECH_KEY && process.env.AZURE_SPEECH_REGION ? 'azure-speech' : 'edge-tts';
      const cacheKey = makeCacheKey({ normalizedText, voiceId, rate, pitch, provider: preferredProvider });
      const mp3Path = join(cacheDir, `${cacheKey}.mp3`);
      const metaPath = join(cacheDir, `${cacheKey}.json`);

      if (existsSync(mp3Path) && existsSync(metaPath)) {
        const meta = JSON.parse(readFileSync(metaPath, 'utf8'));
        return jsonResponse(res, 200, {
          ...meta,
          cached: true,
          audioUrl: `/api/tts/cache/${cacheKey}.mp3`,
        });
      }

      let result = null;
      if (preferredProvider === 'azure-speech') {
        try {
          result = await synthesizeWithAzure({ text: normalizedText, voiceId, rate, pitch });
        } catch {
          result = null;
        }
      }
      if (!result) {
        result = await synthesizeWithEdge({ text: normalizedText, voiceId, rate, pitch });
      }
      if (!result?.buffer?.length) {
        return jsonResponse(res, 502, { error: 'TTS audio generatsiyasi bo‘sh natija qaytardi.' });
      }

      const lastWord = result.words.at(-1);
      const durationMs = lastWord ? lastWord.offsetMs + lastWord.durationMs + 250 : Math.max(1500, normalizedText.length * 68);
      const meta = {
        cacheKey,
        voiceId,
        rate,
        pitch,
        provider: result.provider,
        providerVersion: PROVIDER_VERSION,
        normalizedText,
        words: result.words,
        durationMs,
      };
      writeFileSync(mp3Path, result.buffer);
      writeFileSync(metaPath, JSON.stringify(meta));
      return jsonResponse(res, 200, {
        ...meta,
        cached: false,
        audioUrl: `/api/tts/cache/${cacheKey}.mp3`,
      });
    } catch (err) {
      return jsonResponse(res, 500, {
        error: 'O‘zbekcha Neural TTS xizmatida xatolik yuz berdi. Audio importdan foydalanishingiz mumkin.',
        detail: err?.message || String(err),
      });
    }
  }

  const path = normalize(decodeURIComponent(urlPath)).replace(/^([/\\])+/, '');
  if (path.split(sep).includes('..')) {
    res.writeHead(403);
    res.end();
    return;
  }
  const target = join(root, path);
  const file = target.startsWith(root + sep) && existsSync(target) && statSync(target).isFile() ? target : join(root, 'index.html');
  res.setHeader('Content-Type', mime[extname(file)] || 'application/octet-stream');
  res.setHeader('Cache-Control', /\.(webp|mp3|woff2|ttf)$/.test(file) ? 'public, max-age=31536000, immutable' : 'no-cache');
  createReadStream(file).pipe(res);
}).listen(Number(process.env.PORT) || 10000, '0.0.0.0');
