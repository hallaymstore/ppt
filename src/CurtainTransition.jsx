import { useLayoutEffect, useRef } from 'react';
import { paintCurtainRope } from './curtainRope';
import RiggedPresenter from './components/RiggedPresenter';
import './curtain.css';

const fabric = new Image();

const smooth = progress => progress * progress * (3 - 2 * progress);
const clamp = value => Math.max(0, Math.min(1, value));

export function paintFabric(canvas, width, height, { travel, curl, seconds, phase }) {
  if (!canvas || !width || !height) return;
  const ratio = Math.min(devicePixelRatio || 1, 1.5);
  if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const panel = width * 0.515;
  const rows = 84;
  const edge = panel - width * (0.066 + travel * 0.434);
  const clothY = t => height * (t - curl * 0.135 * Math.pow(clamp((t - 0.60) / 0.40), 2));
  for (const side of [-1, 1]) {
    ctx.save();
    if (side === 1) {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }
    for (let i = 0; i < rows; i++) {
      const t = i / rows;
      const lift = Math.pow(clamp((t - 0.55) / 0.45), 2.3);
      const ripple = Math.sin(t * 12 - seconds * 15 + side * 0.6);
      const lean = phase === 'opening' ? 1 : -1;
      const diagonal = lean * (t - 0.34) * 0.057;
      const sweep = width * curl * (diagonal + 0.083 * lift + 0.006 * ripple * t);
      const face = width * curl * Math.pow(lift, 1.7) * 0.026;
      const gathered = Math.pow(1 - travel, 3) * (0.041 * Math.sin(t * Math.PI) - 0.013 * (1 - t));
      const x = -edge - sweep - width * gathered;
      const right = x + panel;
      const y = clothY(t);
      const stripHeight = clothY((i + 1) / rows) - y + 0.8;
      if (fabric.complete && fabric.naturalWidth) {
        ctx.drawImage(
          fabric,
          0,
          t * fabric.height,
          fabric.width,
          fabric.height / rows,
          x,
          y,
          panel,
          stripHeight
        );
      } else {
        ctx.fillStyle = '#44104e';
        ctx.fillRect(x, y, panel, stripHeight);
      }
      if (face > 1) {
        const lining = ctx.createLinearGradient(right - face, 0, right, 0);
        lining.addColorStop(0, '#2b0b40');
        lining.addColorStop(0.55, '#9b427e');
        lining.addColorStop(1, '#ed9dc5');
        ctx.fillStyle = lining;
        ctx.fillRect(right - face, y, face, stripHeight);
      }
      ctx.fillStyle = phase === 'closed' ? '#d5a455' : '#f1bf64';
      ctx.fillRect(right - 2, y, 2, stripHeight);
    }
    ctx.restore();
  }
}

export default function CurtainTransition({
  onCovered,
  onFinished,
  performance,
  character = 'Laylo',
  active = true,
  externalTravel = null,
}) {
  const host = useRef(null);
  const fabricCanvas = useRef(null);
  const ropeCanvas = useRef(null);
  const puller = useRef(null);
  const motionControl = useRef({});
  const callbacks = useRef({ onCovered, onFinished });
  callbacks.current = { onCovered, onFinished };

  useLayoutEffect(() => {
    if (!fabric.src) fabric.src = '/assets/curtain-panel.webp';
    if (!active) {
      const node = host.current;
      const travel = externalTravel !== null ? clamp(1 - externalTravel) : 0;
      const paint = () => paintFabric(
        fabricCanvas.current,
        node.clientWidth,
        node.clientHeight,
        {
          travel,
          curl: externalTravel !== null ? Math.sin(clamp(externalTravel) * Math.PI) * 0.45 : 0,
          seconds: globalThis.performance?.now() / 1000 || 0,
          phase: 'opening',
        }
      );
      const observer = new ResizeObserver(paint);
      observer.observe(node);
      if (fabric.complete) paint();
      else fabric.addEventListener('load', paint, { once: true });
      return () => {
        observer.disconnect();
        fabric.removeEventListener('load', paint);
      };
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const close = reduced ? 135 : performance ? 1700 : 2200;
    const hold = reduced ? 95 : performance ? 300 : 420;
    const open = reduced ? 135 : performance ? 1800 : 2400;
    host.current.dataset.renderer = reduced ? 'fabric' : 'rig';
    let raf;
    let start;
    let covered = false;
    const draw = now => {
      start ??= now;
      const elapsed = now - start;
      const closing = elapsed < close;
      const opening = elapsed >= close + hold;
      const phase = closing ? 'closing' : opening ? 'opening' : 'closed';
      const progress = closing ? clamp(elapsed / close) : clamp((elapsed - close - hold) / open);
      const pull = smooth(progress);
      const travel = closing ? pull : opening ? 1 - pull : 1;
      const turn = phase === 'closed' ? smooth(clamp((elapsed - close) / hold)) : opening ? 1 : 0;
      const curl = phase === 'closed' || reduced ? 0 : Math.pow(Math.sin(progress * Math.PI), 1.25);
      const seconds = elapsed / 1000;
      motionControl.current = {
        action: 'pull_rope', paused: !closing && !opening,
        facing: opening ? -1 : 1,
        elapsedOverride: closing ? elapsed / 1000 : opening ? (elapsed-close-hold)/1000 : close/1000,
        motionCycle: (closing || opening) ? pull * 4 : 4,
      };
      host.current.dataset.phase = phase;
      host.current.style.setProperty('--curtain-seal', phase === 'closed' ? '1' : '0');
      const { clientWidth: width, clientHeight: height } = host.current;
      paintFabric(fabricCanvas.current, width, height, { travel, curl, seconds, phase });
      if (!reduced && ropeCanvas.current) {
        const motion = { travel, phase, turn, seconds, effort: 0.24 + curl * 0.76, facing: opening ? -1 : 1 };
        paintCurtainRope(ropeCanvas.current, puller.current, width, height, motion, performance, character);
      }
      if (!covered && !closing) {
        covered = true;
        callbacks.current.onCovered?.();
      }
      if (elapsed < close + hold + open) raf = requestAnimationFrame(draw);
      else callbacks.current.onFinished?.();
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [performance, active, character, externalTravel]);

  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <div className={active ? 'curtain-show' : 'curtain-show curtain-idle'} aria-hidden="true" ref={host}>
      <canvas className="curtain-fabric" ref={fabricCanvas} />
      {active && !reduced && (
        <>
          <canvas className="curtain-rope" ref={ropeCanvas} />
          <div className="curtain-rive-puller" ref={puller}>
            <RiggedPresenter character={character} motionControl={motionControl} action="pull_rope" expression="focused" quality={performance ? 'low' : 'high'} />
          </div>
        </>
      )}
      <img className="curtain-medallion" src="/assets/badge-star.webp" alt="" />
    </div>
  );
}
