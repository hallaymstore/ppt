// Unified Animation Timeline Data Model (After Effects style).
// Shared across TimelineEditor, TheatreDirector, VirtualTeacher, and ScratchRuntime.

export const TIMELINE_TRACKS = [
  { id: 'characters', label: 'Personajlar', color: '#ffce62' },
  { id: 'bodyMotion', label: 'Tana harakati', color: '#7be0bf' },
  { id: 'facialAnimation', label: 'Yuz mimikasi', color: '#ff8fb8' },
  { id: 'lipSync', label: 'Lab harakati', color: '#f7a26d' },
  { id: 'voice', label: 'O‘zbekcha ovoz', color: '#9cb8ff' },
  { id: 'background', label: 'Sahna muhiti', color: '#7ed0e8' },
  { id: 'camera', label: 'Kamera', color: '#d7a8ff' },
  { id: 'curtain', label: 'Parda', color: '#f47292' },
  { id: 'text', label: 'Matn qatlamlari', color: '#f9e08d' },
  { id: 'images', label: 'Rasm va stikerlar', color: '#8de7a6' },
  { id: 'effects', label: 'Effektlar', color: '#8ab4ff' },
  { id: 'slideTransitions', label: 'Slayd o‘tishi', color: '#e9c46a' },
];

export const EASINGS = {
  linear: (t) => t,
  easeIn: (t) => t * t * t,
  easeOut: (t) => 1 - Math.pow(1 - t, 3),
  easeInOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  cubic: (t) => t * t * (3 - 2 * t),
};

export function createDefaultTimeline() {
  return {
    duration: 15,
    fps: 60,
    loop: false,
    clips: [
      { id: 'tl-1', track: 'characters', label: 'Laylo sahnaga chiqadi', start: 0, end: 14.5, easing: 'easeInOut', value: { character: 'Laylo' }, keyframes: [{ t: 0, x: 14 }, { t: 4.9, x: 46 }, { t: 8.1, x: 85 }, { t: 9.8, x: 62 }] },
      { id: 'tl-2', track: 'bodyMotion', label: 'Stul → Zina → Parda → Markaz', start: 0, end: 14.5, easing: 'cubic', value: { sequence: 'director' }, keyframes: [] },
      { id: 'tl-3', track: 'facialAnimation', label: 'Tabassum va ko‘z pirpirashi', start: 0, end: 14.5, easing: 'linear', value: { expression: 'smile' }, keyframes: [] },
      { id: 'tl-4', track: 'curtain', label: 'Ip tortish & Parda ochilishi', start: 6.8, end: 8.3, easing: 'easeInOut', value: { travelFrom: 0, travelTo: 1 }, keyframes: [{ t: 6.8, v: 0 }, { t: 8.1, v: 1 }] },
      { id: 'tl-5', track: 'camera', label: 'Kuzatuv → Yaqin kadr', start: 0, end: 14.5, easing: 'easeOut', value: { zoomFrom: 1.08, zoomTo: 1.38 }, keyframes: [{ t: 0, scale: 1.12 }, { t: 10.5, scale: 1.38 }] },
      { id: 'tl-6', track: 'voice', label: 'O‘zbekcha o‘qituvchi ovozi', start: 10.6, end: 14.5, easing: 'linear', value: { voiceId: 'uz-UZ-MadinaNeural' }, keyframes: [] },
      { id: 'tl-7', track: 'lipSync', label: 'Viseme sinxronizatsiyasi', start: 10.6, end: 14.5, easing: 'linear', value: { mode: 'viseme' }, keyframes: [] },
      { id: 'tl-8', track: 'effects', label: 'Sahna yoritgichi & chang zarralari', start: 0, end: 15, easing: 'easeOut', value: { spotlight: true, particles: true }, keyframes: [] },
      { id: 'tl-9', track: 'slideTransitions', label: 'Parda o‘tishi', start: 14.2, end: 15, easing: 'easeInOut', value: { type: 'curtain' }, keyframes: [] },
    ],
  };
}

export function splitClipAt(clips, clipId, splitTime) {
  const target = clips.find(c => c.id === clipId);
  if (!target || splitTime <= target.start + 0.15 || splitTime >= target.end - 0.15) return clips;
  const left = { ...target, end: Number(splitTime.toFixed(2)) };
  const right = {
    ...target,
    id: `tl-${crypto.randomUUID().slice(0, 6)}`,
    label: `${target.label} (2)`,
    start: Number(splitTime.toFixed(2)),
  };
  return clips.flatMap(c => (c.id === clipId ? [left, right] : [c]));
}

export function evaluateTimelineAt(timeline, timeSec) {
  const active = [];
  const state = {
    curtainTravel: null,
    cameraScale: null,
    expression: null,
    action: null,
    character: null,
    spotlight: true,
  };
  for (const clip of timeline?.clips || []) {
    if (timeSec >= clip.start && timeSec <= clip.end) {
      active.push(clip);
      const dur = Math.max(0.01, clip.end - clip.start);
      const rawT = (timeSec - clip.start) / dur;
      const easeFn = EASINGS[clip.easing] || EASINGS.linear;
      const k = easeFn(Math.max(0, Math.min(1, rawT)));
      if (clip.track === 'curtain' && clip.value) {
        state.curtainTravel = (clip.value.travelFrom ?? 0) + ((clip.value.travelTo ?? 1) - (clip.value.travelFrom ?? 0)) * k;
      }
      if (clip.track === 'camera' && clip.value) {
        state.cameraScale = (clip.value.zoomFrom ?? 1.1) + ((clip.value.zoomTo ?? 1.3) - (clip.value.zoomFrom ?? 1.1)) * k;
      }
      if (clip.track === 'facialAnimation' && clip.value?.expression) {
        state.expression = clip.value.expression;
      }
      if (clip.track === 'bodyMotion' && clip.value?.action) {
        state.action = clip.value.action;
      }
      if (clip.track === 'characters' && clip.value?.character) {
        state.character = clip.value.character;
      }
    }
  }
  return { activeClips: active, state };
}
