import { useEffect, useRef, useState } from 'react';
import {
  AlignCenter, AlignLeft, AlignRight, Copy, Eye, EyeOff, FlipHorizontal,
  FlipVertical, Grid, Lock, Redo2, Scissors, Sparkles, Trash2, Undo2, Unlock,
} from 'lucide-react';
import { resolveMediaUrl, saveMediaAsset } from './engine/projectStore';
import BackgroundRemoverModal from './components/BackgroundRemoverModal';
import AssetLibraryModal from './components/AssetLibraryModal';

const kinds = {
  text: 'Matn',
  rectangle: 'To‘rtburchak',
  circle: 'Doira',
  star: 'Yulduz',
  arrow: 'Strelka',
  image: 'Rasm / GIF / WebP',
  video: 'Video',
  table: 'Jadval',
  chart: 'Diagramma',
};

const ANIMATIONS = [
  ['none', 'Animatsiyasiz'],
  ['entrance', 'Kirish (Entrance)'],
  ['exit', 'Chiqish (Exit)'],
  ['bounce', 'Sakrash (Bounce)'],
  ['float', 'Suzish (Float)'],
  ['pulse', 'Puls (Pulse)'],
  ['rotate', 'Aylanish (Rotate)'],
  ['fade', 'Yumshoq paydo (Fade)'],
  ['slide', 'Siljish (Slide)'],
  ['shake', 'Titrash (Shake)'],
  ['highlight', 'Yoritish (Highlight)'],
];

const MASKS = [
  ['none', 'Asl shakl'],
  ['rounded', 'Yumaloq burchak'],
  ['circle', 'Doira niqob'],
  ['star', 'Yulduz niqob'],
];

const maxLayers = 40;
const colorPattern = /^#[\da-f]{6}$/i;
const number = (value, min, max, fallback) =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;

const safeUrl = (url) =>
  typeof url === 'string' &&
  (/^(data:image\/(webp|png|jpeg|gif|svg\+xml)|blob:|\/assets\/)/.test(url));

export function cleanLayers(layers) {
  if (!Array.isArray(layers)) return [];
  return layers
    .filter(layer => layer && Object.hasOwn(kinds, layer.kind))
    .slice(0, maxLayers)
    .map((layer, index) => {
      const width = number(layer.width, 3, 100, 25);
      const height = number(layer.height, 3, 100, 15);
      return {
        id: layer.id || `layer-${index}`,
        kind: layer.kind,
        x: number(layer.x, 0, 100 - width, 10),
        y: number(layer.y, 0, 100 - height, 35),
        width,
        height,
        rotation: number(layer.rotation, -180, 180, 0),
        opacity: number(layer.opacity, 0.05, 1, 1),
        flipX: Boolean(layer.flipX),
        flipY: Boolean(layer.flipY),
        locked: Boolean(layer.locked),
        hidden: Boolean(layer.hidden),
        groupId: layer.groupId || null,
        color: colorPattern.test(layer.color) ? layer.color : '#ffd88e',
        bgColor: colorPattern.test(layer.bgColor) ? layer.bgColor : '#3a1b66',
        size: number(layer.size, 1.2, 14, 4),
        lineHeight: number(layer.lineHeight, 0.9, 2.2, 1.18),
        textShadow: Boolean(layer.textShadow),
        borderWidth: number(layer.borderWidth, 0, 12, 0),
        borderColor: colorPattern.test(layer.borderColor) ? layer.borderColor : '#ffe299',
        shadow: Boolean(layer.shadow),
        brightness: number(layer.brightness, 40, 180, 100),
        contrast: number(layer.contrast, 40, 180, 100),
        saturation: number(layer.saturation, 0, 200, 100),
        blur: number(layer.blur, 0, 12, 0),
        mask: MASKS.some(([id]) => id === layer.mask) ? layer.mask : 'none',
        animation: ANIMATIONS.some(([id]) => id === layer.animation) ? layer.animation : 'none',
        text: typeof layer.text === 'string' ? layer.text.slice(0, 600) : '',
        image: safeUrl(layer.image) ? layer.image : undefined,
        processedImage: safeUrl(layer.processedImage) ? layer.processedImage : undefined,
        mediaId: layer.mediaId || undefined,
        video: safeUrl(layer.video) ? layer.video : undefined,
        crop: Array.from({ length: 4 }, (_, i) => number(layer.crop?.[i], 0, 45, 0)),
        tableData: Array.isArray(layer.tableData) ? layer.tableData : [['Ko‘rsatkich', '2025', '2026'], ['Daromad', '359,8', '368,9'], ['Xarajat', '383,9', '402,7']],
        chartData: Array.isArray(layer.chartData) ? layer.chartData : [{ label: 'A', v: 65 }, { label: 'B', v: 92 }, { label: 'C', v: 48 }],
      };
    });
}

function HydratedMedia({ layer, style }) {
  const [resolvedUrl, setResolvedUrl] = useState(layer.processedImage || layer.image || layer.video || '');
  useEffect(() => {
    if (layer.processedImage) {
      setResolvedUrl(layer.processedImage);
      return;
    }
    if (layer.mediaId && (!layer.image || layer.image.startsWith('blob:'))) {
      resolveMediaUrl(layer.mediaId).then(u => { if (u) setResolvedUrl(u); });
    } else {
      setResolvedUrl(layer.image || layer.video || '');
    }
  }, [layer.processedImage, layer.image, layer.video, layer.mediaId]);

  if (layer.kind === 'video') {
    return <video src={resolvedUrl} autoPlay muted loop playsInline style={{ width: '100%', height: '100%', objectFit: 'contain', ...style }} />;
  }
  return <img draggable={false} src={resolvedUrl} alt="" style={style} />;
}

export function SlideLayers({ layers, selectedIds = [], selected, onPointer, onSelect, highlightedId, onResizeHandle, onRotateHandle }) {
  if (!layers?.length) return null;
  const activeSet = new Set(selectedIds.length ? selectedIds : selected ? [selected] : []);

  return (
    <div className={`slide-layers${onPointer ? ' slide-layers--editable' : ''}`}>
      {layers.map((layer) => {
        if (layer.hidden && !onPointer) return null;
        const isSelected = activeSet.has(layer.id);
        const isHighlighted = highlightedId && highlightedId === layer.id;
        const maskRadius = layer.mask === 'circle' ? '50%' : layer.mask === 'rounded' ? '14px' : undefined;
        const maskClip = layer.mask === 'star'
          ? 'polygon(50% 0%,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)'
          : undefined;

        const transform = [
          layer.rotation ? `rotate(${layer.rotation}deg)` : '',
          layer.flipX ? 'scaleX(-1)' : '',
          layer.flipY ? 'scaleY(-1)' : '',
        ].filter(Boolean).join(' ') || undefined;

        const filter = [
          layer.brightness && layer.brightness !== 100 ? `brightness(${layer.brightness}%)` : '',
          layer.contrast && layer.contrast !== 100 ? `contrast(${layer.contrast}%)` : '',
          layer.saturation !== undefined && layer.saturation !== 100 ? `saturate(${layer.saturation}%)` : '',
          layer.blur ? `blur(${layer.blur}px)` : '',
        ].filter(Boolean).join(' ') || undefined;

        const style = {
          left: layer.x + '%',
          top: layer.y + '%',
          width: layer.width + '%',
          height: layer.height + '%',
          color: layer.color,
          opacity: layer.hidden ? 0.3 : (layer.opacity ?? 1),
          transform,
          borderRadius: maskRadius,
          border: layer.borderWidth ? `${layer.borderWidth}px solid ${layer.borderColor || '#ffe299'}` : undefined,
          boxShadow: layer.shadow ? '0 10px 24px rgba(0,0,0,0.48)' : undefined,
          lineHeight: layer.lineHeight || 1.18,
          textShadow: layer.textShadow ? '0 3px 10px rgba(0,0,0,0.75)' : undefined,
          '--layer-size': (layer.size || 4) + 'cqw',
        };

        const animClass = layer.animation && layer.animation !== 'none' ? ` layer-anim-${layer.animation}` : '';
        const cls = `slide-layer layer-${layer.kind}${animClass}${isSelected ? ' layer-selected' : ''}${isHighlighted ? ' explain-highlight' : ''}`;

        let content = null;
        if (layer.kind === 'text') content = layer.text;
        else if (layer.kind === 'star') content = '★';
        else if (layer.kind === 'arrow') content = '➔';
        else if (layer.kind === 'image' || layer.kind === 'video') {
          const crop = (layer.crop || [0, 0, 0, 0]).map(x => x + '%').join(' ');
          content = (
            <HydratedMedia
              layer={layer}
              style={{
                clipPath: maskClip || `inset(${crop})`,
                filter,
                borderRadius: maskRadius,
              }}
            />
          );
        } else if (layer.kind === 'table') {
          content = (
            <table className="layer-table-el">
              <tbody>
                {(layer.tableData || []).map((row, ri) => (
                  <tr key={ri}>{row.map((cell, ci) => <td key={ci}>{cell}</td>)}</tr>
                ))}
              </tbody>
            </table>
          );
        } else if (layer.kind === 'chart') {
          const maxV = Math.max(1, ...(layer.chartData || []).map(d => Number(d.v) || 0));
          content = (
            <div className="layer-mini-chart">
              {(layer.chartData || []).map((d, i) => (
                <div key={i} className="layer-mini-bar-col">
                  <div className="layer-mini-bar" style={{ height: `${(Number(d.v) / maxV) * 100}%`, background: layer.color || '#ffd88e' }} />
                  <span>{d.label}</span>
                </div>
              ))}
            </div>
          );
        } else {
          content = <span className="layer-shape" />;
        }

        if (!onPointer) {
          return <div {...{ style, className: cls }} key={layer.id} data-explain-id={layer.id}>{content}</div>;
        }

        return (
          <div
            key={layer.id}
            style={style}
            className={cls}
            role="button"
            tabIndex={0}
            aria-label={kinds[layer.kind] + (layer.text ? ' · ' + layer.text : '')}
            onClick={(e) => onSelect?.(layer.id, e.shiftKey)}
            onPointerDown={(event) => onPointer(event, layer)}
          >
            {content}
            {isSelected && !layer.locked && onResizeHandle && (
              <>
                <span className="resize-handle rh-se" onPointerDown={(e) => { e.stopPropagation(); onResizeHandle(e, layer, 'se'); }} />
                <span className="resize-handle rh-nw" onPointerDown={(e) => { e.stopPropagation(); onResizeHandle(e, layer, 'nw'); }} />
                <span className="rotate-handle" title="Aylantirish" onPointerDown={(e) => { e.stopPropagation(); onRotateHandle?.(e, layer); }}>↻</span>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}

async function prepareUpload(file) {
  const isGifOrAnim = file.type === 'image/gif' || file.name.toLowerCase().endsWith('.gif') || file.type === 'image/webp';
  const isVideo = file.type.startsWith('video/');
  const isAudio = file.type.startsWith('audio/');
  if (isVideo || isAudio || isGifOrAnim || file.type === 'image/svg+xml') {
    const saved = await saveMediaAsset(file, 'Uploaded');
    return {
      kind: isVideo ? 'video' : 'image',
      url: saved.url,
      mediaId: saved.id,
      aspect: 1.5,
    };
  }
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
    throw new Error('PNG, JPEG, WebP, GIF, SVG yoki MP4/WebM fayl tanlang.');
  }
  const saved = await saveMediaAsset(file, 'Uploaded');
  const bitmap = await createImageBitmap(file);
  const aspect = bitmap.width / Math.max(1, bitmap.height);
  bitmap.close();
  return { kind: 'image', url: saved.url, mediaId: saved.id, aspect };
}

export default function SlideLayerEditor({ slide, onChange, theme, clipboard, onClipboard, slidesCount = 1, onMoveLayerToSlide }) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [snapGrid, setSnapGrid] = useState(true);
  const [guides, setGuides] = useState({ x: null, y: null });
  const [history, setHistory] = useState([]);
  const [future, setFuture] = useState([]);
  const [showBgRemover, setShowBgRemover] = useState(false);
  const [showAssetLib, setShowAssetLib] = useState(false);
  const [error, setError] = useState('');
  const preview = useRef(null);
  const drag = useRef(null);
  const input = useRef(null);

  const layers = slide.layers ?? [];
  const primaryId = selectedIds[0] || null;
  const item = layers.find(l => l.id === primaryId);
  const room = layers.length < maxLayers;

  const commitLayers = (nextLayers) => {
    setHistory(h => [...h.slice(-24), layers]);
    setFuture([]);
    onChange({ layers: nextLayers });
  };

  const undo = () => {
    if (!history.length) return;
    const prev = history.at(-1);
    setFuture(f => [layers, ...f.slice(0, 24)]);
    setHistory(h => h.slice(0, -1));
    onChange({ layers: prev });
  };

  const redo = () => {
    if (!future.length) return;
    const next = future[0];
    setHistory(h => [...h.slice(-24), layers]);
    setFuture(f => f.slice(1));
    onChange({ layers: next });
  };

  function add(kind, fields = {}) {
    if (!room) return;
    const id = `layer-${crypto.randomUUID().slice(0, 8)}`;
    const offset = (layers.length % 7) * 3;
    const next = [
      ...layers,
      {
        kind,
        x: 12 + offset,
        y: 35 + offset,
        width: kind === 'text' ? 36 : kind === 'table' || kind === 'chart' ? 38 : 20,
        height: kind === 'text' ? 14 : kind === 'table' || kind === 'chart' ? 28 : 22,
        size: 4,
        rotation: 0,
        opacity: 1,
        color: '#ffd88e',
        text: kind === 'text' ? 'Yangi matn' : '',
        crop: [0, 0, 0, 0],
        animation: 'none',
        mask: 'none',
        ...fields,
        id,
      },
    ];
    commitLayers(next);
    setSelectedIds([id]);
  }

  function update(id, fields, recordHistory = false) {
    const next = layers.map((layer) => {
      if (layer.id !== id) return layer;
      const merged = { ...layer, ...fields };
      return {
        ...merged,
        x: number(merged.x, 0, 100 - merged.width, 0),
        y: number(merged.y, 0, 100 - merged.height, 0),
      };
    });
    if (recordHistory) commitLayers(next);
    else onChange({ layers: next });
  }

  function selectLayer(id, multi) {
    if (!multi) {
      setSelectedIds([id]);
      return;
    }
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }

  function movePointer(event) {
    if (!drag.current || drag.current.pointer !== event.pointerId) return;
    const d = drag.current;
    if (d.mode === 'drag') {
      if (d.locked) return;
      let nx = d.left + ((event.clientX - d.px) * 100) / d.width;
      let ny = d.top + ((event.clientY - d.py) * 100) / d.height;
      if (snapGrid) {
        nx = Math.round(nx * 2) / 2;
        ny = Math.round(ny * 2) / 2;
      }
      const cx = nx + d.lw / 2;
      const cy = ny + d.lh / 2;
      let gx = null;
      let gy = null;
      if (Math.abs(cx - 50) < 1.6) { nx = 50 - d.lw / 2; gx = 50; }
      if (Math.abs(cy - 50) < 1.6) { ny = 50 - d.lh / 2; gy = 50; }
      setGuides({ x: gx, y: gy });
      update(d.id, { x: nx, y: ny });
    } else if (d.mode === 'resize') {
      const dx = ((event.clientX - d.px) * 100) / d.width;
      const dy = ((event.clientY - d.py) * 100) / d.height;
      if (d.handle === 'se') {
        update(d.id, {
          width: number(d.lw + dx, 4, 100 - d.left, d.lw),
          height: number(d.lh + dy, 4, 100 - d.top, d.lh),
        });
      } else {
        const nw = number(d.lw - dx, 4, d.left + d.lw, d.lw);
        const nh = number(d.lh - dy, 4, d.top + d.lh, d.lh);
        update(d.id, { x: d.left + (d.lw - nw), y: d.top + (d.lh - nh), width: nw, height: nh });
      }
    } else if (d.mode === 'rotate') {
      const box = preview.current.getBoundingClientRect();
      const cx = box.left + ((d.left + d.lw / 2) / 100) * box.width;
      const cy = box.top + ((d.top + d.lh / 2) / 100) * box.height;
      const deg = Math.round((Math.atan2(event.clientY - cy, event.clientX - cx) * 180) / Math.PI + 90);
      update(d.id, { rotation: Math.max(-180, Math.min(180, deg)) });
    }
  }

  function endPointer() {
    drag.current = null;
    setGuides({ x: null, y: null });
  }

  function grab(event, layer) {
    if (event.button !== 0 || layer.locked) return;
    if (!selectedIds.includes(layer.id)) setSelectedIds([layer.id]);
    const { width, height } = preview.current.getBoundingClientRect();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      mode: 'drag', pointer: event.pointerId, id: layer.id,
      left: layer.x, top: layer.y, lw: layer.width, lh: layer.height,
      px: event.clientX, py: event.clientY, width, height, locked: layer.locked,
    };
  }

  function startResize(event, layer, handle) {
    const { width, height } = preview.current.getBoundingClientRect();
    preview.current.setPointerCapture(event.pointerId);
    drag.current = {
      mode: 'resize', handle, pointer: event.pointerId, id: layer.id,
      left: layer.x, top: layer.y, lw: layer.width, lh: layer.height,
      px: event.clientX, py: event.clientY, width, height,
    };
  }

  function startRotate(event, layer) {
    preview.current.setPointerCapture(event.pointerId);
    drag.current = {
      mode: 'rotate', pointer: event.pointerId, id: layer.id,
      left: layer.x, top: layer.y, lw: layer.width, lh: layer.height,
    };
  }

  async function fileSelected(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const prepared = await prepareUpload(file);
      const width = prepared.aspect >= 1 ? 28 : Math.max(7, 28 * prepared.aspect);
      const height = Math.min(48, (width * 16) / 9 / prepared.aspect);
      if (prepared.kind === 'video') {
        add('video', { video: prepared.url, mediaId: prepared.mediaId, width, height });
      } else {
        add('image', { image: prepared.url, mediaId: prepared.mediaId, width, height });
      }
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }

  const alignSelected = (mode) => {
    if (!selectedIds.length) return;
    const next = layers.map(l => {
      if (!selectedIds.includes(l.id) || l.locked) return l;
      if (mode === 'left') return { ...l, x: 4 };
      if (mode === 'center') return { ...l, x: (100 - l.width) / 2 };
      if (mode === 'right') return { ...l, x: 96 - l.width };
      if (mode === 'middle') return { ...l, y: (100 - l.height) / 2 };
      return l;
    });
    commitLayers(next);
  };

  const groupSelected = () => {
    if (selectedIds.length < 2) return;
    const gid = `grp-${crypto.randomUUID().slice(0, 6)}`;
    commitLayers(layers.map(l => selectedIds.includes(l.id) ? { ...l, groupId: l.groupId ? null : gid } : l));
  };

  const duplicateItem = () => {
    if (!item || !room) return;
    add(item.kind, { ...item, x: Math.min(90, item.x + 3), y: Math.min(90, item.y + 3) });
  };

  const moveZ = (dir) => {
    if (!item) return;
    const idx = layers.findIndex(l => l.id === item.id);
    if (idx === -1) return;
    const next = [...layers];
    if (dir === 'front') {
      next.splice(idx, 1);
      next.push(item);
    } else if (dir === 'back') {
      next.splice(idx, 1);
      next.unshift(item);
    } else if (dir === 'up' && idx < next.length - 1) {
      [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
    } else if (dir === 'down' && idx > 0) {
      [next[idx], next[idx - 1]] = [next[idx - 1], next[idx]];
    }
    commitLayers(next);
  };

  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (['input', 'textarea', 'select'].includes(tag)) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && item) { e.preventDefault(); duplicateItem(); }
      if (e.key === 'Delete' && selectedIds.length) {
        commitLayers(layers.filter(l => !selectedIds.includes(l.id)));
        setSelectedIds([]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <section className="layer-editor" aria-label="Slayd sahnasini tahrirlash">
      <div className="layer-tools">
        {Object.entries(kinds).map(([kind, label]) => (
          <button
            key={kind}
            type="button"
            disabled={!room}
            onClick={() => (kind === 'image' || kind === 'video' ? input.current.click() : add(kind))}
          >
            + {label}
          </button>
        ))}
        <button type="button" onClick={() => setShowAssetLib(true)}><Sparkles size={13} /> Kutubxona</button>
        <button type="button" disabled={!room || !clipboard} onClick={() => add(clipboard.kind, clipboard)}>Joylash</button>
        <button type="button" disabled={!history.length} onClick={undo} title="Bekor qilish (Ctrl+Z)"><Undo2 size={13} /></button>
        <button type="button" disabled={!future.length} onClick={redo} title="Qaytarish (Ctrl+Y)"><Redo2 size={13} /></button>
        <button type="button" className={snapGrid ? 'is-active' : ''} onClick={() => setSnapGrid(v => !v)} title="Grid snap"><Grid size={13} /></button>
        <input ref={input} type="file" accept="image/*,video/mp4,video/webm" hidden onChange={fileSelected} />
      </div>

      <div className="layer-toolbar-row">
        <label className="layer-free">
          <input type="checkbox" checked={Boolean(slide.freeLayout)} onChange={e => onChange({ freeLayout: e.target.checked })} />
          Erkin joylashuv
        </label>
        {selectedIds.length > 0 && (
          <div className="layer-align-btns">
            <button type="button" title="Chapga tekislash" onClick={() => alignSelected('left')}><AlignLeft size={13} /></button>
            <button type="button" title="Markazga" onClick={() => alignSelected('center')}><AlignCenter size={13} /></button>
            <button type="button" title="O‘ngga" onClick={() => alignSelected('right')}><AlignRight size={13} /></button>
            {selectedIds.length >= 2 && <button type="button" onClick={groupSelected}>Guruhlash</button>}
          </div>
        )}
      </div>

      <div
        ref={preview}
        className={`layer-preview studio-velvet${snapGrid ? ' has-grid' : ''}`}
        data-font={theme.font}
        data-velvet={theme.velvet}
        onPointerMove={movePointer}
        onPointerUp={endPointer}
        onLostPointerCapture={endPointer}
        onPointerDown={e => { if (e.target === e.currentTarget) setSelectedIds([]); }}
      >
        {!slide.freeLayout && (
          <div className="layer-preview-copy">
            <strong>{slide.title || 'Slayd sarlavhasi'}</strong>
            <p>{slide.lead}</p>
            {slide.facts.filter(Boolean).slice(0, 6).map((fact, i) => <span key={i}>{fact}</span>)}
          </div>
        )}
        <SlideLayers
          layers={layers}
          selectedIds={selectedIds}
          onPointer={grab}
          onSelect={selectLayer}
          onResizeHandle={startResize}
          onRotateHandle={startRotate}
        />
        {guides.x !== null && <div className="smart-guide-v" style={{ left: guides.x + '%' }} />}
        {guides.y !== null && <div className="smart-guide-h" style={{ top: guides.y + '%' }} />}
      </div>

      {item && (
        <div className="layer-inspector">
          {item.kind === 'text' && (
            <label>
              Matn
              <textarea value={item.text} maxLength={600} rows={2} onChange={e => update(item.id, { text: e.target.value })} />
            </label>
          )}
          <div className="layer-quick-toggles">
            <label>Rang <input type="color" value={item.color || '#ffd88e'} onChange={e => update(item.id, { color: e.target.value })} /></label>
            <label>
              Animatsiya
              <select value={item.animation || 'none'} onChange={e => update(item.id, { animation: e.target.value })}>
                {ANIMATIONS.map(([k, lbl]) => <option key={k} value={k}>{lbl}</option>)}
              </select>
            </label>
            {item.kind === 'image' && (
              <label>
                Niqob (Mask)
                <select value={item.mask || 'none'} onChange={e => update(item.id, { mask: e.target.value })}>
                  {MASKS.map(([k, lbl]) => <option key={k} value={k}>{lbl}</option>)}
                </select>
              </label>
            )}
          </div>

          <div className="layer-sliders">
            {[
              ['X', item.x, 0, 100 - item.width, 0.5, v => update(item.id, { x: v }), '%'],
              ['Y', item.y, 0, 100 - item.height, 0.5, v => update(item.id, { y: v }), '%'],
              ['Eni', item.width, 3, 100, 0.5, v => update(item.id, { width: v }), '%'],
              ['Bo‘yi', item.height, 3, 100, 0.5, v => update(item.id, { height: v }), '%'],
              ['Burilish', item.rotation ?? 0, -180, 180, 1, v => update(item.id, { rotation: v }), '°'],
              ['Shaffoflik', Math.round((item.opacity ?? 1) * 100), 10, 100, 2, v => update(item.id, { opacity: v / 100 }), '%'],
              ...(item.kind === 'text' ? [
                ['Shrift', item.size, 1.2, 14, 0.2, v => update(item.id, { size: v }), 'cqw'],
                ['Qator oralig‘i', item.lineHeight ?? 1.18, 0.9, 2.2, 0.05, v => update(item.id, { lineHeight: v }), ''],
              ] : []),
              ...(item.kind === 'image' ? [
                ['Yorqinlik', item.brightness ?? 100, 40, 180, 2, v => update(item.id, { brightness: v }), '%'],
                ['Kontrast', item.contrast ?? 100, 40, 180, 2, v => update(item.id, { contrast: v }), '%'],
                ['To‘yinganlik', item.saturation ?? 100, 0, 200, 5, v => update(item.id, { saturation: v }), '%'],
                ['Qirqish (Tepa)', item.crop?.[0] ?? 0, 0, 45, 1, v => update(item.id, { crop: [v, item.crop[1], item.crop[2], item.crop[3]] }), '%'],
                ['Qirqish (O‘ng)', item.crop?.[1] ?? 0, 0, 45, 1, v => update(item.id, { crop: [item.crop[0], v, item.crop[2], item.crop[3]] }), '%'],
                ['Qirqish (Past)', item.crop?.[2] ?? 0, 0, 45, 1, v => update(item.id, { crop: [item.crop[0], item.crop[1], v, item.crop[3]] }), '%'],
                ['Qirqish (Chap)', item.crop?.[3] ?? 0, 0, 45, 1, v => update(item.id, { crop: [item.crop[0], item.crop[1], item.crop[2], v] }), '%'],
              ] : []),
            ].map(([label, value, min, max, step, apply, unit]) => (
              <label key={label}>
                {label} <output>{Math.round(value * 10) / 10}{unit}</output>
                <input type="range" min={min} max={max} step={step} value={value} onChange={e => apply(Number(e.target.value))} />
              </label>
            ))}
          </div>

          <div className="layer-tools">
            <button type="button" onClick={() => update(item.id, { flipX: !item.flipX }, true)} title="Gorizontal ag‘darish"><FlipHorizontal size={13} /></button>
            <button type="button" onClick={() => update(item.id, { flipY: !item.flipY }, true)} title="Vertikal ag‘darish"><FlipVertical size={13} /></button>
            <button type="button" onClick={() => update(item.id, { locked: !item.locked }, true)}>{item.locked ? <Lock size={13} /> : <Unlock size={13} />} {item.locked ? 'Qulfda' : 'Qulflash'}</button>
            <button type="button" onClick={() => update(item.id, { hidden: !item.hidden }, true)}>{item.hidden ? <EyeOff size={13} /> : <Eye size={13} />}</button>
            {item.kind === 'image' && (
              <button type="button" className="btn-accent" onClick={() => setShowBgRemover(true)}>
                <Scissors size={13} /> Fonni olib tashlash
              </button>
            )}
            <button type="button" onClick={() => moveZ('front')}>Oldinga</button>
            <button type="button" onClick={() => moveZ('back')}>Orqaga</button>
            <button type="button" onClick={duplicateItem}><Copy size={13} /> Nusxa</button>
            <button type="button" onClick={() => { onClipboard?.(item); commitLayers(layers.filter(l => l.id !== item.id)); setSelectedIds([]); }}>Kesish</button>
            {slidesCount > 1 && onMoveLayerToSlide && (
              <select
                aria-label="Boshqa slaydga ko‘chirish"
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value !== '') {
                    onMoveLayerToSlide(item, Number(e.target.value));
                    commitLayers(layers.filter(l => l.id !== item.id));
                    setSelectedIds([]);
                  }
                }}
              >
                <option value="" disabled>Slaydga ko‘chirish...</option>
                {Array.from({ length: slidesCount }, (_, si) => (
                  <option key={si} value={si}>{si + 1}-slaydga ko‘chirish</option>
                ))}
              </select>
            )}
            <button type="button" onClick={() => { commitLayers(layers.filter(l => l.id !== item.id)); setSelectedIds([]); }}>
              <Trash2 size={13} /> O‘chirish
            </button>
          </div>
        </div>
      )}

      {error && <p role="alert">{error}</p>}
      {showBgRemover && item?.image && (
        <BackgroundRemoverModal
          imageUrl={item.processedImage || item.image}
          onApply={(cleanedUrl) => {
            update(item.id, { processedImage: cleanedUrl }, true);
            setShowBgRemover(false);
          }}
          onClose={() => setShowBgRemover(false)}
        />
      )}
      {showAssetLib && (
        <AssetLibraryModal
          onSelectAsset={(asset) => {
            if (asset.type === 'video') add('video', { video: asset.url, mediaId: asset.mediaId, width: 32, height: 24 });
            else if (asset.type === 'image') add('image', { image: asset.url, mediaId: asset.mediaId, width: 24, height: 24 });
            setShowAssetLib(false);
          }}
          onClose={() => setShowAssetLib(false)}
        />
      )}
    </section>
  );
}
