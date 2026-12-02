// Asset pipeline: lazy loading, LRU texture caching, scene-based preloading,
// device capability detection, and quality presets (low / medium / high / ultra).

const MAX_CACHE_ENTRIES = 180;
const imageCache = new Map();
const pendingLoads = new Map();
let lastUsedTick = 0;

export const QUALITY_PRESETS = {
  low: {
    id: 'low',
    label: 'Past (30 FPS)',
    targetFps: 30,
    maxDpr: 1,
    particles: false,
    dof: false,
    shadows: false,
    spotlight: true,
    parallax: false,
  },
  medium: {
    id: 'medium',
    label: 'O‘rta (60 FPS)',
    targetFps: 60,
    maxDpr: 1.25,
    particles: false,
    dof: false,
    shadows: true,
    spotlight: true,
    parallax: true,
  },
  high: {
    id: 'high',
    label: 'Yuqori (60 FPS)',
    targetFps: 60,
    maxDpr: 1.5,
    particles: true,
    dof: false,
    shadows: true,
    spotlight: true,
    parallax: true,
  },
  ultra: {
    id: 'ultra',
    label: 'Ultra (60 FPS)',
    targetFps: 60,
    maxDpr: 2,
    particles: true,
    dof: true,
    shadows: true,
    spotlight: true,
    parallax: true,
  },
};

export function detectDeviceQuality() {
  if (typeof window === 'undefined') return 'high';
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return 'low';
  const mem = navigator.deviceMemory ?? 4;
  const cores = navigator.hardwareConcurrency ?? 4;
  const mobile = window.innerWidth <= 800;
  if (mem <= 2 || cores <= 2) return 'low';
  if (mobile || mem <= 4 || cores <= 4) return 'medium';
  return 'high';
}

export function getQualityConfig(presetId) {
  return QUALITY_PRESETS[presetId] ?? QUALITY_PRESETS.high;
}

function evictIfNeeded() {
  if (imageCache.size <= MAX_CACHE_ENTRIES) return;
  const entries = [...imageCache.entries()].sort((a, b) => a[1].usedAt - b[1].usedAt);
  const removeCount = Math.max(1, entries.length - MAX_CACHE_ENTRIES);
  for (let i = 0; i < removeCount; i++) {
    const [key, item] = entries[i];
    if (!item.pinned) imageCache.delete(key);
  }
}

export function loadTexture(url, { pinned = false } = {}) {
  if (!url) return Promise.resolve(null);
  const cached = imageCache.get(url);
  if (cached) {
    cached.usedAt = ++lastUsedTick;
    if (pinned) cached.pinned = true;
    return Promise.resolve(cached.image);
  }
  if (pendingLoads.has(url)) return pendingLoads.get(url);
  const promise = new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    if (!url.startsWith('data:') && !url.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      pendingLoads.delete(url);
      imageCache.set(url, { image: img, usedAt: ++lastUsedTick, pinned });
      evictIfNeeded();
      resolve(img);
    };
    img.onerror = () => {
      pendingLoads.delete(url);
      resolve(null);
    };
    img.src = url;
  });
  pendingLoads.set(url, promise);
  return promise;
}

export function getCachedTexture(url) {
  const entry = imageCache.get(url);
  if (!entry) return null;
  entry.usedAt = ++lastUsedTick;
  return entry.image;
}

export function disposeTexturesMatching(prefix) {
  for (const [key, entry] of imageCache.entries()) {
    if (!entry.pinned && key.startsWith(prefix)) {
      imageCache.delete(key);
    }
  }
}

export function preloadSceneBundle(urls = []) {
  for (const url of urls) {
    if (url) loadTexture(url).catch(() => {});
  }
}

export function getCacheStats() {
  return {
    cachedTextures: imageCache.size,
    pendingTextures: pendingLoads.size,
  };
}
