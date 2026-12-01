import { useEffect, useRef, useState } from 'react';
import wasmUrl from '@rive-app/canvas/rive.wasm?url';

let runtime;
const files = new Map();
export function warmPresenter(character) {
  runtime ??= import('@rive-app/canvas').then(api => {
    api.RuntimeLoader.setWasmUrl(wasmUrl);
    return api;
  }).catch(error => { runtime = undefined; throw error; });
  const path = character === 'Laylo' ? '/assets/studio-laylo.riv' : '/assets/studio-presenters-v2.riv';
  if (!files.has(path)) files.set(path, fetch(path).then(response => {
    if (!response.ok) throw new Error('Rive personaji yuklanmadi');
    return response.arrayBuffer();
  }).catch(error => { files.delete(path); throw error; }));
  return Promise.all([runtime, files.get(path)]);
}

export default function RivePresenter({ character, clip, paused, facing = 1 }) {
  const canvas = useRef(null);
  const player = useRef(null);
  const current = useRef({ clip, paused });
  const [ready,setReady] = useState(false);
  current.current = { clip, paused };

  useEffect(() => {
    let alive = true;
    let observer;
    setReady(false);
    warmPresenter(character).then(([api, buffer]) => {
      if (!alive) return;
      const instance = new api.Rive({
        buffer,
        canvas:canvas.current,
        artboard:character,
        layout:new api.Layout({fit:api.Fit.Contain,alignment:api.Alignment.Center}),
        animations:current.current.clip,
        autoplay:!current.current.paused,
        onLoad() {
          if (!alive) return;
          const resize = () => instance.resizeDrawingSurfaceToCanvas(Math.min(devicePixelRatio,1.5));
          resize();
          observer = new ResizeObserver(resize);
          observer.observe(canvas.current);
          setReady(instance.animationNames.includes(current.current.clip));
        },
      });
      player.current = instance;
    }).catch(console.error);
    return () => {
      alive = false;
      observer?.disconnect();
      player.current?.cleanup();
      player.current = null;
    };
  },[character]);

  useEffect(()=>{
    if (!ready || !player.current) return;
    const instance = player.current;
    if (!instance.playingAnimationNames.includes(clip) && !instance.pausedAnimationNames.includes(clip)) {
      instance.stop(instance.animationNames);
      instance.play(clip);
    } else if (!paused && !instance.isPlaying) {
      instance.play(clip);
    }
    if (paused) instance.pause();
  },[clip,paused,ready]);

  return <canvas ref={canvas} className="rive-presenter" data-rive-actor={character}
    data-rive-clip={clip} data-rive-ready={ready} style={{ transform:facing<0?'scaleX(-1)':'none' }} aria-hidden="true"/>;
}
