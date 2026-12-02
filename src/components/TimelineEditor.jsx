import { useEffect, useRef, useState } from 'react';
import { Copy, Pause, Play, Plus, Repeat, Scissors, Trash2 } from 'lucide-react';
import { EASINGS, TIMELINE_TRACKS, splitClipAt } from '../engine/timelineModel';

export default function TimelineEditor({
  timeline,
  onChange,
  playhead = 0,
  playing = false,
  onPlayToggle,
  onScrub,
}) {
  const [selectedClipId, setSelectedClipId] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [newTrack, setNewTrack] = useState('bodyMotion');
  const dragRef = useRef(null);
  const rulerRef = useRef(null);

  const duration = timeline?.duration || 15;
  const clips = timeline?.clips || [];
  const selectedClip = clips.find(c => c.id === selectedClipId);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const next = playhead + dt;
      if (next >= duration) {
        if (timeline?.loop) onScrub?.(0);
        else onPlayToggle?.(false);
      } else {
        onScrub?.(next);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, playhead, duration, timeline?.loop, onScrub, onPlayToggle]);

  const updateClips = (nextClips) => onChange({ ...timeline, clips: nextClips });

  const addClip = () => {
    const start = Number(Math.min(duration - 1.5, Math.max(0, playhead)).toFixed(2));
    const clip = {
      id: `tl-${crypto.randomUUID().slice(0, 6)}`,
      track: newTrack,
      label: `Yangi (${TIMELINE_TRACKS.find(t => t.id === newTrack)?.label || newTrack})`,
      start,
      end: Number(Math.min(duration, start + 2.2).toFixed(2)),
      easing: 'easeInOut',
      value: {},
      keyframes: [{ t: start, v: 0 }, { t: Number(Math.min(duration, start + 2.2).toFixed(2)), v: 1 }],
    };
    updateClips([...clips, clip]);
    setSelectedClipId(clip.id);
  };

  const handleRulerPointer = (e) => {
    if (!rulerRef.current) return;
    const rect = rulerRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    onScrub?.(Number((ratio * duration).toFixed(2)));
  };

  const onClipPointerDown = (e, clip, mode = 'move') => {
    e.stopPropagation();
    setSelectedClipId(clip.id);
    const lane = e.currentTarget.closest('.tl-lane-bars');
    if (!lane) return;
    const laneWidth = lane.getBoundingClientRect().width;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      id: clip.id,
      mode,
      startX: e.clientX,
      origStart: clip.start,
      origEnd: clip.end,
      laneWidth,
    };
  };

  const onClipPointerMove = (e) => {
    const d = dragRef.current;
    if (!d) return;
    const dt = ((e.clientX - d.startX) / d.laneWidth) * duration;
    updateClips(clips.map(c => {
      if (c.id !== d.id) return c;
      if (d.mode === 'move') {
        const len = d.origEnd - d.origStart;
        const ns = Math.max(0, Math.min(duration - len, d.origStart + dt));
        return { ...c, start: Number(ns.toFixed(2)), end: Number((ns + len).toFixed(2)) };
      }
      const ne = Math.max(d.origStart + 0.25, Math.min(duration, d.origEnd + dt));
      return { ...c, end: Number(ne.toFixed(2)) };
    }));
  };

  return (
    <div className="timeline-editor">
      <div className="tl-toolbar">
        <button type="button" className="btn-accent" onClick={() => onPlayToggle?.(!playing)}>
          {playing ? <><Pause size={13} /> Pauza</> : <><Play size={13} /> Ijro</>}
        </button>
        <button
          type="button"
          className={timeline?.loop ? 'is-active' : ''}
          onClick={() => onChange({ ...timeline, loop: !timeline?.loop })}
        >
          <Repeat size={13} /> Takrorlash
        </button>
        <span className="tl-timecode">{playhead.toFixed(2)}s / {duration.toFixed(1)}s</span>

        <select aria-label="Track tanlash" value={newTrack} onChange={e => setNewTrack(e.target.value)}>
          {TIMELINE_TRACKS.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
        </select>
        <button type="button" onClick={addClip}><Plus size={13} /> Klip</button>

        {selectedClip && (
          <>
            <button type="button" onClick={() => updateClips(splitClipAt(clips, selectedClip.id, playhead))}>
              <Scissors size={13} /> Bo‘lish
            </button>
            <button type="button" onClick={() => {
              const dup = { ...selectedClip, id: `tl-${crypto.randomUUID().slice(0, 6)}`, start: Math.min(duration - 1, selectedClip.end), end: Math.min(duration, selectedClip.end + (selectedClip.end - selectedClip.start)) };
              updateClips([...clips, dup]);
            }}>
              <Copy size={13} /> Nusxa
            </button>
            <select
              aria-label="Easing"
              value={selectedClip.easing || 'linear'}
              onChange={e => updateClips(clips.map(c => c.id === selectedClip.id ? { ...c, easing: e.target.value } : c))}
            >
              {Object.keys(EASINGS).map(ez => <option key={ez} value={ez}>{ez}</option>)}
            </select>
            <button type="button" onClick={() => { updateClips(clips.filter(c => c.id !== selectedClip.id)); setSelectedClipId(null); }}>
              <Trash2 size={13} />
            </button>
          </>
        )}

        <label className="tl-zoom">
          Zoom
          <input type="range" min="1" max="2.5" step="0.25" value={zoom} onChange={e => setZoom(Number(e.target.value))} />
        </label>
      </div>

      <div className="tl-scroll">
        <div className="tl-grid" style={{ width: `${zoom * 100}%` }}>
          <div className="tl-header-row">
            <div className="tl-track-label">Tracklar (12)</div>
            <div ref={rulerRef} className="tl-ruler" onPointerDown={handleRulerPointer}>
              {Array.from({ length: Math.ceil(duration) + 1 }, (_, sec) => (
                <span key={sec} style={{ left: `${(sec / duration) * 100}%` }}>{sec}s</span>
              ))}
              <div className="tl-playhead-pin" style={{ left: `${(playhead / duration) * 100}%` }} />
            </div>
          </div>

          {TIMELINE_TRACKS.map(track => (
            <div key={track.id} className="tl-row">
              <div className="tl-track-label">
                <i style={{ background: track.color }} />
                <span>{track.label}</span>
              </div>
              <div
                className="tl-lane-bars"
                onPointerMove={onClipPointerMove}
                onPointerUp={() => { dragRef.current = null; }}
              >
                <div className="tl-playhead-line" style={{ left: `${(playhead / duration) * 100}%` }} />
                {clips.filter(c => c.track === track.id).map(clip => {
                  const leftPct = (clip.start / duration) * 100;
                  const widthPct = Math.max(2, ((clip.end - clip.start) / duration) * 100);
                  return (
                    <div
                      key={clip.id}
                      className={`tl-clip ${selectedClipId === clip.id ? 'is-selected' : ''}`}
                      style={{ left: `${leftPct}%`, width: `${widthPct}%`, background: track.color + '44', borderColor: track.color }}
                      onPointerDown={e => onClipPointerDown(e, clip, 'move')}
                    >
                      <span>{clip.label}</span>
                      {(clip.keyframes || []).map((kf, ki) => (
                        <em key={ki} className="tl-kf" style={{ left: `${((kf.t - clip.start) / Math.max(0.1, clip.end - clip.start)) * 100}%` }} />
                      ))}
                      <i className="tl-trim-r" onPointerDown={e => onClipPointerDown(e, clip, 'trim')} />
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
