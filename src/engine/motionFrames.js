// Five authored poses per movement; one transparent atlas per character.
// Continuous placement runs at display refresh rate. Pose timing is independent
// of render FPS and can be driven by the director's travelled distance.
export const MOTION_ROWS = { walk: 0, climb: 1, descend: 2, pull: 3 };
export const MOTION_FRAME_COUNT = 5;
export const MOTION_CELL = { width: 192, height: 280 };
export const MOTION_PERIOD = { walk: 0.72, climb: 0.65, descend: 0.7, pull: 0.9 };

export function sampleMotionFrame(mode, seconds, cycle = null) {
  const position = Number.isFinite(cycle) ? cycle : Math.max(0, seconds) / (MOTION_PERIOD[mode] || 0.72);
  const phase = ((position % 1) + 1) % 1;
  const frame = Math.min(4, Math.floor(phase * MOTION_FRAME_COUNT));
  return { row: MOTION_ROWS[mode] ?? 0, frame, phase };
}

// Weight transfer starts after the lifted foot clears the riser, then holds
// briefly on the tread. Both the route and pose sampler use this same phase.
export function stairProgress(progress, steps = 4) {
  const p = Math.max(0, Math.min(1, progress));
  if (p === 1) return 1;
  const step = p * steps;
  const u = Math.max(0, Math.min(1, ((step % 1) - 0.32) / 0.54));
  return (Math.floor(step) + u * u * (3 - 2 * u)) / steps;
}
