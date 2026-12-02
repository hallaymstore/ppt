// Presentation Project & Media Persistence Store (IndexedDB + localStorage).
// Preserves Fiscal Strategy 2026 as a protected template and supports creating,
// duplicating, importing, exporting, and auto-restoring custom multi-slide projects.

import { slides as fiscalSlides } from '../data';
import { studioTheme } from '../studioTheme';
import { createTeacherSlideConfig } from './virtualTeacherData.js';
import { createDefaultTimeline } from './timelineModel.js';
import { DEFAULT_SCRATCH_PROGRAM } from './scratchRuntime.js';

const DB_NAME = 'hallaym-studio-db-v2';
const PROJECT_STORE = 'projects';
const MEDIA_STORE = 'media';
const ACTIVE_PROJECT_KEY = 'hallaym-active-project-id';
const PROJECTS_INDEX_KEY = 'hallaym-projects-fallback-v2';

export const SUBJECT_TEMPLATES = [
  { id: 'fiscal', name: 'Fiskal Strategiya 2026 (Namuna)', subject: 'Makroiqtisodiyot', venue: 'theater', character: 'Laylo' },
  { id: 'math', name: 'Matematika va Mantiq darsi', subject: 'Matematika', venue: 'academy', character: 'Aziz' },
  { id: 'science', name: 'Fizika va Tabiiy fanlar', subject: 'Fizika', venue: 'science_lab', character: 'Zebo' },
  { id: 'history', name: 'Tarix va Adabiyot ma’ruzasi', subject: 'Tarix', venue: 'library', character: 'Jasur' },
  { id: 'business', name: 'Biznes va Iqtisodiyot tahlili', subject: 'Biznes', venue: 'economy_hub', character: 'Aziz' },
  { id: 'blank', name: 'Bo‘sh universal taqdimot', subject: 'Umumiy', venue: 'minimal_stage', character: 'Laylo' },
];

function openStudioDb() {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(PROJECT_STORE)) db.createObjectStore(PROJECT_STORE, { keyPath: 'id' });
      if (!db.objectStoreNames.contains(MEDIA_STORE)) db.createObjectStore(MEDIA_STORE, { keyPath: 'id' });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });
}

export function createFiscalTemplateProject() {
  return {
    id: 'fiscal-strategy-2026',
    schemaVersion: 3,
    name: 'Fiscal Strategy 2026 — Davlat moliyasi',
    subject: 'Makroiqtisodiyot',
    author: 'Abdurahmon Qoryogdiyev',
    isTemplate: true,
    theme: studioTheme({ velvet: 'plum', font: 'classic', character: 'Laylo', venue: 'theater' }),
    characters: [
      { id: 'char-laylo', character: 'Laylo', x: 92, y: 94, facing: 1, voiceId: 'uz-UZ-MadinaNeural', rate: 1, pitch: 0, active: false },
      { id: 'char-zebo', character: 'Zebo', x: 14, y: 94, facing: 1, voiceId: 'uz-UZ-MadinaNeural', rate: 1, pitch: 0, active: false },
      { id: 'char-aziz', character: 'Aziz', x: 24, y: 94, facing: 1, voiceId: 'uz-UZ-SardorNeural', rate: 1, pitch: 0, active: false },
      { id: 'char-jasur', character: 'Jasur', x: 34, y: 94, facing: 1, voiceId: 'uz-UZ-SardorNeural', rate: 1, pitch: 0, active: false },
    ],
    slides: fiscalSlides.map((s, idx) => ({
      ...s,
      id: `slide-${idx + 1}`,
      layers: s.layers || [],
      freeLayout: false,
      transition: 'curtain',
      teacher: createTeacherSlideConfig(s, idx),
    })),
    timeline: createDefaultTimeline(),
    scratchBlocks: DEFAULT_SCRATCH_PROGRAM,
    effects: {
      spotlight: true,
      particles: true,
      dof: false,
      parallax: true,
      stageLighting: true,
      cameraTracking: true,
      applause: true,
    },
    updatedAt: Date.now(),
  };
}

export function createNewProjectFromTemplate(templateId = 'blank', customName = '') {
  if (templateId === 'fiscal') {
    const base = createFiscalTemplateProject();
    return {
      ...base,
      id: `proj-${crypto.randomUUID().slice(0, 8)}`,
      name: customName || `${base.name} (Nusxa)`,
      isTemplate: false,
      updatedAt: Date.now(),
    };
  }
  const tpl = SUBJECT_TEMPLATES.find(t => t.id === templateId) || SUBJECT_TEMPLATES[5];
  const slideTitle = customName || tpl.name;
  const slide1 = {
    id: 'slide-1',
    chapter: tpl.subject,
    kind: 'custom-hub',
    eyebrow: `${tpl.subject.toUpperCase()} · HALLAYM STUDIO`,
    title: slideTitle,
    lead: 'Yangi interaktiv dars va taqdimot sahifasi. Virtual o‘qituvchi, animatsiya va bloklarni moslang.',
    facts: [
      'Asosiy maqsad va kirish tushunchalari',
      'Interaktiv ko‘rgazmali materiallar va savol-javob',
    ],
    note: 'O‘qituvchi eslatmalari va tushuntirish ssenariysi.',
    refs: [],
    layers: [],
    freeLayout: false,
    transition: 'curtain',
    teacher: {
      slideId: 'slide-1',
      name: slideTitle,
      slideText: 'Yangi taqdimot kirish sahifasi',
      narrationScript: `Assalomu alaykum! Bugun biz ${tpl.subject} fanidan "${slideTitle}" mavzusini o‘rganamiz.`,
      character: tpl.character,
      voiceId: tpl.character === 'Aziz' || tpl.character === 'Jasur' ? 'uz-UZ-SardorNeural' : 'uz-UZ-MadinaNeural',
      venue: tpl.venue,
      characterPos: { x: 60, y: 61 },
      rate: 1,
      pitch: 0,
      mood: 'smile',
      cameraPreset: 'stage_center',
      actionSequence: ['wave', 'explain'],
      segments: [],
      subtitles: true,
      autoAdvanceRule: 'manual',
      question: {
        prompt: `${slideTitle} mavzusining asosiy maqsadi nima?`,
        options: ['Nazariya va amaliyotni bog‘lash', 'Faqat matn ko‘chirish', 'Savolsiz yakunlash'],
        correctIndex: 0,
        correctFeedback: 'Juda yaxshi, to‘g‘ri javob!',
        wrongFeedback: 'Qayta o‘ylab ko‘ring: har bir dars nazariya va amaliyotni bog‘laydi.',
      },
    },
  };
  return {
    id: `proj-${crypto.randomUUID().slice(0, 8)}`,
    name: customName || tpl.name,
    subject: tpl.subject,
    author: 'Hallaym Studio Foydalanuvchisi',
    isTemplate: false,
    theme: studioTheme({ velvet: 'navy', font: 'classic', character: tpl.character, venue: tpl.venue }),
    characters: [
      {
        id: 'char-main',
        character: tpl.character,
        x: 60,
        y: 61,
        facing: 1,
        voiceId: tpl.character === 'Aziz' || tpl.character === 'Jasur' ? 'uz-UZ-SardorNeural' : 'uz-UZ-MadinaNeural',
        rate: 1,
        pitch: 0,
        active: true,
      },
    ],
    slides: [slide1],
    timeline: createDefaultTimeline(),
    scratchBlocks: DEFAULT_SCRATCH_PROGRAM,
    effects: {
      spotlight: true,
      particles: true,
      dof: false,
      parallax: true,
      stageLighting: true,
      cameraTracking: true,
      applause: true,
    },
    updatedAt: Date.now(),
  };
}

export async function listProjects() {
  const fiscal = createFiscalTemplateProject();
  const db = await openStudioDb();
  let stored = [];
  if (db) {
    stored = await new Promise((resolve) => {
      const tx = db.transaction(PROJECT_STORE, 'readonly');
      const req = tx.objectStore(PROJECT_STORE).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    });
  } else {
    try {
      stored = JSON.parse(localStorage.getItem(PROJECTS_INDEX_KEY) || '[]');
    } catch {
      stored = [];
    }
  }
  const hasFiscal = stored.some(p => p.id === fiscal.id);
  const all = hasFiscal ? stored : [fiscal, ...stored];
  return all.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

export async function saveProject(project) {
  const updated = { ...project, updatedAt: Date.now() };
  const db = await openStudioDb();
  if (db) {
    await new Promise((resolve) => {
      const tx = db.transaction(PROJECT_STORE, 'readwrite');
      tx.objectStore(PROJECT_STORE).put(updated);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }
  try {
    localStorage.setItem(ACTIVE_PROJECT_KEY, updated.id);
    if (!db) {
      const list = JSON.parse(localStorage.getItem(PROJECTS_INDEX_KEY) || '[]').filter(p => p.id !== updated.id);
      list.unshift(updated);
      localStorage.setItem(PROJECTS_INDEX_KEY, JSON.stringify(list.slice(0, 8)));
    }
  } catch {
    // Ignore storage quota warning
  }
  return updated;
}

export async function loadActiveProject() {
  const all = await listProjects();
  const activeId = localStorage.getItem(ACTIVE_PROJECT_KEY);
  let found = all.find(p => p.id === activeId) || all.find(p => p.id === 'fiscal-strategy-2026') || all[0];
  if (found?.isTemplate && (found.schemaVersion || 0) < 3) {
    const fresh = createFiscalTemplateProject();
    found = {
      ...fresh,
      slides: fresh.slides.map((sl, i) => ({
        ...sl,
        layers: found.slides?.[i]?.layers || sl.layers,
      })),
    };
    await saveProject(found);
  }
  return found || createFiscalTemplateProject();
}

export async function deleteProject(id) {
  if (id === 'fiscal-strategy-2026') return;
  const db = await openStudioDb();
  if (db) {
    await new Promise((resolve) => {
      const tx = db.transaction(PROJECT_STORE, 'readwrite');
      tx.objectStore(PROJECT_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }
}

// Media Asset Store (supports large PNG/WebP/GIF/Video/Audio/GLB uploads across page reload)
const objectUrlRegistry = new Map();

export async function saveMediaAsset(file, category = 'Uploaded') {
  const id = `media-${crypto.randomUUID().slice(0, 10)}`;
  const buffer = await file.arrayBuffer();
  const entry = {
    id,
    name: file.name,
    type: file.type || 'application/octet-stream',
    size: file.size,
    category,
    blob: new Blob([buffer], { type: file.type }),
    createdAt: Date.now(),
  };
  const db = await openStudioDb();
  if (db) {
    await new Promise((resolve) => {
      const tx = db.transaction(MEDIA_STORE, 'readwrite');
      tx.objectStore(MEDIA_STORE).put(entry);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }
  const url = URL.createObjectURL(entry.blob);
  objectUrlRegistry.set(id, url);
  return { ...entry, url };
}

export async function resolveMediaUrl(mediaId) {
  if (!mediaId) return null;
  if (objectUrlRegistry.has(mediaId)) return objectUrlRegistry.get(mediaId);
  const db = await openStudioDb();
  if (!db) return null;
  const entry = await new Promise((resolve) => {
    const tx = db.transaction(MEDIA_STORE, 'readonly');
    const req = tx.objectStore(MEDIA_STORE).get(mediaId);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => resolve(null);
  });
  if (!entry?.blob) return null;
  const url = URL.createObjectURL(entry.blob);
  objectUrlRegistry.set(mediaId, url);
  return url;
}

export async function listMediaAssets() {
  const db = await openStudioDb();
  if (!db) return [];
  const items = await new Promise((resolve) => {
    const tx = db.transaction(MEDIA_STORE, 'readonly');
    const req = tx.objectStore(MEDIA_STORE).getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => resolve([]);
  });
  return items.map(item => {
    let url = objectUrlRegistry.get(item.id);
    if (!url && item.blob) {
      url = URL.createObjectURL(item.blob);
      objectUrlRegistry.set(item.id, url);
    }
    return { ...item, url };
  });
}
