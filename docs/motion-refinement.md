# Motion refinement — 2026-12-02

Based on Antigravity commit 613b4cd. Keeps its editor, Scratch, Timeline, TTS,
all ten environments and all 59 original protected assets unchanged.

Four transparent 960×1120 WebP atlases in public/assets/motion-v3, under 1.5 MB
combined. Each atlas has five walk, five climb, five front-left descent and five
backward rope-pull poses (80 poses total). Raster poses plus continuous placement;
these are not new 3D rigs or Rive files. Rendering at 30/60 Hz does not mean 60
independent pictures per second.

Images generated with the built-in image generator from the existing character
references. Prompt: preserve face, clothing, proportions; exact 5-column/4-row
transparent sheet; rightward walk contact/down/pass/lift/opposite contact; climb
prepare/knee-lift/high-lift/plant/transfer; front-left descent with face visible;
both hands grip invisible rope at chest height while stepping backward left,
brace/lean/lift/back-step/transfer. No text, scenery or props.
The packing script tools/build-motion-atlases.py uses common scale and baseline.

Playback fixes: action-local clocks; deterministic pause and scrubbing; stair
weight transfer synchronized with pose phase; single atlas tile instead of
whole-body ghosting; no thin-card turns; backward walking during curtain pulls;
longer opening/closing; connected stage rope; cleared stale character textures;
narration extends entrance duration; mute pauses audio.

Harakatlar opens an accessible Motion Lab with all four characters, four motions,
0.25–1× speed, pause, replay, frame stepping and timeline scrubbing.

Validation: production build; 59-asset integrity check; five motion regression
tests and five existing local studio tests. The separate original server test
calls an external TTS service, so network availability affects that check.
