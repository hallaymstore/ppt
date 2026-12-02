import { MOTION_CELL, sampleMotionFrame } from './motionFrames.js';

// 60 FPS Modular Character Motion Engine for Laylo, Zebo, Aziz, and Jasur.
// Combines hierarchical bone transforms, two-bone analytical IK, foot planting,
// smooth exponential pose blending, secondary spring motion, eye blink/tracking,
// and viseme mouth rendering using non-destructive copies of original art.

export const CHARACTER_ACTIONS = [
  'idle',
  'sit',
  'stand_up',
  'sit_down',
  'walk_forward',
  'walk_backward',
  'walk_left',
  'walk_right',
  'run',
  'stop',
  'turn_left',
  'turn_right',
  'climb_stairs',
  'descend_stairs',
  'reach',
  'grab_rope',
  'pull_rope',
  'release_rope',
  'point_left',
  'point_right',
  'point_up',
  'explain',
  'wave',
  'bow',
  'clap',
  'smile',
  'surprise',
  'thinking',
  'talking',
  'listening',
  'goodbye',
];

export const CHARACTER_EXPRESSIONS = ['neutral', 'smile', 'surprise', 'thinking', 'happy', 'focused'];

export const ACTION_LABELS_UZ = {
  idle: 'Tinch turish (Nafas)',
  sit: 'Stulda o‘tirish',
  stand_up: 'Stuldan turish',
  sit_down: 'Qayta o‘tirish',
  walk_forward: 'Oldinga yurish',
  walk_backward: 'Orqaga yurish',
  walk_left: 'Chapga yurish',
  walk_right: 'O‘ngga yurish',
  run: 'Yugurish',
  stop: 'To‘xtash (Sekinlashish)',
  turn_left: 'Chapga burilish',
  turn_right: 'O‘ngga burilish',
  climb_stairs: 'Zinadan chiqish',
  descend_stairs: 'Zinadan tushish',
  reach: 'Qo‘l uzatish',
  grab_rope: 'Ipni ushlash',
  pull_rope: 'Ipni tortish',
  release_rope: 'Ipni qo‘yish',
  point_left: 'Chapga ishora',
  point_right: 'O‘ngga ishora',
  point_up: 'Yuqoriga ishora',
  explain: 'Qo‘l bilan tushuntirish',
  wave: 'Salomlashish',
  bow: 'Ta’zim qilish',
  clap: 'Qarsak chalish',
  smile: 'Tabassum',
  surprise: 'Ajablanish',
  thinking: 'O‘ylanish',
  talking: 'Gapirish',
  listening: 'Tinglash',
  goodbye: 'Xayrlashish',
};

export const RIG_METRICS = {
  Laylo: {
    width: 176, height: 256, anchor: [88, 248],
    neck: [88, 118], headCenter: [88, 72],
    shoulderL: [58, 126], elbowL: [52, 148], wristL: [50, 174],
    shoulderR: [116, 126], elbowR: [122, 148], wristR: [124, 174],
    hipL: [72, 186], kneeL: [66, 214], ankleL: [62, 234],
    hipR: [102, 186], kneeR: [108, 214], ankleR: [112, 234],
    mouth: [87, 104, 34, 20],
    eyeL: [68, 76, 32, 28], eyeR: [106, 76, 32, 28],
    hairL: [40, 44], hairR: [134, 44],
    hasTwinTails: true,
    voiceDefault: 'uz-UZ-MadinaNeural',
  },
  Zebo: {
    width: 150, height: 210, anchor: [75, 204],
    neck: [75, 70], headCenter: [75, 40],
    shoulderL: [52, 78], elbowL: [46, 102], wristL: [46, 128],
    shoulderR: [98, 78], elbowR: [104, 102], wristR: [104, 128],
    hipL: [64, 138], kneeL: [64, 168], ankleL: [63, 190],
    hipR: [86, 138], kneeR: [86, 168], ankleR: [87, 190],
    mouth: [75, 56, 34, 16],
    eyeL: [60, 37, 24, 18], eyeR: [90, 37, 24, 18],
    hairTop: [75, 18],
    voiceDefault: 'uz-UZ-MadinaNeural',
  },
  Aziz: {
    width: 150, height: 210, anchor: [75, 204],
    neck: [75, 70], headCenter: [75, 40],
    shoulderL: [52, 78], elbowL: [46, 102], wristL: [46, 128],
    shoulderR: [98, 78], elbowR: [104, 102], wristR: [104, 128],
    hipL: [64, 138], kneeL: [64, 168], ankleL: [63, 190],
    hipR: [86, 138], kneeR: [86, 168], ankleR: [87, 190],
    mouth: [75, 56, 34, 16],
    eyeL: [60, 37, 24, 18], eyeR: [90, 37, 24, 18],
    hairTop: [75, 18],
    voiceDefault: 'uz-UZ-SardorNeural',
  },
  Jasur: {
    width: 150, height: 210, anchor: [75, 204],
    neck: [75, 70], headCenter: [75, 40],
    shoulderL: [52, 78], elbowL: [46, 102], wristL: [46, 128],
    shoulderR: [98, 78], elbowR: [104, 102], wristR: [104, 128],
    hipL: [64, 138], kneeL: [64, 168], ankleL: [63, 190],
    hipR: [86, 138], kneeR: [86, 168], ankleR: [87, 190],
    mouth: [75, 56, 34, 16],
    eyeL: [60, 37, 24, 18], eyeR: [90, 37, 24, 18],
    hairTop: [75, 18],
    voiceDefault: 'uz-UZ-SardorNeural',
  },
};

export const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (t) => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};

// Two-bone analytical inverse kinematics solver.
// Given root (rx,ry), target (tx,ty), bone lengths L1, L2, and bend direction (+1 or -1),
// returns upper angle and lower relative angle in radians relative to straight down (+Y).
export function solveTwoBoneIK(rx, ry, tx, ty, L1, L2, bend = 1) {
  const dx = tx - rx;
  const dy = ty - ry;
  const dist = clamp(Math.hypot(dx, dy), Math.abs(L1 - L2) + 0.5, L1 + L2 - 0.5);
  const baseAngle = Math.atan2(-dx, dy); // 0 = straight down (+Y)
  const cosUpper = clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1);
  const cosKnee = clamp((L1 * L1 + L2 * L2 - dist * dist) / (2 * L1 * L2), -1, 1);
  const upperOffset = Math.acos(cosUpper) * bend;
  const kneeInterior = Math.acos(cosKnee);
  const upperAngle = baseAngle + upperOffset;
  const lowerRelAngle = (Math.PI - kneeInterior) * -bend;
  return { upperAngle, lowerRelAngle };
}

export function createPoseState() {
  return {
    bodyX: 0,
    bodyY: 0,
    bodyRot: 0,
    scaleX: 1,
    scaleY: 1,
    headRot: 0,
    headX: 0,
    headY: 0,
    upperArmL: 0.06,
    forearmL: 0.05,
    upperArmR: -0.06,
    forearmR: -0.05,
    thighL: 0.02,
    shinL: 0,
    footL: 0,
    thighR: -0.02,
    shinR: 0,
    footR: 0,
    hairLag: 0,
    hairVel: 0,
    blink: 0,
    gazeX: 0,
    gazeY: 0,
    browLift: 0,
    viseme: 0,
    spriteBlend: 0, // 0 = modular skeletal rig, 1 = hybrid sprite frame
    spriteMode: 'idle',
  };
}

export function evaluateTargetPose(action, t, duration = 1, options = {}) {
  const p = createPoseState();
  const breath = Math.sin(t * 2.4);
  const sway = Math.sin(t * 1.15);
  const prog = duration > 0 ? clamp(t / duration, 0, 1) : 0;
  const expr = options.expression || 'neutral';
  const lookTarget = options.lookTarget || null; // { dx, dy } normalized -1..1
  const pointTarget = options.pointTarget || null; // { dx, dy } relative to character

  p.bodyY = breath * 1.4;
  p.bodyRot = sway * 0.015;
  p.headRot = -sway * 0.02 + Math.sin(t * 1.7) * 0.025;
  p.upperArmL = 0.07 + breath * 0.025;
  p.upperArmR = -0.07 - breath * 0.025;

  if (lookTarget) {
    p.gazeX = clamp(lookTarget.dx * 3.5, -3.5, 3.5);
    p.gazeY = clamp(lookTarget.dy * 2.5, -2.5, 2.5);
    p.headRot += clamp(lookTarget.dx * 0.12, -0.18, 0.18);
  }

  // Facial expression overrides
  if (expr === 'smile' || expr === 'happy') {
    p.viseme = 1;
    p.browLift = -1.5;
  } else if (expr === 'surprise') {
    p.viseme = 3;
    p.browLift = -3.5;
  } else if (expr === 'thinking') {
    p.browLift = 1.2;
    p.headRot += 0.09;
    p.gazeX = 2.2;
    p.gazeY = -1.5;
  }

  switch (action) {
    case 'sit': {
      p.spriteMode = 'sit';
      p.spriteBlend = 1;
      p.bodyY = 2 + breath * 1.1;
      p.headRot = Math.sin(t * 1.2) * 0.03;
      break;
    }
    case 'stand_up': {
      const s = smoothstep(prog);
      if (s < 0.45) {
        p.spriteMode = s < 0.2 ? 'sit' : 'rise';
        p.spriteBlend = 1;
        p.bodyY = lerp(4, -3, s / 0.45);
        p.bodyRot = lerp(0.05, 0.12, s / 0.45);
      } else {
        const k = (s - 0.45) / 0.55;
        p.spriteBlend = 1 - smoothstep(k);
        p.spriteMode = 'rise';
        p.bodyY = lerp(18, 0, smoothstep(k));
        p.thighL = lerp(-0.28, 0.02, k);
        p.thighR = lerp(0.28, -0.02, k);
        p.shinL = lerp(0.45, 0, k);
        p.shinR = lerp(-0.45, 0, k);
        p.bodyRot = lerp(0.14, 0, smoothstep(k));
      }
      break;
    }
    case 'sit_down': {
      const s = smoothstep(prog);
      if (s > 0.55) {
        p.spriteMode = s > 0.8 ? 'sit' : 'rise';
        p.spriteBlend = 1;
        p.bodyY = lerp(-2, 2, (s - 0.55) / 0.45);
      } else {
        const k = s / 0.55;
        p.spriteBlend = smoothstep(k);
        p.spriteMode = 'rise';
        p.bodyY = lerp(0, 18, k);
        p.bodyRot = lerp(0, 0.12, k);
      }
      break;
    }
    case 'walk_left':
    case 'walk_right': {
      p.spriteMode = 'walk';
      p.spriteBlend = 1;
      const cycle = t * 5.6;
      const bounce = Math.abs(Math.sin(cycle)) * 3.8;
      p.bodyY = -bounce;
      p.bodyRot = Math.sin(cycle) * 0.045;
      p.headRot = -Math.sin(cycle) * 0.03;
      break;
    }
    case 'run': {
      p.spriteMode = 'walk';
      p.spriteBlend = 1;
      const cycle = t * 9.5;
      p.bodyY = -Math.abs(Math.sin(cycle)) * 7.5;
      p.bodyRot = 0.12 + Math.sin(cycle) * 0.07;
      p.headRot = -0.08;
      break;
    }
    case 'walk_forward':
    case 'walk_backward': {
      const dir = action === 'walk_backward' ? -1 : 1;
      const phase = t * 6.4 * dir;
      const s = Math.sin(phase);
      const c = Math.cos(phase);
      p.bodyY = -Math.abs(s) * 3.5;
      p.bodyRot = s * 0.04;
      p.headRot = -s * 0.03;
      // Articulated legs with knee lift & foot planting
      p.thighL = s * 0.32;
      p.shinL = Math.max(0, -c) * 0.42;
      p.footL = -p.thighL - p.shinL * 0.6;
      p.thighR = -s * 0.32;
      p.shinR = Math.max(0, c) * -0.42;
      p.footR = -p.thighR - p.shinR * 0.6;
      // Counter-swing arms
      p.upperArmL = -s * 0.34 + 0.08;
      p.forearmL = Math.max(0, -s) * 0.35;
      p.upperArmR = s * 0.34 - 0.08;
      p.forearmR = -Math.max(0, s) * 0.35;
      break;
    }
    case 'stop': {
      const s = smoothstep(prog);
      const damp = (1 - s) * Math.sin(t * 7);
      p.bodyRot = damp * 0.07;
      p.bodyY = (1 - s) * -2;
      p.upperArmL = 0.12 - damp * 0.18;
      p.upperArmR = -0.12 + damp * 0.18;
      break;
    }
    case 'turn_left':
    case 'turn_right': {
      const s = smoothstep(prog);
      const sign = action === 'turn_left' ? -1 : 1;
      // Switch view at mid-turn without flattening the portrait into a thin card.
      p.scaleX = s < 0.5 ? 1 : -1;
      p.headRot = sign * Math.sin(s * Math.PI) * 0.18;
      break;
    }
    case 'climb_stairs': {
      p.spriteMode = 'climb';
      p.spriteBlend = 1;
      const cycle = t * 6.5;
      p.bodyY = -Math.abs(Math.sin(cycle)) * 4.5;
      p.bodyRot = 0.08 + Math.sin(cycle) * 0.04;
      break;
    }
    case 'descend_stairs': {
      p.spriteMode = 'descend';
      p.spriteBlend = 1;
      const cycle = t * 6.0;
      p.bodyY = -Math.abs(Math.sin(cycle)) * 3.5;
      p.bodyRot = -0.05 + Math.sin(cycle) * 0.035;
      break;
    }
    case 'reach':
    case 'grab_rope': {
      const s = action === 'grab_rope' ? 1 : smoothstep(prog);
      p.bodyRot = lerp(0, 0.14, s);
      p.headRot = lerp(0, -0.12, s);
      p.upperArmR = lerp(-0.1, -1.55, s);
      p.forearmR = lerp(0, -0.45, s);
      p.upperArmL = lerp(0.1, -0.85, s);
      p.forearmL = lerp(0, -0.55, s);
      if (action === 'grab_rope') {
        p.spriteMode = 'pull';
        p.spriteBlend = 0.72;
      }
      break;
    }
    case 'pull_rope': {
      p.spriteMode = 'pull';
      p.spriteBlend = 1;
      const tug = Math.sin(t * 7.5);
      p.bodyRot = -0.11 + tug * 0.06;
      p.bodyY = Math.abs(tug) * 3.2;
      p.headRot = 0.08 - tug * 0.04;
      break;
    }
    case 'release_rope': {
      const s = smoothstep(prog);
      p.spriteMode = 'pull';
      p.spriteBlend = 1 - s;
      p.bodyRot = lerp(-0.1, 0, s);
      p.upperArmR = lerp(-1.2, -0.07, s);
      p.upperArmL = lerp(-0.8, 0.07, s);
      break;
    }
    case 'point_left': {
      const ik = solveTwoBoneIK(0, 0, -44, -10, 26, 26, -1);
      p.upperArmL = ik.upperAngle;
      p.forearmL = ik.lowerRelAngle;
      p.upperArmR = -0.14;
      p.headRot = -0.14;
      p.gazeX = -2.5;
      p.bodyRot = -0.05;
      break;
    }
    case 'point_right': {
      const targetDx = pointTarget ? clamp(pointTarget.dx * 46, 18, 52) : 44;
      const targetDy = pointTarget ? clamp(pointTarget.dy * 42, -38, 18) : -12;
      const ik = solveTwoBoneIK(0, 0, targetDx, targetDy, 26, 26, 1);
      p.upperArmR = ik.upperAngle;
      p.forearmR = ik.lowerRelAngle;
      p.upperArmL = 0.14;
      p.headRot = 0.14;
      p.gazeX = 2.5;
      p.bodyRot = 0.05;
      break;
    }
    case 'point_up': {
      const ik = solveTwoBoneIK(0, 0, 22, -46, 26, 26, 1);
      p.upperArmR = ik.upperAngle;
      p.forearmR = ik.lowerRelAngle;
      p.headRot = -0.08;
      p.gazeY = -2.5;
      p.browLift = -2;
      break;
    }
    case 'explain': {
      const g1 = Math.sin(t * 4.2);
      const g2 = Math.cos(t * 3.1);
      p.upperArmL = 0.55 + g1 * 0.25;
      p.forearmL = 0.65 + g2 * 0.28;
      p.upperArmR = -0.62 + g2 * 0.28;
      p.forearmR = -0.72 - g1 * 0.25;
      p.headRot = g1 * 0.07;
      p.bodyRot = g2 * 0.035;
      p.bodyY = Math.sin(t * 3.6) * 1.8;
      p.viseme = options.viseme ?? 1;
      break;
    }
    case 'wave':
    case 'goodbye': {
      const w = Math.sin(t * 8.2);
      p.upperArmR = -2.15 + w * 0.18;
      p.forearmR = -0.45 + Math.sin(t * 8.2 - 0.6) * 0.42;
      p.upperArmL = 0.16;
      p.headRot = 0.08 + Math.sin(t * 2.5) * 0.04;
      p.viseme = 1;
      if (action === 'goodbye') {
        p.bodyRot = 0.06 * Math.sin(prog * Math.PI);
      }
      break;
    }
    case 'bow': {
      const s = Math.sin(clamp(prog, 0, 1) * Math.PI);
      p.bodyRot = 0.26 * s;
      p.bodyY = 6 * s;
      p.headRot = 0.15 * s;
      p.upperArmL = 0.2 * s;
      p.upperArmR = -0.2 * s;
      p.viseme = 1;
      break;
    }
    case 'clap': {
      const c = Math.abs(Math.sin(t * 9.5));
      p.upperArmL = 0.72 - c * 0.22;
      p.forearmL = 0.95 - c * 0.35;
      p.upperArmR = -0.72 + c * 0.22;
      p.forearmR = -0.95 + c * 0.35;
      p.bodyY = -c * 2.5;
      p.viseme = 1;
      p.headRot = Math.sin(t * 4.5) * 0.05;
      break;
    }
    case 'smile': {
      p.viseme = 1;
      p.browLift = -1.5;
      p.headRot = 0.04;
      break;
    }
    case 'surprise': {
      p.viseme = 3;
      p.browLift = -3.8;
      p.upperArmL = 0.45;
      p.forearmL = 0.75;
      p.upperArmR = -0.45;
      p.forearmR = -0.75;
      p.bodyY = -3;
      break;
    }
    case 'thinking': {
      p.upperArmR = -0.95;
      p.forearmR = -1.45;
      p.headRot = 0.11;
      p.gazeX = 2.4;
      p.gazeY = -1.8;
      p.browLift = 1.4;
      break;
    }
    case 'talking': {
      const g = Math.sin(t * 3.8);
      p.upperArmL = 0.38 + g * 0.16;
      p.forearmL = 0.45 + Math.cos(t * 4.4) * 0.22;
      p.upperArmR = -0.42 - g * 0.18;
      p.forearmR = -0.52 - Math.sin(t * 3.2) * 0.22;
      p.headRot = Math.sin(t * 2.7) * 0.06;
      p.viseme = options.viseme ?? 2;
      break;
    }
    case 'listening': {
      const nod = Math.max(0, Math.sin(t * 2.2)) * 0.07;
      p.headRot = 0.06 + nod;
      p.bodyRot = 0.02;
      p.gazeX = lookTarget ? clamp(lookTarget.dx * 3, -3, 3) : -2.0;
      p.viseme = 1;
      break;
    }
    default:
      break;
  }

  // Automatic natural eye blink every ~3.4 seconds
  const blinkCycle = t % 3.4;
  if (blinkCycle > 3.22) {
    const bp = (blinkCycle - 3.22) / 0.18;
    p.blink = Math.sin(bp * Math.PI);
  }
  if (expr === 'happy') {
    p.blink = Math.max(p.blink, 0.85);
  }
  if (options.viseme !== undefined && options.speaking) {
    p.viseme = options.viseme;
  }

  return p;
}

export function blendPoses(current, target, dt, speed = 14) {
  const k = 1 - Math.exp(-speed * Math.min(dt, 0.1));
  const keys = [
    'bodyX', 'bodyY', 'bodyRot', 'scaleY',
    'headRot', 'headX', 'headY',
    'upperArmL', 'forearmL', 'upperArmR', 'forearmR',
    'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR',
    'blink', 'gazeX', 'gazeY', 'browLift', 'spriteBlend',
  ];
  for (const key of keys) {
    current[key] = lerp(current[key], target[key], k);
  }
  current.scaleX = target.scaleX;
  // Secondary spring physics for hair lag proportional to horizontal + rotational motion
  const force = -current.bodyRot * 18 - (target.bodyY - current.bodyY) * 0.8;
  current.hairVel = (current.hairVel + (force - current.hairLag * 42) * dt) * Math.exp(-6.5 * dt);
  current.hairLag = clamp(current.hairLag + current.hairVel * dt, -0.35, 0.35);
  current.viseme = target.viseme;
  current.spriteMode = target.spriteMode;
}

function drawPart(ctx, img, pivotX, pivotY, angle, drawX, drawY, sx = 1, sy = 1) {
  if (!img) return;
  ctx.save();
  ctx.translate(pivotX, pivotY);
  if (angle) ctx.rotate(angle);
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  ctx.drawImage(img, drawX, drawY);
  ctx.restore();
}

export function getRigAssetUrls(character) {
  const key = character.toLowerCase();
  const base = `/assets/rig/${key}`;
  const urls = [
    'head', 'torso', 'upper_arm_L', 'forearm_L', 'upper_arm_R', 'forearm_R',
    'thigh_L', 'shin_L', 'foot_L', 'thigh_R', 'shin_R', 'foot_R',
    'mouth_visemes', 'eyelid_L', 'eyelid_R',
    'pose_sit', 'pose_rise', 'pose_walk_0', 'pose_walk_1', 'pose_walk_2', 'pose_walk_3',
    'pose_climb_0', 'pose_climb_1', 'pose_descend_0', 'pose_descend_1', 'pose_pull_0',
  ];
  if (key === 'laylo') {
    urls.push('hair_L', 'hair_R', 'pose_climb_2', 'pose_climb_3', 'pose_descend_2', 'pose_descend_3', 'pose_pull_1', 'pose_pull_2', 'pose_pull_3');
  } else {
    urls.push('hair_top', 'pose_idle', 'pose_happy');
  }
  return { ...Object.fromEntries(urls.map(name => [name, `${base}/${name}.webp`])), motion_atlas: `/assets/motion-v3/${key}.webp` };
}

export function drawRiggedCharacter(ctx, canvasW, canvasH, character, pose, textures, time, facing = 1, shadow = true, motionCycle = null) {
  const m = RIG_METRICS[character] || RIG_METRICS.Laylo;
  ctx.clearRect(0, 0, canvasW, canvasH);

  const scale = Math.min(canvasW / m.width, canvasH / m.height) * 0.94;
  const originX = canvasW * 0.5;
  const originY = canvasH * 0.96;

  // Ground contact shadow (planted cleanly at foot anchor!)
  if (shadow) {
    ctx.save();
    ctx.fillStyle = 'rgba(12, 4, 24, 0.36)';
    ctx.beginPath();
    ctx.ellipse(originX, originY - 2 * scale, m.width * 0.26 * scale, 5.5 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(originX, originY);
  ctx.scale(scale * facing * pose.scaleX, scale * pose.scaleY);
  ctx.translate(-m.anchor[0] + pose.bodyX, -m.anchor[1] + pose.bodyY);

  // Authored in-betweens keep faces and silhouettes crisp: never dissolve
  // two full bodies over each other. The stage supplies phase for foot contact.
  if (pose.spriteBlend > 0.55 && textures.motion_atlas && ['walk', 'climb', 'descend', 'pull'].includes(pose.spriteMode)) {
    const { row, frame } = sampleMotionFrame(pose.spriteMode, time, motionCycle);
    ctx.drawImage(textures.motion_atlas,
      frame * MOTION_CELL.width, row * MOTION_CELL.height, MOTION_CELL.width, MOTION_CELL.height,
      0, 0, m.width, m.height);
    ctx.restore();
    return;
  }

  // Hybrid sprite mode (smooth cross-dissolved side walk, climb, descend, pull, sit)
  if (pose.spriteBlend > 0.55) {
    let imgA = null;
    let imgB = null;
    let blendAlpha = 0;

    if (pose.spriteMode === 'sit') {
      imgA = textures.pose_sit;
    } else if (pose.spriteMode === 'rise') {
      imgA = textures.pose_rise;
    } else if (pose.spriteMode === 'pull') {
      const seq = character === 'Laylo'
        ? [textures.pose_pull_0, textures.pose_pull_1, textures.pose_pull_2, textures.pose_pull_3]
        : [textures.pose_pull_0];
      const f = (time * 6) % seq.length;
      imgA = seq[Math.floor(f)];
      imgB = seq[(Math.floor(f) + 1) % seq.length];
      blendAlpha = smoothstep(f % 1);
    } else if (pose.spriteMode === 'climb') {
      const seq = character === 'Laylo'
        ? [textures.pose_climb_0, textures.pose_climb_1, textures.pose_climb_2, textures.pose_climb_3]
        : [textures.pose_climb_0, textures.pose_climb_1];
      const f = (time * 5.2) % seq.length;
      imgA = seq[Math.floor(f)];
      imgB = seq[(Math.floor(f) + 1) % seq.length];
      blendAlpha = smoothstep(f % 1);
    } else if (pose.spriteMode === 'descend') {
      const seq = character === 'Laylo'
        ? [textures.pose_descend_0, textures.pose_descend_1, textures.pose_descend_2, textures.pose_descend_3]
        : [textures.pose_descend_0, textures.pose_descend_1];
      const f = (time * 5.0) % seq.length;
      imgA = seq[Math.floor(f)];
      imgB = seq[(Math.floor(f) + 1) % seq.length];
      blendAlpha = smoothstep(f % 1);
    } else {
      const seq = [textures.pose_walk_0, textures.pose_walk_1, textures.pose_walk_2, textures.pose_walk_3];
      const f = (time * 6.8) % seq.length;
      imgA = seq[Math.floor(f)];
      imgB = seq[(Math.floor(f) + 1) % seq.length];
      blendAlpha = smoothstep(f % 1);
    }

    ctx.save();
    ctx.translate(m.anchor[0], m.anchor[1]);
    ctx.rotate(pose.bodyRot);
    ctx.translate(-m.anchor[0], -m.anchor[1]);
    if (imgA) {
      ctx.globalAlpha = 1;
      ctx.drawImage(imgB && blendAlpha >= 0.5 ? imgB : imgA, 0, 0, m.width, m.height);
    }
    ctx.restore();
    ctx.restore();
    return;
  }

  // Full modular skeletal puppet rig rendering!
  const hipMidX = (m.hipL[0] + m.hipR[0]) * 0.5;
  const hipMidY = (m.hipL[1] + m.hipR[1]) * 0.5;

  // Pivot around pelvis for natural weight shift
  ctx.translate(hipMidX, hipMidY);
  ctx.rotate(pose.bodyRot * 0.35);
  ctx.translate(-hipMidX, -hipMidY);

  const isLaylo = character === 'Laylo';
  const drawLimb = (side) => {
    const isL = side === 'L';
    const hip = isL ? m.hipL : m.hipR;
    const knee = isL ? m.kneeL : m.kneeR;
    const ankle = isL ? m.ankleL : m.ankleR;
    const thighAng = isL ? pose.thighL : pose.thighR;
    const shinAng = isL ? pose.shinL : pose.shinR;
    const footAng = isL ? pose.footL : pose.footR;
    const thighTex = isL ? textures.thigh_L : textures.thigh_R;
    const shinTex = isL ? textures.shin_L : textures.shin_R;
    const footTex = isL ? textures.foot_L : textures.foot_R;

    const thighOrigin = isLaylo ? (isL ? [52, 182] : [88, 182]) : (isL ? [52, 134] : [76, 134]);
    const shinOrigin = isLaylo ? (isL ? [48, 210] : [92, 210]) : (isL ? [54, 166] : [76, 166]);
    const footOrigin = isLaylo ? (isL ? [40, 228] : [96, 228]) : (isL ? [50, 184] : [76, 184]);

    ctx.save();
    ctx.translate(hip[0], hip[1]);
    ctx.rotate(thighAng);
    if (thighTex) ctx.drawImage(thighTex, thighOrigin[0] - hip[0], thighOrigin[1] - hip[1]);

    ctx.translate(knee[0] - hip[0], knee[1] - hip[1]);
    ctx.rotate(shinAng);
    if (shinTex) ctx.drawImage(shinTex, shinOrigin[0] - knee[0], shinOrigin[1] - knee[1]);

    ctx.translate(ankle[0] - knee[0], ankle[1] - knee[1]);
    ctx.rotate(footAng);
    if (footTex) ctx.drawImage(footTex, footOrigin[0] - ankle[0], footOrigin[1] - ankle[1]);
    ctx.restore();
  };

  // Legs behind torso
  drawLimb('L');
  drawLimb('R');

  // Upper body hierarchy pivoted at hipMid
  ctx.save();
  ctx.translate(hipMidX, hipMidY);
  ctx.rotate(pose.bodyRot * 0.65);
  ctx.translate(-hipMidX, -hipMidY);

  // Back/left arm helper
  const drawArm = (side) => {
    const isL = side === 'L';
    const sh = isL ? m.shoulderL : m.shoulderR;
    const el = isL ? m.elbowL : m.elbowR;
    const uAng = isL ? pose.upperArmL : pose.upperArmR;
    const fAng = isL ? pose.forearmL : pose.forearmR;
    const uTex = isL ? textures.upper_arm_L : textures.upper_arm_R;
    const fTex = isL ? textures.forearm_L : textures.forearm_R;

    const uOrigin = isLaylo ? (isL ? [40, 120] : [108, 118]) : (isL ? [40, 72] : [90, 72]);
    const fOrigin = isLaylo ? (isL ? [34, 134] : [116, 114]) : (isL ? [36, 98] : [92, 98]);

    ctx.save();
    ctx.translate(sh[0], sh[1]);
    ctx.rotate(uAng);
    if (uTex) ctx.drawImage(uTex, uOrigin[0] - sh[0], uOrigin[1] - sh[1]);
    ctx.translate(el[0] - sh[0], el[1] - sh[1]);
    ctx.rotate(fAng);
    if (fTex) ctx.drawImage(fTex, fOrigin[0] - el[0], fOrigin[1] - el[1]);
    ctx.restore();
  };

  drawArm('L');

  // Torso
  const torsoOrigin = isLaylo ? [52, 114] : [48, 68];
  if (textures.torso) ctx.drawImage(textures.torso, torsoOrigin[0], torsoOrigin[1]);

  drawArm('R');

  // Head + Secondary Hair + Eyes + Mouth Visemes
  ctx.save();
  ctx.translate(m.neck[0] + pose.headX, m.neck[1] + pose.headY);
  ctx.rotate(pose.headRot);
  ctx.translate(-m.neck[0], -m.neck[1]);

  if (isLaylo) {
    // Laylo's twin pigtails swing with secondary spring lag
    drawPart(ctx, textures.hair_L, m.hairL[0], m.hairL[1], pose.hairLag - 0.04, 16 - m.hairL[0], 18 - m.hairL[1]);
    drawPart(ctx, textures.hair_R, m.hairR[0], m.hairR[1], pose.hairLag + 0.04, 112 - m.hairR[0], 18 - m.hairR[1]);
  }
  const headOrigin = isLaylo ? [40, 26] : [34, 4];
  if (textures.head) ctx.drawImage(textures.head, headOrigin[0], headOrigin[1]);

  if (!isLaylo && textures.hair_top) {
    drawPart(ctx, textures.hair_top, m.hairTop[0], m.hairTop[1], pose.hairLag * 0.4, 34 - m.hairTop[0], 6 - m.hairTop[1]);
  }

  // Eyelids for smooth 60 FPS blinking
  if (pose.blink > 0.06) {
    ctx.save();
    ctx.globalAlpha = clamp(pose.blink * 1.15, 0, 1);
    const [elx, ely, elw, elh] = m.eyeL;
    const [erx, ery, erw, erh] = m.eyeR;
    if (textures.eyelid_L) ctx.drawImage(textures.eyelid_L, elx - elw / 2, ely - elh / 2, elw, elh * clamp(pose.blink, 0.25, 1));
    if (textures.eyelid_R) ctx.drawImage(textures.eyelid_R, erx - erw / 2, ery - erh / 2, erw, erh * clamp(pose.blink, 0.25, 1));
    ctx.restore();
  }

  // Mouth visemes (0..7)
  if (textures.mouth_visemes && pose.viseme > 0) {
    const [mx, my, mw, mh] = m.mouth;
    const cellIdx = clamp(Math.round(pose.viseme), 0, 7);
    ctx.drawImage(textures.mouth_visemes, cellIdx * mw, 0, mw, mh, mx - mw / 2, my - mh / 2, mw, mh);
  }

  ctx.restore(); // head
  ctx.restore(); // upper body
  ctx.restore(); // root
}
