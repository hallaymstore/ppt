// Mouth cues derived from the bundled recording in 70 ms windows.
const poses = [0, 3, 3, 3, 1, 1, 1, 1, 1, 1, 1, 2, 6, 2, 2, 0, 0, 0, 0, 2, 1, 2, 0, 3, 1, 1, 1, 3, 3, 6, 6, 3, 3, 1, 1, 2, 1, 2, 6, 2, 0, 6, 2, 1, 1, 2, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0];

export function mouthForTime(seconds) {
  const frame = Math.floor(seconds / .07);
  if (frame === 13 || frame === 36) return 4;
  if (frame >= poses.length - 2) return 5;
  return poses[frame] ?? 0;
}
