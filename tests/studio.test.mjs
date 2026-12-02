import assert from 'node:assert/strict';
import { execSync, spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

import {
  CHARACTER_ACTIONS,
  RIG_METRICS,
  blendPoses,
  createPoseState,
  evaluateTargetPose,
  getRigAssetUrls,
  solveTwoBoneIK,
} from '../src/engine/characterMotion.js';
import { ENVIRONMENTS } from '../src/engine/environments.js';
import {
  ENTRANCE_DURATION,
  RETURN_DURATION,
  evaluateDirectorAt,
  resolveCharacterCollisions,
} from '../src/engine/theatreDirector.js';
import { normalizeUzbekForTTS } from '../src/engine/uzbekNormalizer.js';
import { buildSubtitleCues, buildVisemeTimeline, visemeAtTime } from '../src/engine/lipSync.js';
import { createDefaultTimeline, evaluateTimelineAt, splitClipAt } from '../src/engine/timelineModel.js';
import { DEFAULT_SCRATCH_PROGRAM, runScratchProgram } from '../src/engine/scratchRuntime.js';
import { ASSET_CATEGORIES, BUILTIN_ASSETS } from '../src/engine/assetCatalog.js';

const ROOT = process.cwd();

test('Original 59 graphical & model assets preserve exact SHA-256 manifest', () => {
  const out = execSync('node tools/verify-assets.mjs', { encoding: 'utf8' });
  assert.match(out, /59 verified, 0 failed/);
});

test('All 4 characters have modular rig textures on disk and 31 valid motion clips', () => {
  for (const char of ['Laylo', 'Zebo', 'Aziz', 'Jasur']) {
    assert.ok(RIG_METRICS[char]);
    const urls = getRigAssetUrls(char);
    for (const [part, url] of Object.entries(urls)) {
      const diskPath = join(ROOT, 'public', url.replace(/^\//, ''));
      assert.ok(existsSync(diskPath), `Missing rig texture for ${char}.${part}: ${diskPath}`);
    }
  }
  const basePose = createPoseState();
  for (const action of CHARACTER_ACTIONS) {
    const p = evaluateTargetPose(action, 0.65, 1.2, { speaking: action === 'talking', viseme: 2 });
    blendPoses(basePose, p, 0.016);
    assert.ok(Number.isFinite(basePose.bodyY));
    assert.ok(Number.isFinite(basePose.upperArmR));
  }
  const ik = solveTwoBoneIK(0, 0, 30, -15, 26, 26, 1);
  assert.ok(Number.isFinite(ik.upperAngle) && Number.isFinite(ik.lowerRelAngle));
});

test('All 10 interactive environments exist on disk and 15-step Theatre Director transitions smoothly', () => {
  const venueIds = Object.keys(ENVIRONMENTS);
  assert.equal(venueIds.length, 10);
  for (const id of venueIds) {
    const env = ENVIRONMENTS[id];
    const disk = join(ROOT, 'public', env.backdrop.replace(/^\//, ''));
    assert.ok(existsSync(disk), `Missing backdrop for ${id}: ${disk}`);
    assert.ok(env.proscenium && env.stairs && env.cameraPresets);
  }

  // Verify entrance sequence visits sit -> stand_up -> walk -> climb -> rope -> pull -> wave -> talking
  const actionsSeen = new Set();
  for (let t = 0; t <= ENTRANCE_DURATION; t += 0.25) {
    const step = evaluateDirectorAt(t, 'theater', 'entrance', 0);
    actionsSeen.add(step.action);
    assert.ok(step.curtainTravel >= 0 && step.curtainTravel <= 1);
  }
  for (const expected of ['sit', 'stand_up', 'walk_right', 'climb_stairs', 'reach', 'grab_rope', 'pull_rope', 'release_rope', 'walk_left', 'wave', 'talking']) {
    assert.ok(actionsSeen.has(expected), `Missing director phase action: ${expected}`);
  }

  // Verify return sequence
  const retEnd = evaluateDirectorAt(RETURN_DURATION, 'theater', 'return', 0);
  assert.equal(retEnd.action, 'sit');

  // Verify multi-character collision resolution separates overlapping actors
  const separated = resolveCharacterCollisions([
    { id: 'a', x: 50, y: 61 },
    { id: 'b', x: 52, y: 61 },
  ], 11);
  assert.ok(Math.abs(separated[0].x - separated[1].x) >= 10.9);
});

test('Uzbek TTS normalizer, lip-sync visemes, and 16 pre-generated slide audio files', () => {
  const norm = normalizeUzbekForTTS('2026-yil QQS 12% va YaIM 48,3 mlrd $');
  assert.match(norm, /qo‘shilgan qiymat solig‘i/);
  assert.match(norm, /yalpi ichki mahsulot/);
  assert.match(norm, /foiz/);
  assert.match(norm, /Amerika Qo‘shma Shtatlari dollari/);

  const words = [
    { text: 'Assalomu', offsetMs: 100, durationMs: 400 },
    { text: 'alaykum', offsetMs: 550, durationMs: 450 },
  ];
  const tl = buildVisemeTimeline(words, 'Assalomu alaykum', 1200);
  assert.ok(tl.length > 5);
  assert.ok(visemeAtTime(tl, 200) > 0);
  assert.equal(visemeAtTime(tl, 1150), 0);
  const subs = buildSubtitleCues('Assalomu alaykum.', words, 1200);
  assert.equal(subs.length, 1);

  for (let i = 1; i <= 8; i++) {
    for (const voice of ['madina', 'sardor']) {
      const mp3 = join(ROOT, 'public', 'assets', 'narration', `slide-${i}-${voice}.mp3`);
      const meta = join(ROOT, 'public', 'assets', 'narration', `slide-${i}-${voice}.json`);
      assert.ok(existsSync(mp3), `Missing ${mp3}`);
      assert.ok(existsSync(meta), `Missing ${meta}`);
      const parsed = JSON.parse(readFileSync(meta, 'utf8'));
      assert.ok(Array.isArray(parsed.words) && parsed.words.length > 10);
    }
  }
});

test('Timeline model split/eval and Scratch async runtime execute cleanly', async () => {
  const tl = createDefaultTimeline();
  const split = splitClipAt(tl.clips, 'tl-1', 5.0);
  assert.equal(split.length, tl.clips.length + 1);
  const snap = evaluateTimelineAt(tl, 7.5);
  assert.ok(snap.activeClips.length >= 3);
  assert.ok(snap.state.curtainTravel > 0);

  const events = [];
  const vars = await runScratchProgram(
    [
      { id: '1', type: 'set_variable', params: { name: 'score', value: 5 } },
      { id: '2', type: 'change_variable', params: { name: 'score', delta: 3 } },
      {
        id: '3',
        type: 'if_variable_gt',
        params: { varName: 'score', value: 5 },
        children: [{ id: '4', type: 'open_curtain', params: {} }],
      },
    ],
    {
      setCurtainTravel: (v) => events.push(`curtain:${v}`),
    },
    {}
  );
  assert.equal(vars.score, 8);
  assert.deepEqual(events, ['curtain:1']);
  assert.ok(DEFAULT_SCRATCH_PROGRAM.length >= 10);
  assert.equal(ASSET_CATEGORIES.length, 27); // 'Barchasi' + 26 categories
  assert.ok(BUILTIN_ASSETS.length >= 30);
});

test('Production server.mjs serves built app and /api/tts/status + /api/tts cache', async () => {
  const port = 14921;
  const child = spawn('node', ['server.mjs'], {
    cwd: ROOT,
    env: { ...process.env, PORT: String(port) },
    stdio: 'ignore',
  });
  try {
    // Wait until server is ready
    let ready = false;
    for (let i = 0; i < 20; i++) {
      try {
        const r = await fetch(`http://127.0.0.1:${port}/api/tts/status`);
        if (r.ok) {
          const data = await r.json();
          assert.equal(data.ok, true);
          assert.ok(data.voices.includes('uz-UZ-MadinaNeural'));
          assert.ok(data.voices.includes('uz-UZ-SardorNeural'));
          ready = true;
          break;
        }
      } catch {
        await new Promise(r => setTimeout(r, 150));
      }
    }
    assert.ok(ready, 'Server did not respond in time');

    const htmlRes = await fetch(`http://127.0.0.1:${port}/`);
    assert.equal(htmlRes.status, 200);
    const html = await htmlRes.text();
    assert.match(html, /Hallaym|Fiscal/i);

    const tts1 = await fetch(`http://127.0.0.1:${port}/api/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Salom, bu test.', voiceId: 'uz-UZ-SardorNeural' }),
    });
    assert.equal(tts1.status, 200);
    const tdata1 = await tts1.json();
    assert.ok(tdata1.audioUrl && tdata1.cacheKey);

    const tts2 = await fetch(`http://127.0.0.1:${port}/api/tts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Salom, bu test.', voiceId: 'uz-UZ-SardorNeural' }),
    });
    const tdata2 = await tts2.json();
    assert.equal(tdata2.cached, true);
  } finally {
    child.kill('SIGTERM');
  }
});
