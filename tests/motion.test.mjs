import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sampleMotionFrame, stairProgress } from '../src/engine/motionFrames.js';
import { evaluateDirectorAt, ENTRANCE_DURATION, RETURN_DURATION } from '../src/engine/theatreDirector.js';
import { ENVIRONMENTS } from '../src/engine/environments.js';
import { blendPoses, createPoseState, evaluateTargetPose, drawRiggedCharacter } from '../src/engine/characterMotion.js';

test('Five distinct authored poses per action, stable at 30 / 60 / 120 FPS',()=>{
  for(const mode of ['walk','climb','descend','pull']) {
    for(const fps of [30,60,120]) {
      const frames=new Set();
      for(let i=0;i<fps;i++)frames.add(sampleMotionFrame(mode,i/fps,i/fps).frame);
      assert.equal(frames.size,5);
    }
    assert.equal(sampleMotionFrame(mode,999,0).frame,0);
    assert.equal(sampleMotionFrame(mode,0,.9999).frame,4);
  }
  let total=0;
  for(const c of ['laylo','zebo','aziz','jasur']) {
    const b=readFileSync(`public/assets/motion-v3/${c}.webp`);
    assert.equal(b.toString('ascii',8,12),'WEBP');total+=b.length;
  }
  assert.ok(total<1_500_000,'Four lazy-loaded atlases must stay under 1.5 MB');
});

test('Foot lifts before weight transfer; stair contact is continuous and monotonic',()=>{
  assert.equal(stairProgress(0),0);assert.equal(stairProgress(1),1);
  assert.equal(stairProgress(.06),0);
  let prev=0;
  for(let i=0;i<=1000;i++) {
    const next=stairProgress(i/1000);assert.ok(next>=prev);assert.ok(next-prev<.02);prev=next;
  }
});

test('All venues have continuous entrance/return paths and synchronized stair cycles',()=>{
  for(const venue of Object.keys(ENVIRONMENTS)) {
    for(const [mode,duration] of [['entrance',ENTRANCE_DURATION],['return',RETURN_DURATION]]) {
      let prev=evaluateDirectorAt(0,venue,mode);
      for(let t=.01;t<=duration;t+=.01) {
        const next=evaluateDirectorAt(t,venue,mode);
        assert.ok(Math.abs(next.x-prev.x)<1,`${venue} ${mode} x jumps at ${t}`);
        assert.ok(Math.abs(next.y-prev.y)<1,`${venue} ${mode} y jumps at ${t}`);
        assert.ok(next.actionTime>=0);
        if(next.action==='climb_stairs'||next.action==='descend_stairs') {
          assert.ok(next.motionCycle>=0&&next.motionCycle<=ENVIRONMENTS[venue].stairs.steps);
          assert.equal(next.facing,1);
        }
        prev=next;
      }
    }
  }
  const a=evaluateDirectorAt(9.65),b=evaluateDirectorAt(11.9);
  assert.equal(a.action,'pull_rope');assert.ok(b.x<a.x-7);assert.ok(b.motionCycle>a.motionCycle);
});

test('Pausing stops physics; turning never squeezes the body through zero width',()=>{
  const pose=createPoseState(), target=evaluateTargetPose('turn_left',.8,1);
  blendPoses(pose,target,.016);assert.equal(Math.abs(pose.scaleX),1);
  const frozen={...pose};blendPoses(pose,target,0);assert.deepEqual(pose,frozen);
});

test('Motion renderer draws exactly one atlas tile, with no double-body opacity blend',()=>{
  const calls=[];
  const ctx=new Proxy({}, {get:(_,key)=> (...args)=>{if(key==='drawImage')calls.push(args);},set:()=>true});
  const atlas={};
  for(const [action,row] of [['walk_right',0],['climb_stairs',1],['descend_stairs',2],['pull_rope',3]]) {
    calls.length=0;
    drawRiggedCharacter(ctx,192,280,'Laylo',evaluateTargetPose(action,.4),{motion_atlas:atlas},.4,1,false,.5);
    assert.equal(calls.length,1);assert.equal(calls[0][0],atlas);
    assert.equal(calls[0][1],2*192);assert.equal(calls[0][2],row*280);
  }
});
