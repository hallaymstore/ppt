import { clamp, lerp, smoothstep } from './characterMotion.js';
import { getEnvironment } from './environments.js';
import { stairProgress } from './motionFrames.js';

export const DIRECTOR_STEPS = [
  {start:0, end:.7, action:'sit', label:'Zal va yoritish tayyorlanmoqda'},
  {start:.7, end:1.7, action:'stand_up', label:'Personaj stuldan turmoqda'},
  {start:1.7, end:3.9, action:'walk_right', label:'Zinaga qarab yurish'},
  {start:3.9, end:6.5, action:'climb_stairs', label:'Zinadan sahnaga chiqish'},
  {start:6.5, end:8.8, action:'walk_right', label:'Parda ipiga yaqinlashish'},
  {start:8.8, end:9.25, action:'reach', label:'Qo‘lni ipga uzatish'},
  {start:9.25, end:9.6, action:'grab_rope', label:'Ipni ikki qo‘llab ushlash'},
  {start:9.6, end:12, action:'pull_rope', label:'Orqaga qadam tashlab pardani ochish'},
  {start:12, end:12.5, action:'release_rope', label:'Ipni qo‘yib yuborish'},
  {start:12.5, end:14.2, action:'walk_left', label:'Sahna markaziga yurish'},
  {start:14.2, end:15.2, action:'wave', label:'Tomoshabinlarga salomlashish'},
  {start:15.2, end:17, action:'talking', label:'Mavzuni tushuntirish'},
  {start:17, end:19.2, action:'explain', label:'Mavzuni tushuntirish'},
].map((step, i) => ({id:i+1, ...step}));
export const SPEECH_START = 15.2;
export const ENTRANCE_DURATION = 19.2;
export const RETURN_DURATION = 8.4;
export const AUDIENCE_DURATION = 3.8;

const RETURN_STEPS = [
  {start:0,end:.7,action:'goodbye'},
  {start:.7,end:2.7,action:'walk_left'},
  {start:2.7,end:5.5,action:'descend_stairs'},
  {start:5.5,end:7.3,action:'walk_left'},
  {start:7.3,end:8.3,action:'sit_down'},
  {start:8.3,end:8.4,action:'sit'},
];

export function evaluateDirectorAt(time, venueId = 'theater', mode = 'entrance', variation = 0) {
  const env = getEnvironment(venueId);
  const {baseX, topX, floorY, stageY, steps} = env.stairs;
  const {chairX, centerX, ropeX} = env;
  if (mode === 'audience') {
    const w = Math.sin(Math.PI * clamp(time / AUDIENCE_DURATION, 0, 1));
    return {x:centerX,y:stageY,facing:1,action:'listening',expression:'smile',
      actionTime:time,actionDuration:AUDIENCE_DURATION,motionCycle:null,
      curtainTravel:1,ropePull:0,lightLevel:1,speaking:false,applause:time>.5&&time<3.2,
      cameraX:(variation%2?-1:1)*7*w,cameraY:-8*w,cameraScale:1.12+.16*w,
      cameraAngle:0,stepLabel:'Tomoshabinlar reaksiyasi',shot:'zal'};
  }
  const returning = mode === 'return';
  const t = clamp(time, 0, returning ? RETURN_DURATION : ENTRANCE_DURATION);
  const sequence = returning ? RETURN_STEPS : DIRECTOR_STEPS;
  const step = sequence.find(s => t >= s.start && t < s.end) || sequence.at(-1);
  const actionTime = t-step.start;
  const actionDuration = step.end-step.start;
  const p = clamp(actionTime/actionDuration,0,1);
  const k = smoothstep(p);
  const out = {x:chairX,y:floorY,facing:1,action:step.action,expression:'neutral',
    actionTime,actionDuration,motionCycle:null,curtainTravel:returning?1:0,
    ropePull:0,lightLevel:smoothstep(t/1.1),speaking:false,applause:false,
    cameraX:0,cameraY:0,cameraScale:1.02,cameraAngle:0,
    stepLabel:step.label || 'Joyiga qaytish',shot:'stol'};
  const walk = (from,to,y) => {
    out.x=lerp(from,to,k);out.y=y;
    out.facing=to>=from?1:-1;
    out.motionCycle=Math.abs(out.x-from)/7;
    out.shot='kuzatuv';
  };
  if(returning) {
    out.lightLevel=1;
    if(t<.7) {out.x=centerX;out.y=stageY;out.applause=true;}
    else if(t<2.7) walk(centerX,topX,stageY);
    else if(t<5.5) {
      out.x=lerp(topX,baseX,p);out.y=lerp(stageY,floorY,stairProgress(p,steps));
      out.motionCycle=p*steps;out.shot='zina';
      // Descent art is front-left already: do not mirror it into an uphill/back view.
      out.facing=1;
    } else if(t<7.3) walk(baseX,chairX,floorY);
  } else {
    if(t<1.7) { /* seated / stand up */ }
    else if(t<3.9) walk(chairX,baseX,floorY);
    else if(t<6.5) {
      out.x=lerp(baseX,topX,p);out.y=lerp(floorY,stageY,stairProgress(p,steps));
      out.motionCycle=p*steps;out.shot='zina';
    } else if(t<8.8) walk(topX,ropeX-4,stageY);
    else if(t<9.6) {out.x=ropeX-4;out.y=stageY;out.shot='parda';out.motionCycle=0;}
    else if(t<12) {
      out.x=lerp(ropeX-4,ropeX-13,k);out.y=stageY;
      out.curtainTravel=k;out.ropePull=k;out.motionCycle=k*2.5;
      out.expression='focused';out.shot='parda';
    } else if(t<12.5) {
      out.x=ropeX-13;out.y=stageY;out.curtainTravel=1;out.shot='parda';out.motionCycle=2.5;
    } else if(t<14.2) {walk(ropeX-13,centerX,stageY);out.curtainTravel=1;}
    else {
      out.x=centerX;out.y=stageY;out.curtainTravel=1;out.shot='sahna';
      out.expression='smile';out.applause=t<15.2;out.speaking=t>=SPEECH_START;
    }
  }
  // Gentle tracking keeps the whole staircase and planted feet visible.
  out.cameraX=lerp(3,-3,smoothstep((out.x-chairX)/(ropeX-chairX)));
  out.cameraScale=out.shot==='sahna'?1.08:1.02;
  return out;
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
