// 15-step Professional Theatre Director & Cinematic Sequence Evaluator.
// Controls character pathing, stair foot planting, rope grabbing & pulling,
// synchronized curtain opening inside the proscenium, lighting fade-in,
// camera tracking, and multi-character collision avoidance.

import { clamp, lerp, smoothstep } from './characterMotion.js';
import { getEnvironment } from './environments.js';

export const DIRECTOR_STEPS = [
  { id: 1, start: 0.0, end: 0.7, label: 'Zal va yoritish tayyorlanmoqda' },
  { id: 2, start: 0.7, end: 1.5, label: 'Personaj stuldan turmoqda' },
  { id: 3, start: 1.5, end: 3.1, label: 'Zinaga qarab yurish' },
  { id: 4, start: 3.1, end: 4.9, label: 'Zinadan sahnaga chiqish' },
  { id: 5, start: 4.9, end: 6.2, label: 'Parda ipiga yaqinlashish' },
  { id: 6, start: 6.2, end: 6.8, label: 'Qo‘lni ipga uzatish va ushlash' },
  { id: 7, start: 6.8, end: 8.1, label: 'Ipni tortib pardani ochish' },
  { id: 8, start: 8.1, end: 8.6, label: 'Ipni qo‘yib yuborish' },
  { id: 9, start: 8.6, end: 9.8, label: 'Sahna markaziga yurish' },
  { id: 10, start: 9.8, end: 10.8, label: 'Tomoshabinlarga salomlashish' },
  { id: 11, start: 10.8, end: 14.5, label: 'O‘zbekcha taqdimot va tushuntirish' },
];

export const ENTRANCE_DURATION = 14.5;
export const RETURN_DURATION = 6.2;
export const AUDIENCE_DURATION = 3.8;

const stairContact = (p, steps = 4) => {
  const c = clamp(p, 0, 1);
  return (Math.floor(c * steps) + smoothstep((c * steps) % 1)) / steps;
};

export function evaluateDirectorAt(time, venueId = 'theater', mode = 'entrance', variation = 0) {
  const env = getEnvironment(venueId);
  const { baseX, topX, floorY, stageY, steps } = env.stairs;
  const chairX = env.chairX;
  const centerX = env.centerX;
  const ropeX = env.ropeX;

  if (mode === 'audience') {
    const w = Math.sin(Math.PI * clamp(time / AUDIENCE_DURATION, 0, 1));
    return {
      x: centerX,
      y: stageY,
      facing: 1,
      action: 'listening',
      expression: 'smile',
      curtainTravel: 1,
      ropePull: 0,
      lightLevel: 1,
      speaking: false,
      applause: time > 0.5 && time < 3.2,
      cameraX: (variation % 2 ? -1 : 1) * 7 * w,
      cameraY: -8 * w,
      cameraScale: 1.12 + 0.16 * w,
      cameraAngle: 0,
      stepLabel: 'Tomoshabinlar reaksiyasi',
      shot: 'zal',
    };
  }

  if (mode === 'return') {
    const t = clamp(time, 0, RETURN_DURATION);
    // 0..1.4: wave goodbye & walk to rope/stairs; 1.4..3.2: walk to stairs top;
    // 3.2..4.8: descend stairs; 4.8..5.7: walk to chair; 5.7..6.2: sit down
    const toStairs = smoothstep((t - 0.6) / 1.4);
    const descend = clamp((t - 2.0) / 1.8, 0, 1);
    const toChair = smoothstep((t - 3.8) / 1.4);
    const sitProg = clamp((t - 5.2) / 1.0, 0, 1);

    let x = centerX;
    let y = stageY;
    let action = 'goodbye';
    let facing = -1;
    let curtainTravel = 1 - smoothstep(t / 1.2);

    if (t < 0.6) {
      action = 'goodbye';
      facing = 1;
    } else if (t < 2.0) {
      x = lerp(centerX, topX, toStairs);
      action = 'walk_left';
    } else if (t < 3.8) {
      x = lerp(topX, baseX, descend);
      y = lerp(stageY, floorY, stairContact(descend, steps));
      action = 'descend_stairs';
    } else if (t < 5.2) {
      x = lerp(baseX, chairX, toChair);
      y = floorY;
      action = 'walk_left';
    } else {
      x = chairX;
      y = floorY;
      facing = 1;
      action = sitProg > 0.78 ? 'sit' : 'sit_down';
    }

    return {
      x, y, facing, action,
      expression: 'neutral',
      curtainTravel,
      ropePull: 0,
      lightLevel: 1 - 0.25 * sitProg,
      speaking: false,
      applause: t < 0.9,
      cameraX: lerp(-2, 12, smoothstep(t / RETURN_DURATION)),
      cameraY: 2,
      cameraScale: lerp(1.22, 1.06, smoothstep(t / RETURN_DURATION)),
      cameraAngle: 0,
      stepLabel: 'Yakuniy sahna chiqishi',
      shot: t >= 2.0 && t < 3.8 ? 'zina' : 'stol',
    };
  }

  // Full 15-step Professional Entrance Sequence
  const t = clamp(time, 0, ENTRANCE_DURATION);
  const lightLevel = smoothstep(t / 1.1);
  let x = chairX;
  let y = floorY;
  let facing = 1;
  let action = 'sit';
  let expression = 'neutral';
  let curtainTravel = 0; // 0 = closed, 1 = fully open!
  let ropePull = 0;
  let speaking = false;
  let applause = false;
  let cameraX = 12;
  let cameraY = 2;
  let cameraScale = 1.12;
  let cameraAngle = 0;
  let shot = 'stol';

  if (t < 0.7) {
    // Steps 1-3: audience seated, character seated on chair, lights warm up
    action = 'sit';
    cameraX = 12;
    cameraScale = 1.12;
    shot = 'stol';
  } else if (t < 1.5) {
    // Step 4: character stands up smoothly
    action = 'stand_up';
    cameraX = lerp(12, 9, smoothstep((t - 0.7) / 0.8));
    cameraScale = 1.15;
    shot = 'stol';
  } else if (t < 3.1) {
    // Step 5: walk to stairs with foot planting
    const k = smoothstep((t - 1.5) / 1.6);
    x = lerp(chairX, baseX, k);
    y = floorY;
    action = k > 0.94 ? 'stop' : 'walk_right';
    cameraX = lerp(9, 4, k);
    cameraScale = lerp(1.15, 1.2, k);
    cameraAngle = (variation % 2 ? 1 : -1) * 4 * Math.sin(k * Math.PI);
    shot = 'kuzatuv';
  } else if (t < 4.9) {
    // Step 6: climb each stair step alternating legs
    const k = clamp((t - 3.1) / 1.8, 0, 1);
    x = lerp(baseX, topX, k);
    y = lerp(floorY, stageY, stairContact(k, steps));
    action = 'climb_stairs';
    cameraX = lerp(4, -2, k);
    cameraY = 3;
    cameraScale = 1.22;
    shot = 'zina';
  } else if (t < 6.2) {
    // Step 7: walk across stage to curtain rope
    const k = smoothstep((t - 4.9) / 1.3);
    x = lerp(topX, ropeX - 4, k);
    y = stageY;
    action = k > 0.92 ? 'stop' : 'walk_right';
    cameraX = lerp(-2, -10, k);
    cameraScale = lerp(1.22, 1.24, k);
    shot = 'kuzatuv';
  } else if (t < 6.8) {
    // Step 8: reach out and grab rope
    const k = (t - 6.2) / 0.6;
    x = ropeX - 4;
    y = stageY;
    action = k < 0.55 ? 'reach' : 'grab_rope';
    cameraX = -10;
    cameraScale = 1.26;
    shot = 'parda';
  } else if (t < 8.1) {
    // Steps 9-10: pull rope down & curtain opens symmetrically inside proscenium!
    const k = smoothstep((t - 6.8) / 1.3);
    x = lerp(ropeX - 4, ropeX - 8, k);
    y = stageY;
    action = 'pull_rope';
    curtainTravel = k;
    ropePull = Math.sin(k * Math.PI) * 0.8 + k * 0.2;
    expression = 'focused';
    cameraX = lerp(-10, -4, k);
    cameraScale = lerp(1.26, 1.16, k);
    shot = 'parda';
  } else if (t < 8.6) {
    // Step 11: release rope smoothly
    x = ropeX - 8;
    y = stageY;
    curtainTravel = 1;
    action = 'release_rope';
    cameraX = -4;
    cameraScale = 1.16;
    shot = 'sahna';
  } else if (t < 9.8) {
    // Step 12: walk to stage center
    const k = smoothstep((t - 8.6) / 1.2);
    x = lerp(ropeX - 8, centerX, k);
    y = stageY;
    facing = -1;
    action = k > 0.9 ? 'stop' : 'walk_left';
    curtainTravel = 1;
    cameraX = lerp(-4, -2, k);
    cameraScale = lerp(1.16, 1.32, k);
    shot = 'sahna';
  } else if (t < 10.8) {
    // Step 13: face audience & wave greeting
    x = centerX;
    y = stageY;
    facing = 1;
    curtainTravel = 1;
    action = t < 10.4 ? 'wave' : 'smile';
    expression = 'smile';
    applause = true;
    cameraX = -2;
    cameraY = 2;
    cameraScale = 1.36;
    shot = 'sahna';
  } else {
    // Steps 14-15: Uzbek narration + expressive hand explain/point gestures
    x = centerX;
    y = stageY;
    facing = 1;
    curtainTravel = 1;
    speaking = true;
    action = t > 12.6 ? 'explain' : 'talking';
    expression = 'smile';
    cameraX = -2;
    cameraY = 2;
    cameraScale = 1.38;
    shot = 'sahna';
  }

  const activeStep = DIRECTOR_STEPS.find(s => t >= s.start && t <= s.end) || DIRECTOR_STEPS.at(-1);

  return {
    x, y, facing, action, expression,
    curtainTravel, ropePull, lightLevel,
    speaking, applause,
    cameraX, cameraY, cameraScale, cameraAngle,
    stepLabel: activeStep.label,
    shot,
  };
}

// Multi-character waypoint & collision avoidance solver.
// Keeps minimum horizontal separation (minGap% of stage width) so characters never overlap/walk through each other.
export function resolveCharacterCollisions(actors, minGap = 11) {
  if (!Array.isArray(actors) || actors.length <= 1) return actors;
  const resolved = actors.map(a => ({ ...a }));
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < resolved.length; i++) {
      for (let j = i + 1; j < resolved.length; j++) {
        const a = resolved[i];
        const b = resolved[j];
        const dy = Math.abs((a.y ?? 61) - (b.y ?? 61));
        if (dy > 14) continue;
        const dx = (b.x ?? 50) - (a.x ?? 50);
        const dist = Math.abs(dx);
        if (dist < minGap) {
          const push = (minGap - dist) * 0.5;
          const dir = dx >= 0 ? 1 : -1;
          a.x = clamp((a.x ?? 50) - dir * push, 8, 92);
          b.x = clamp((b.x ?? 50) + dir * push, 8, 92);
        }
      }
    }
  }
  return resolved;
}
