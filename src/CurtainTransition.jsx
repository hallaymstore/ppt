import { paintCurtainGirl } from './curtainSprite';
import { useLayoutEffect, useRef } from 'react';
import { paintCurtainRope } from './curtainRope';
import RivePresenter from './RivePresenter';
import './curtain.css';

const fabric = new Image();

const smooth = progress => progress * progress * (3 - 2 * progress);
const clamp = value => Math.max(0, Math.min(1, value));

function paintFabric(canvas, width, height, { travel, curl, seconds, phase }) {
  const ratio = Math.min(devicePixelRatio, 1.5);
  if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const panel = width * .515;
  const rows = 84;
  const edge = panel - width * (.066 + travel * .434);
  const clothY = t => height * (t - curl * .135 * Math.pow(clamp((t - .60) / .40), 2));
  for (const side of [-1, 1]) {
    ctx.save();
    if (side === 1) {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }
    for (let i = 0; i < rows; i++) {
      const t = i / rows;
      const lift = Math.pow(clamp((t - .55) / .45), 2.3);
      const ripple = Math.sin(t * 12 - seconds * 15 + side * .6);
      const lean = phase === 'opening' ? 1 : -1;
      const diagonal = lean * (t - .34) * .057;
      const sweep = width * curl * (diagonal + .083 * lift + .006 * ripple * t);
      const face = width * curl * Math.pow(lift, 1.7) * .026;
      const gathered = Math.pow(1 - travel, 3) * (.041 * Math.sin(t * Math.PI) - .013 * (1 - t));
      const x = -edge - sweep - width * gathered;
      const right = x + panel;
      const y = clothY(t);
      const stripHeight = clothY((i + 1) / rows) - y + .8;
      if (fabric.complete && fabric.naturalWidth) {
        ctx.drawImage(fabric, 0, t * fabric.height, fabric.width, fabric.height / rows,
          x, y, panel, stripHeight);
      } else {
        ctx.fillStyle = '#44104e';
        ctx.fillRect(x, y, panel, stripHeight);
      }
      if (face > 1) {
        const lining = ctx.createLinearGradient(right - face, 0, right, 0);
        lining.addColorStop(0, '#2b0b40');
        lining.addColorStop(.55, '#9b427e');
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

export default function CurtainTransition({ onCovered, onFinished, performance, character, active = true }) {
  const host = useRef(null);
  const fabricCanvas = useRef(null);
  const ropeCanvas = useRef(null);
  const puller = useRef(null);
  const callbacks = useRef({ onCovered, onFinished });
  callbacks.current = { onCovered, onFinished };

  useLayoutEffect(() => {
    if (!fabric.src) fabric.src = '/assets/curtain-panel.webp';
    if (!active) {
      const node = host.current;
      const paint = () => paintFabric(fabricCanvas.current, node.clientWidth, node.clientHeight,
        { travel: 0, curl: 0, seconds: 0, phase: 'idle' });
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
    const close = reduced ? 135 : performance ? 650 : 1290;
    const hold = reduced ? 95 : performance ? 240 : 390;
    const open = reduced ? 135 : performance ? 590 : 1070;
    host.current.dataset.renderer = reduced ? 'fabric' : character === 'Laylo' ? 'portrait' : 'rive';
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
      const stridePulse = Math.sin(pull * Math.PI * 4) * .025;
      const travel = closing ? pull - stridePulse : opening ? 1 - pull + stridePulse : 1;
      const turn = phase === 'closed' ? smooth(clamp((elapsed - close) / hold)) : opening ? 1 : 0;
      const curl = phase === 'closed' || reduced ? 0 : Math.pow(Math.sin(progress * Math.PI), 1.25);
      const seconds = elapsed / 1000;
      host.current.dataset.phase = phase;
      host.current.style.setProperty('--curtain-seal', phase === 'closed' ? '1' : '0');
      const { clientWidth: width, clientHeight: height } = host.current;
      paintFabric(fabricCanvas.current, width, height, { travel, curl, seconds, phase });
      if (!reduced && ropeCanvas.current) {
        const motion = {travel,phase,turn,seconds,effort:.24+curl*.76};
        if (character === 'Laylo') paintCurtainGirl(ropeCanvas.current,width,height,motion,performance);
        else paintCurtainRope(ropeCanvas.current,puller.current,width,height,motion,performance);
      }
      if (!covered && !closing) {
        covered = true;
        callbacks.current.onCovered();
      }
      if (elapsed < close + hold + open) raf = requestAnimationFrame(draw);
      else callbacks.current.onFinished();
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
    };
  }, [performance, active, character]);

  return (
    <div className={active ? "curtain-show" : "curtain-show curtain-idle"} aria-hidden="true" ref={host}>
      <canvas className="curtain-fabric" ref={fabricCanvas} />
      {active && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && <>
        <canvas className="curtain-rope" ref={ropeCanvas}/>
        {character !== 'Laylo' && <div className="curtain-rive-puller" ref={puller}><RivePresenter character={character} clip="Pull"/></div>}
      </>}
      <img className="curtain-medallion" src="/assets/badge-star.webp" alt="" />
    </div>
  );
}
