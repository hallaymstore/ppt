// Frontend Uzbek Neural TTS Client with IndexedDB persistent cache,
// pre-generated narration lookup, audio import support, and honest browser TTS fallback.

import { normalizeUzbekForTTS } from './uzbekNormalizer.js';

const DB_NAME = 'hallaym-tts-cache-v1';
const STORE_NAME = 'audio';
const PROVIDER_VERSION = 'v2-uz-neural';

function openDb() {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE_NAME)) {
        req.result.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });
}

async function idbGet(key) {
  const db = await openDb();
  if (!db) return null;
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(key);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => resolve(null);
  });
}

async function idbPut(entry) {
  const db = await openDb();
  if (!db) return;
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(entry);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

export async function makeTtsCacheKey({ text, voiceId, rate = 1, pitch = 0 }) {
  const normalized = normalizeUzbekForTTS(text);
  const raw = `${PROVIDER_VERSION}|${voiceId}|${rate}|${pitch}|${normalized}`;
  if (crypto?.subtle) {
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
    return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
  }
  return btoa(unescape(encodeURIComponent(raw))).slice(0, 32);
}

export function checkBrowserUzbekVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { available: false, voice: null, message: 'Brauzer SpeechSynthesis API ni qo‘llab-quvvatlamaydi.' };
  }
  const voices = window.speechSynthesis.getVoices() || [];
  const uz = voices.find(v => /^uz\b/i.test(v.lang) || /uzbek|o‘zbek/i.test(v.name));
  if (!uz) {
    return {
      available: false,
      voice: null,
      message: 'Qurilmada o‘zbekcha TTS ovozi o‘rnatilmagan. Server Neural TTS (Madina/Sardor) yoki audio fayl importidan foydalaning.',
    };
  }
  return { available: true, voice: uz, message: `Mahalliy ovoz topildi: ${uz.name}` };
}

export async function tryLoadPregeneratedSlideAudio(slideIndex, voiceId) {
  const tag = voiceId === 'uz-UZ-SardorNeural' ? 'sardor' : 'madina';
  const base = `/assets/narration/slide-${slideIndex + 1}-${tag}`;
  try {
    const metaRes = await fetch(`${base}.json`, { cache: 'force-cache' });
    if (!metaRes.ok) return null;
    const meta = await metaRes.json();
    return {
      audioUrl: `${base}.mp3`,
      words: meta.words || [],
      durationMs: meta.durationMs || 8000,
      normalizedText: meta.normalizedText || '',
      provider: 'pregenerated-neural',
      cached: true,
    };
  } catch {
    return null;
  }
}

export async function synthesizeUzbekSpeech({ text, voiceId = 'uz-UZ-MadinaNeural', rate = 1, pitch = 0, slideIndex = null, skipPregenerated = false }) {
  const trimmed = String(text || '').trim();
  if (!trimmed) throw new Error('Tushuntirish matni kiritilmagan.');

  // 1. Check pre-generated Neural audio if unmodified Fiscal slide script
  if (!skipPregenerated && slideIndex !== null && rate === 1 && pitch === 0) {
    const pre = await tryLoadPregeneratedSlideAudio(slideIndex, voiceId);
    if (pre && pre.normalizedText === normalizeUzbekForTTS(trimmed)) {
      return pre;
    }
  }

  // 2. Check IndexedDB browser cache
  const key = await makeTtsCacheKey({ text: trimmed, voiceId, rate, pitch });
  const localCached = await idbGet(key);
  if (localCached?.blob) {
    return {
      audioUrl: URL.createObjectURL(localCached.blob),
      words: localCached.words || [],
      durationMs: localCached.durationMs || 5000,
      normalizedText: localCached.normalizedText || trimmed,
      provider: localCached.provider || 'idb-cache',
      cached: true,
      objectUrl: true,
    };
  }

  // 3. Call backend Uzbek Neural TTS adapter (/api/tts)
  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: trimmed, voiceId, rate, pitch }),
    });
    if (res.ok) {
      const data = await res.json();
      const audioRes = await fetch(data.audioUrl);
      if (audioRes.ok) {
        const blob = await audioRes.blob();
        await idbPut({
          key,
          blob,
          words: data.words || [],
          durationMs: data.durationMs || 5000,
          normalizedText: data.normalizedText || trimmed,
          provider: data.provider || 'edge-tts',
        });
        return {
          audioUrl: URL.createObjectURL(blob),
          words: data.words || [],
          durationMs: data.durationMs || 5000,
          normalizedText: data.normalizedText || trimmed,
          provider: data.provider || 'edge-tts',
          cached: Boolean(data.cached),
          objectUrl: true,
        };
      }
    }
  } catch {
    // Fall through to honest diagnostic below
  }

  // 4. Honest Browser SpeechSynthesis check (never fake English voice!)
  const uzCheck = checkBrowserUzbekVoice();
  if (uzCheck.available) {
    return {
      browserSpeech: true,
      voice: uzCheck.voice,
      text: normalizeUzbekForTTS(trimmed),
      rate,
      words: [],
      durationMs: Math.max(2500, trimmed.length * 68),
      provider: 'browser-uz',
      cached: false,
    };
  }

  throw new Error(uzCheck.message);
}

export function playWebSpeechFallback({ text, voice, rate = 1, onStart, onEnd }) {
  if (!('speechSynthesis' in window)) return () => {};
  window.speechSynthesis.cancel();
  const utt = new SpeechSynthesisUtterance(text);
  if (voice) utt.voice = voice;
  utt.lang = 'uz-UZ';
  utt.rate = rate;
  utt.onstart = () => onStart?.();
  utt.onend = () => onEnd?.();
  utt.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utt);
  return () => window.speechSynthesis.cancel();
}
