import { useEffect, useRef, useState } from 'react';
import { getCachedTexture, getQualityConfig, loadTexture } from '../engine/assetPipeline';
import {
  blendPoses,
  createPoseState,
  drawRiggedCharacter,
  evaluateTargetPose,
  getRigAssetUrls,
} from '../engine/characterMotion';

export function warmRiggedCharacter(character) {
  const urls = Object.values(getRigAssetUrls(character));
  return Promise.all(urls.map(url => loadTexture(url)));
}

export default function RiggedPresenter({
  character = 'Laylo',
  action = 'idle',
  expression = 'neutral',
  viseme = 0,
  speaking = false,
  paused = false,
  facing = 1,
  quality = 'high',
  lookTarget = null,
  pointTarget = null,
  duration = 1,
  elapsedOverride = null,
  motionCycle = null,
  motionControl = null,
  className = '',
  style,
}) {
  const canvasRef = useRef(null);
  const texturesRef = useRef({});
  const poseRef = useRef(createPoseState());
  const stateRef = useRef({
    character, action, expression, viseme, speaking, paused,
    facing, quality, lookTarget, pointTarget, duration, elapsedOverride, motionCycle, motionControl,
  });
  stateRef.current = {
    character, action, expression, viseme, speaking, paused,
    facing, quality, lookTarget, pointTarget, duration, elapsedOverride, motionCycle, motionControl,
  };
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    setReady(false);
    texturesRef.current = {};
    poseRef.current = createPoseState();
    const urlMap = getRigAssetUrls(character);
    const loaded = {};
    let hasCached = true;
    for (const [key, url] of Object.entries(urlMap)) {
      const c = getCachedTexture(url);
      if (c) loaded[key] = c;
      else hasCached = false;
    }
    if (hasCached) {
      texturesRef.current = loaded;
      setReady(true);
    }
    Promise.all(
      Object.entries(urlMap).map(async ([key, url]) => {
        const img = await loadTexture(url);
        if (img) loaded[key] = img;
      })
    ).then(() => {
      if (!alive) return;
      texturesRef.current = loaded;
      setReady(true);
    });
    return () => { alive = false; };
  }, [character]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !ready) return;
    let raf = 0;
    let lastNow = performance.now();
    let localTime = 0;
    let lastDraw = 0;
    let lastAction = null;
    let frozenTime = 0;

    const renderFrame = (now) => {
      raf = requestAnimationFrame(renderFrame);
      if (document.hidden) {
        lastNow = now;
        return;
      }
      const st = { ...stateRef.current, ...stateRef.current.motionControl?.current };
      const q = getQualityConfig(st.quality);
      const minInterval = 1000 / q.targetFps;
      if (now - lastDraw < minInterval * 0.9) return;
      lastDraw = now;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;
      if (lastAction !== st.action) { localTime = 0; lastAction = st.action; }
      else if (!st.paused) localTime += dt;
      // Explicit timeline scrubbing is allowed while paused; free-running clocks freeze.
      const t = st.elapsedOverride ?? (st.paused ? frozenTime : localTime);
      frozenTime = t;
      const dpr = Math.min(window.devicePixelRatio || 1, q.maxDpr);
      const cw = canvas.clientWidth || 150;
      const ch = canvas.clientHeight || 210;
      const rw = Math.max(1, Math.round(cw * dpr));
      const rh = Math.max(1, Math.round(ch * dpr));
      if (canvas.width !== rw || canvas.height !== rh) {
        canvas.width = rw;
        canvas.height = rh;
      }
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const target = evaluateTargetPose(st.action, t, st.duration, {
        expression: st.expression,
        viseme: st.viseme,
        speaking: st.speaking,
        lookTarget: st.lookTarget,
        pointTarget: st.pointTarget,
      });
      if (st.elapsedOverride !== null) poseRef.current = target;
      else if (!st.paused || !lastDraw) blendPoses(poseRef.current, target, dt, 15);
      drawRiggedCharacter(
        ctx, cw, ch, st.character, poseRef.current,
        texturesRef.current, t, st.facing, q.shadows, st.motionCycle
      );
    };

    raf = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(raf);
  }, [ready]);

  return (
    <canvas
      ref={canvasRef}
      className={`rigged-presenter ${className}`}
      data-rig-actor={character}
      data-rig-action={action}
      data-rig-ready={ready}
      style={style}
      aria-hidden="true"
    />
  );
}
