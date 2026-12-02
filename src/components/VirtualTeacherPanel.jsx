import { useRef, useState } from 'react';
import { Play, RefreshCw, Upload, Volume2, Plus, Trash2 } from 'lucide-react';
import { ACTION_LABELS_UZ, CHARACTER_ACTIONS, CHARACTER_EXPRESSIONS } from '../engine/characterMotion';
import { synthesizeUzbekSpeech, playWebSpeechFallback } from '../engine/uzbekTts';
import { UZBEK_VOICES } from '../engine/virtualTeacherData';
import { presenters, venues } from '../studioTheme';

export default function VirtualTeacherPanel({
  slideIndex,
  slide,
  teacher,
  onChange,
  onBatchSynthesize,
  onHighlightTarget,
  onTriggerAction,
}) {
  const [busy, setBusy] = useState(false);
  const [batchProgress, setBatchProgress] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const audioRef = useRef(null);
  const fileRef = useRef(null);

  const update = (patch) => onChange({ ...teacher, ...patch });

  async function previewAudio(forceRegen = false) {
    setBusy(true);
    setErrorMsg('');
    setStatusMsg('O‘zbekcha Neural TTS tayyorlanmoqda...');
    try {
      const res = await synthesizeUzbekSpeech({
        text: teacher.narrationScript,
        voiceId: teacher.voiceId,
        rate: teacher.rate ?? 1,
        pitch: teacher.pitch ?? 0,
        slideIndex,
        skipPregenerated: forceRegen,
      });
      if (res.browserSpeech) {
        setStatusMsg('Qurilmadagi mahalliy o‘zbek ovozi ijro etilmoqda.');
        playWebSpeechFallback({ text: res.text, voice: res.voice, rate: res.rate });
      } else {
        setStatusMsg(
          `${res.provider === 'pregenerated-neural' ? 'Tayyor Neural audio' : res.cached ? 'Keshdan olindi' : 'Yangi yaratildi'} · ${res.words?.length || 0} ta so‘z timestamp`
        );
        if (audioRef.current) {
          audioRef.current.src = res.audioUrl;
          audioRef.current.playbackRate = teacher.rate ?? 1;
          audioRef.current.play().catch(() => {});
        }
        onTriggerAction?.('talking');
      }
    } catch (e) {
      setErrorMsg(e.message);
      setStatusMsg('');
    } finally {
      setBusy(false);
    }
  }

  async function importAudio(e) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    const url = URL.createObjectURL(f);
    update({ customAudioUrl: url, customAudioName: f.name });
    setStatusMsg(`Audio yuklandi: ${f.name}`);
    setErrorMsg('');
    if (audioRef.current) {
      audioRef.current.src = url;
      audioRef.current.play().catch(() => {});
    }
  }

  async function runBatchAll() {
    if (!onBatchSynthesize) return;
    setBusy(true);
    setErrorMsg('');
    try {
      await onBatchSynthesize((done, total) => setBatchProgress(`${done} / ${total} slayd ovozlashtirildi`));
      setStatusMsg('Barcha slaydlar muvaffaqiyatli ovozlashtirildi!');
    } catch (e) {
      setErrorMsg(e.message);
    } finally {
      setBusy(false);
      setBatchProgress('');
    }
  }

  const addSegment = () => {
    const seg = {
      id: `seg-${crypto.randomUUID().slice(0, 6)}`,
      keyword: 'muhim',
      action: 'point_right',
      expression: 'smile',
      targetElementId: 'slide-header',
      highlightEffect: 'glow',
      camera: 'stage_center',
    };
    update({ segments: [...(teacher.segments || []), seg] });
  };

  return (
    <div className="studio-panel-stack">
      <div className="studio-section-head">
        <h4>Virtual O‘qituvchi Ssenariysi · {slideIndex + 1}-slayd</h4>
        <small>Slayd matni va o‘qituvchi og‘zaki tushuntirishi mustaqil tahrirlanadi</small>
      </div>

      <div className="studio-grid-2">
        <label>
          O‘qituvchi personaji
          <select
            value={teacher.character}
            onChange={e => {
              const ch = e.target.value;
              const autoVoice = (ch === 'Aziz' || ch === 'Jasur') ? 'uz-UZ-SardorNeural' : 'uz-UZ-MadinaNeural';
              update({ character: ch, voiceId: autoVoice });
            }}
          >
            {presenters.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </label>

        <label>
          O‘zbekcha Neural ovoz
          <select value={teacher.voiceId} onChange={e => update({ voiceId: e.target.value })}>
            {UZBEK_VOICES.map(v => <option key={v.id} value={v.id}>{v.label}</option>)}
          </select>
        </label>

        <label>
          Sahna muhiti (10 xil)
          <select value={teacher.venue} onChange={e => update({ venue: e.target.value })}>
            {venues.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>

        <label>
          Kayfiyat / Mimika
          <select value={teacher.mood} onChange={e => update({ mood: e.target.value })}>
            {CHARACTER_EXPRESSIONS.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </label>
      </div>

      <label>
        O‘qituvchi tushuntirish matni (Slayd matnidan alohida!)
        <textarea
          rows={4}
          value={teacher.narrationScript}
          onChange={e => update({ narrationScript: e.target.value })}
          placeholder="O‘qituvchi talabalarga mavzuni qanday tushuntirishini yozing..."
        />
      </label>

      <div className="studio-grid-2">
        <label>
          Gapirish tezligi: {(teacher.rate ?? 1).toFixed(2)}x
          <input type="range" min="0.7" max="1.4" step="0.05" value={teacher.rate ?? 1} onChange={e => update({ rate: Number(e.target.value) })} />
        </label>
        <label>
          Ovoz toni (Pitch): {teacher.pitch ?? 0} Hz
          <input type="range" min="-20" max="20" step="2" value={teacher.pitch ?? 0} onChange={e => update({ pitch: Number(e.target.value) })} />
        </label>
      </div>

      <div className="inline-btns">
        <button type="button" className="btn-accent" disabled={busy} onClick={() => previewAudio(false)}>
          <Volume2 size={14} /> Ovozni eshitish
        </button>
        <button type="button" disabled={busy} onClick={() => previewAudio(true)}>
          <RefreshCw size={14} /> Qayta generatsiya
        </button>
        <button type="button" disabled={busy} onClick={() => fileRef.current?.click()}>
          <Upload size={14} /> Audio import
        </button>
        <button type="button" disabled={busy} onClick={runBatchAll}>
          <Play size={14} /> Barcha slaydlarni ovozlashtirish
        </button>
        <input ref={fileRef} type="file" accept="audio/*" hidden onChange={importAudio} />
      </div>

      <audio ref={audioRef} controls style={{ width: '100%', height: 32 }} />
      {batchProgress && <p className="studio-info-msg">{batchProgress}</p>}
      {statusMsg && <p className="studio-info-msg">{statusMsg}</p>}
      {errorMsg && <p className="studio-error-msg" role="alert">{errorMsg}</p>}

      <div className="studio-subsection">
        <div className="studio-section-head">
          <h5>Smart Explanation Director (Segmentlar & Ishora)</h5>
          <button type="button" onClick={addSegment}><Plus size={13} /> Segment</button>
        </div>
        <div className="segment-list">
          {(teacher.segments || []).map((seg, idx) => (
            <div key={seg.id || idx} className="segment-row">
              <input
                aria-label="Kalit so‘z"
                value={seg.keyword || ''}
                placeholder="Kalit so‘z..."
                onChange={e => {
                  const next = [...teacher.segments];
                  next[idx] = { ...seg, keyword: e.target.value };
                  update({ segments: next });
                }}
              />
              <select
                value={seg.action || 'point_right'}
                onChange={e => {
                  const next = [...teacher.segments];
                  next[idx] = { ...seg, action: e.target.value };
                  update({ segments: next });
                }}
              >
                {CHARACTER_ACTIONS.map(a => <option key={a} value={a}>{ACTION_LABELS_UZ[a] || a}</option>)}
              </select>
              <input
                aria-label="Nishon element ID"
                value={seg.targetElementId || ''}
                placeholder="Element ID"
                onChange={e => {
                  const next = [...teacher.segments];
                  next[idx] = { ...seg, targetElementId: e.target.value };
                  update({ segments: next });
                }}
              />
              <button type="button" title="Sinab ko‘rish" onClick={() => {
                onTriggerAction?.(seg.action);
                onHighlightTarget?.(seg.targetElementId);
              }}>
                <Play size={12} />
              </button>
              <button type="button" title="O‘chirish" onClick={() => update({ segments: teacher.segments.filter((_, i) => i !== idx) })}>
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
