// Phoneme/Viseme Lip-Sync & Subtitle Engine.
// Maps Uzbek speech text + WordBoundary timestamps to 8 mouth visemes:
// 0: rest, 1: smile, 2: A, 3: O, 4: U, 5: E, 6: I, 7: MBP (closed lips).

const VISEME_MAP = {
  a: 2,
  o: 3,
  u: 4,
  e: 5,
  i: 6,
  m: 7,
  b: 7,
  p: 7,
  f: 7,
  v: 7,
};

export function charToViseme(ch, prev = '') {
  const c = ch.toLowerCase();
  if (c === '‘' || c === '’' || c === "'") {
    if (prev.toLowerCase() === 'o') return 3; // o‘
    return 0;
  }
  return VISEME_MAP[c] ?? 5;
}

// Build timed viseme keyframes [{ startMs, endMs, viseme, word }] from WordBoundary array
export function buildVisemeTimeline(words = [], fallbackText = '', durationMs = 0) {
  const cues = [];
  if (Array.isArray(words) && words.length > 0) {
    for (const w of words) {
      const text = w.text || '';
      const startMs = Number(w.offsetMs ?? 0);
      const durMs = Math.max(80, Number(w.durationMs ?? 240));
      const chars = [...text].filter(ch => /[a-zA-Z‘’']/i.test(ch));
      if (!chars.length) continue;
      const step = durMs / chars.length;
      for (let i = 0; i < chars.length; i++) {
        const v = charToViseme(chars[i], chars[i - 1] || '');
        cues.push({
          startMs: startMs + i * step,
          endMs: startMs + (i + 1) * step,
          viseme: v,
          word: text,
        });
      }
    }
    return cues;
  }

  // Fallback phoneme timing from text + total duration
  const cleanWords = String(fallbackText || '').trim().split(/\s+/).filter(Boolean);
  if (!cleanWords.length || durationMs <= 0) return cues;
  const totalChars = cleanWords.reduce((s, w) => s + w.length, 0) || 1;
  let cursor = 0;
  for (const word of cleanWords) {
    const wDur = (word.length / totalChars) * durationMs;
    const step = wDur / Math.max(1, word.length);
    for (let i = 0; i < word.length; i++) {
      cues.push({
        startMs: cursor + i * step,
        endMs: cursor + (i + 1) * step,
        viseme: charToViseme(word[i], word[i - 1] || ''),
        word,
      });
    }
    cursor += wDur;
  }
  return cues;
}

export function visemeAtTime(timeline, timeMs, fallbackAmplitude = 0) {
  if (Array.isArray(timeline) && timeline.length > 0) {
    // Binary search for active viseme cue
    let lo = 0;
    let hi = timeline.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const c = timeline[mid];
      if (timeMs < c.startMs) hi = mid - 1;
      else if (timeMs > c.endMs) lo = mid + 1;
      else return c.viseme;
    }
    return 0;
  }
  // Audio amplitude fallback only when no word/phoneme timing is available
  if (fallbackAmplitude > 0.45) return 2;
  if (fallbackAmplitude > 0.25) return 3;
  if (fallbackAmplitude > 0.1) return 5;
  if (fallbackAmplitude > 0.04) return 7;
  return 0;
}

export function buildSubtitleCues(text = '', words = [], durationMs = 0) {
  if (!text) return [];
  const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
  if (!sentences.length) return [];
  if (Array.isArray(words) && words.length > 0) {
    const totalW = words.length;
    let wCursor = 0;
    return sentences.map((sentence) => {
      const sWords = sentence.split(/\s+/).filter(Boolean).length;
      const startIdx = Math.min(wCursor, totalW - 1);
      const endIdx = Math.min(totalW - 1, wCursor + Math.max(1, sWords) - 1);
      wCursor += sWords;
      const startMs = words[startIdx]?.offsetMs ?? 0;
      const endMs = (words[endIdx]?.offsetMs ?? startMs) + (words[endIdx]?.durationMs ?? 800);
      return { text: sentence, startMs, endMs };
    });
  }
  const totalLen = sentences.reduce((s, x) => s + x.length, 0) || 1;
  const totalMs = durationMs || sentences.length * 3200;
  let cursor = 0;
  return sentences.map((sentence) => {
    const dur = (sentence.length / totalLen) * totalMs;
    const cue = { text: sentence, startMs: cursor, endMs: cursor + dur };
    cursor += dur;
    return cue;
  });
}

export function subtitleAtTime(cues, timeMs) {
  if (!Array.isArray(cues) || !cues.length) return '';
  const found = cues.find(c => timeMs >= c.startMs && timeMs <= c.endMs);
  return found ? found.text : '';
}
