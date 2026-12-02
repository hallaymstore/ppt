import { useEffect, useRef, useState } from 'react';
import { Check, Eraser, Pipette, RotateCcw, X } from 'lucide-react';

export default function BackgroundRemoverModal({ imageUrl, onApply, onClose }) {
  const canvasRef = useRef(null);
  const origRef = useRef(null);
  const [tolerance, setTolerance] = useState(36);
  const [targetColor, setTargetColor] = useState([255, 255, 255]);
  const [tool, setTool] = useState('chroma'); // 'chroma' | 'erase' | 'restore'
  const [brushSize, setBrushSize] = useState(18);
  const drawingRef = useRef(false);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const maxDim = 480;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      off.getContext('2d').drawImage(img, 0, 0, w, h);
      origRef.current = off;
      const c = canvasRef.current;
      if (c) {
        c.width = w;
        c.height = h;
        c.getContext('2d').drawImage(off, 0, 0);
      }
    };
    img.src = imageUrl;
  }, [imageUrl]);

  function applyChromaKey(tol = tolerance, rgb = targetColor) {
    const off = origRef.current;
    const c = canvasRef.current;
    if (!off || !c) return;
    const ctx = c.getContext('2d');
    const src = off.getContext('2d').getImageData(0, 0, off.width, off.height);
    const data = src.data;
    const [tr, tg, tb] = rgb;
    for (let i = 0; i < data.length; i += 4) {
      const dr = data[i] - tr;
      const dg = data[i + 1] - tg;
      const db = data[i + 2] - tb;
      const dist = Math.sqrt(dr * dr + dg * dg + db * db);
      if (dist < tol) {
        data[i + 3] = 0;
      } else if (dist < tol + 18) {
        data[i + 3] = Math.round(data[i + 3] * ((dist - tol) / 18));
      }
    }
    ctx.putImageData(src, 0, 0);
  }

  function handlePointer(e) {
    const c = canvasRef.current;
    const off = origRef.current;
    if (!c || !off) return;
    const rect = c.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * c.width);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * c.height);
    const ctx = c.getContext('2d');

    if (tool === 'chroma' && e.type === 'pointerdown') {
      const px = off.getContext('2d').getImageData(x, y, 1, 1).data;
      const picked = [px[0], px[1], px[2]];
      setTargetColor(picked);
      applyChromaKey(tolerance, picked);
      return;
    }

    if (tool === 'erase' || tool === 'restore') {
      if (e.type === 'pointerdown') drawingRef.current = true;
      if (!drawingRef.current) return;
      if (tool === 'erase') {
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(off, 0, 0);
        ctx.restore();
      }
    }
  }

  return (
    <div className="studio-modal-backdrop" onClick={onClose}>
      <section className="bg-remover-modal" role="dialog" aria-modal="true" aria-label="Fonni olib tashlash" onClick={e => e.stopPropagation()}>
        <header className="studio-section-head">
          <h4>Fonni olib tashlash (Non-destructive Mask Editor)</h4>
          <button type="button" onClick={onClose} aria-label="Yopish"><X size={16} /></button>
        </header>

        <div className="bg-remover-tools">
          <button type="button" className={tool === 'chroma' ? 'is-active' : ''} onClick={() => setTool('chroma')}>
            <Pipette size={14} /> Rang tanlash (Chroma Key)
          </button>
          <button type="button" className={tool === 'erase' ? 'is-active' : ''} onClick={() => setTool('erase')}>
            <Eraser size={14} /> O‘chirg‘ich
          </button>
          <button type="button" className={tool === 'restore' ? 'is-active' : ''} onClick={() => setTool('restore')}>
            <RotateCcw size={14} /> Tiklash mo‘yqalami
          </button>
          <button type="button" onClick={() => applyChromaKey(tolerance, targetColor)}>Avto tozalash</button>
        </div>

        <div className="studio-grid-2">
          <label>
            Sezgirlik (Tolerance): {tolerance}
            <input
              type="range" min="5" max="140" value={tolerance}
              onChange={e => { const v = Number(e.target.value); setTolerance(v); applyChromaKey(v, targetColor); }}
            />
          </label>
          <label>
            Mo‘yqalam o‘lchami: {brushSize}px
            <input type="range" min="4" max="60" value={brushSize} onChange={e => setBrushSize(Number(e.target.value))} />
          </label>
        </div>

        <div className="bg-remover-canvas-wrap">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointer}
            onPointerMove={handlePointer}
            onPointerUp={() => { drawingRef.current = false; }}
            onPointerLeave={() => { drawingRef.current = false; }}
          />
        </div>

        <div className="inline-btns">
          <button type="button" onClick={() => {
            const c = canvasRef.current;
            const off = origRef.current;
            if (c && off) c.getContext('2d').drawImage(off, 0, 0);
          }}>Asliga qaytarish</button>
          <button type="button" className="btn-accent" onClick={() => {
            const url = canvasRef.current?.toDataURL('image/webp', 0.9);
            if (url) onApply(url);
          }}><Check size={14} /> Saqlash (Original saqlanadi)</button>
        </div>
      </section>
    </div>
  );
}
