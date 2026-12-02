import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import { normalizeUzbekForTTS } from '../src/engine/uzbekNormalizer.js';
import { FISCAL_TEACHER_SCCRIPTS } from '../src/engine/virtualTeacherData.js';

const OUT = join(process.cwd(), 'public', 'assets', 'narration');
mkdirSync(OUT, { recursive: true });

async function synth(text, voiceId) {
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voiceId, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3, {
    wordBoundaryEnabled: true,
  });
  const { audioStream, metadataStream } = tts.toStream(text);
  const chunks = [];
  const words = [];
  await new Promise((resolve, reject) => {
    audioStream.on('data', c => chunks.push(c));
    metadataStream?.on('data', raw => {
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
      } catch {}
    });
    audioStream.on('end', resolve);
    audioStream.on('error', reject);
  });
  try { tts.close?.(); } catch {}
  const last = words.at(-1);
  const durationMs = last ? last.offsetMs + last.durationMs + 250 : text.length * 68;
  return { buffer: Buffer.concat(chunks), words, durationMs };
}

async function run() {
  for (let i = 0; i < FISCAL_TEACHER_SCCRIPTS.length; i++) {
    const item = FISCAL_TEACHER_SCCRIPTS[i];
    const normalized = normalizeUzbekForTTS(item.narrationScript);
    for (const [tag, voiceId] of [['madina', 'uz-UZ-MadinaNeural'], ['sardor', 'uz-UZ-SardorNeural']]) {
      const res = await synth(normalized, voiceId);
      const mp3File = join(OUT, `slide-${i + 1}-${tag}.mp3`);
      const jsonFile = join(OUT, `slide-${i + 1}-${tag}.json`);
      writeFileSync(mp3File, res.buffer);
      writeFileSync(jsonFile, JSON.stringify({
        slideId: item.slideId,
        voiceId,
        rawText: item.narrationScript,
        normalizedText: normalized,
        durationMs: res.durationMs,
        words: res.words,
      }));
      console.log(`Generated slide-${i + 1}-${tag}.mp3 (${res.buffer.length} bytes, ${res.words.length} word boundaries)`);
    }
  }
  process.exit(0);
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
