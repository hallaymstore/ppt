import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Eraser, Highlighter, Pause, Pen, Play, RotateCcw, Trash2, X } from 'lucide-react';

export default function PresenterOverlay({
  index,
  total,
  paused,
  onTogglePause,
  onPrev,
  onNext,
  onExit,
  onReplayIntro,
  slideNote,
  timeText,
}) {
  const [drawMode, setDrawMode] = useState('none'); // 'none' | 'pen' | 'highlighter' | 'eraser'
  const [penColor, setPenColor] = useState('#ffd86b');
  const [showNotes, setShowNotes] = useState(false);
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const resize = () => {
      const box = c.parentElement?.getBoundingClientRect();
      if (!box) return;
      c.width = Math.max(1, Math.round(box.width));
      c.height = Math.max(1, Math.round(box.height));
    };
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  useEffect(() => {
    // Clear annotations cleanly when changing slide
    const c = canvasRef.current;
    if (c) c.getContext('2d').clearRect(0, 0, c.width, c.height);
  }, [index]);

  const handlePointer = (e) => {
    if (drawMode === 'none') return;
    const c = canvasRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const ctx = c.getContext('2d');

    if (e.type === 'pointerdown') {
      drawingRef.current = true;
      ctx.beginPath();
      ctx.moveTo(x, y);
      return;
    }
    if (!drawingRef.current) return;
    if (e.type === 'pointerup' || e.type === 'pointerleave') {
      drawingRef.current = false;
      return;
    }

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (drawMode === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = 24;
      ctx.strokeStyle = 'rgba(0,0,0,1)';
    } else if (drawMode === 'highlighter') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineWidth = 18;
      ctx.strokeStyle = penColor + '55';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = penColor;
    }
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  return (
    <>
      <canvas
        ref={canvasRef}
        className={`presenter-draw-canvas ${drawMode !== 'none' ? 'is-active' : ''}`}
        onPointerDown={handlePointer}
        onPointerMove={handlePointer}
        onPointerUp={handlePointer}
        onPointerLeave={handlePointer}
      />

      {showNotes && slideNote && (
        <div className="presenter-notes-card">
          <strong>Ma’ruzachi eslatmasi ({index + 1}/{total})</strong>
          <p>{slideNote}</p>
        </div>
      )}

      <div className="fullscreen-controls presenter-bar">
        <button aria-label="Oldingi slayd" disabled={index === 0} onClick={onPrev}><ArrowLeft size={18} /></button>
        <span>{index + 1} / {total} · {timeText}</span>
        <button aria-label="Keyingi slayd" disabled={index === total - 1} onClick={onNext}><ArrowRight size={18} /></button>
        <button aria-label="Pauza" onClick={onTogglePause}>{paused ? <Play size={16} /> : <Pause size={16} />}</button>
        <button aria-label="Teatr kirishini qayta ko‘rish" title="Kirish animatsiyasi" onClick={onReplayIntro}><RotateCcw size={16} /></button>
        <button className={drawMode === 'pen' ? 'is-active' : ''} title="Ruchka" onClick={() => setDrawMode(m => m === 'pen' ? 'none' : 'pen')}><Pen size={16} /></button>
        <button className={drawMode === 'highlighter' ? 'is-active' : ''} title="Marker" onClick={() => setDrawMode(m => m === 'highlighter' ? 'none' : 'highlighter')}><Highlighter size={16} /></button>
        <button className={drawMode === 'eraser' ? 'is-active' : ''} title="O‘chirg‘ich" onClick={() => setDrawMode(m => m === 'eraser' ? 'none' : 'eraser')}><Eraser size={16} /></button>
        {drawMode !== 'none' && (
          <>
            <input aria-label="Ruchka rangi" type="color" value={penColor} onChange={e => setPenColor(e.target.value)} style={{ width: 28, height: 28, padding: 0, border: 0 }} />
            <button title="Chizilganlarni tozalash" onClick={() => {
              const c = canvasRef.current;
              if (c) c.getContext('2d').clearRect(0, 0, c.width, c.height);
            }}><Trash2 size={15} /></button>
          </>
        )}
        <button className={showNotes ? 'is-active' : ''} title="Eslatmalar" onClick={() => setShowNotes(v => !v)}>Eslatma</button>
        <button aria-label="Taqdimot rejimidan chiqish" onClick={onExit}><X size={18} /></button>
      </div>
    </>
  );
}
