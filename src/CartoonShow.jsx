import { useEffect, useRef, useState } from 'react';
import './cartoon.css';

const spokenLine = 'Tushunarli bo‘ldimi? Unda keyingi sahifani birga ko‘raylik!';
const reactions = ['Qanday fikrdasiz?', 'Bu qismi tushunarlimi?', 'Birgalikda eslab qolamiz!'];
const smooth = t => t * t * (3 - 2 * t);
const between = (x, a, b) => smooth(Math.max(0, Math.min(1, (x - a) / (b - a))));
const mix = (a, b, t) => a + (b - a) * t;

export function StageControls({ duration, seconds, onDuration, paused, onPause, onPreview, voice, onVoice }) {
  return <div className="cartoon-controls" aria-label="Multfilm rejimi">
    <label>
      <span>🎬 Multfilm</span>
      <select aria-label="Multfilm davomiyligi" value={duration} onChange={e => onDuration(Number(e.target.value))}>
        <option value={0}>Qo‘lda</option>
        <option value={90}>90 soniya</option>
        <option value={120}>120 soniya</option>
      </select>
    </label>
    {duration > 0 && <>
      <span className="cartoon-countdown" aria-label="Qolgan vaqt">{Math.max(0,duration-seconds)} s</span>
      <button type="button" onClick={onPause}>{paused ? 'Davom etish' : 'Pauza'}</button>
      <button type="button" aria-pressed={voice} onClick={onVoice}>{voice ? 'Ovoz yoqilgan' : 'Ovoz o‘chiq'}</button>
      {onPreview && <button type="button" onClick={onPreview}>Keyingi sahna</button>}
    </>}
  </div>;
}

export default function CartoonShow({ mode, variation, sound, paused, onComplete, onSkip }) {
  const [time, setTime] = useState(0);
  const played = useRef(false);
  const narration = useRef(null);
  const duration = mode === 'entrance' ? 10.3 : mode === 'return' ? 5.3 : 3.8;
  useEffect(() => {
    if (paused) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const delta = (now - last) / 1000;
      last = now;
      if (!document.hidden) setTime(t => Math.min(duration, t + delta));
    }, 56);
    return () => clearInterval(timer);
  }, [duration, paused]);
  useEffect(() => {
    if (time >= duration && !played.current) {
      played.current = true;
      onComplete();
    }
  }, [duration, time, onComplete]);

  const speaking = mode === 'entrance' && time >= 6.1;
  useEffect(() => {
    if (!speaking || !sound || paused) return;
    const voice = narration.current;
    if (!voice) return;
    voice.currentTime = Math.max(0, time - 6.1);
    voice.play().catch(() => {});
    return () => voice.pause();
    // Play the dialogue once per cue, and resume at the current frame after a pause.
  }, [speaking, sound, paused]);

  const outbound = mode === 'entrance';
  const returning = mode === 'return';
  const audience = mode === 'audience';
  const route = outbound ? time : returning ? Math.max(0, 6.2 - time * 1.28) : 0;
  const crossing = between(route, .95, 2.85);
  const climbing = between(route, 2.85, 4.65);
  const onStage = between(route, 4.65, 5.7);
  const fetchRope = outbound ? between(time, 9.25, 10.3) : 0;
  const x = 14 + 17 * crossing + 15 * climbing + 16 * onStage + 22 * fetchRope;
  const y = 77 - 15 * climbing - 1 * onStage;
  const watch = audience ? Math.sin(Math.PI * time / duration) : 0;
  const closeup = outbound ? between(time, 5.15, 6.1) * (1 - fetchRope) : 0;
  const following = outbound ? between(time, 1.25, 3.2) * (1 - between(time, 4.8, 6.1)) : 0;
  const positionX = audience ? (variation % 2 ? -1 : 1) * 8 * watch : mix(16, -4, crossing) - 3 * following;
  const lineActing = [[5,5,6,5,7,5], [5,7,5,5,6,5], [7,5,6,5,5,7]];
  const frame = route < .28 ? 0 : route < .95 ? 1 : route < 2.85 ? 2 : route < 4.65 ? 3 :
    returning ? 7 : time < 6.1 ? 4 : time > 9.25 ? 7 :
    lineActing[variation % 3][Math.floor((time - 6.1) * 5) % 6];
  const stride = route >= .95 && route < 4.65 ? Math.sin(time * 24) : 0;
  const subtitle = speaking ? spokenLine : audience && time > 1.1 ? reactions[variation % reactions.length] : '';
  const shot = audience ? 'zal' : route < .95 ? 'stol' : route < 2.85 ? 'kuzatuv' : route < 4.65 ? 'zina' : 'sahna';

  return <div className={'cartoon-show cartoon-' + mode} data-shot={shot}>
    <div className="cartoon-camera" style={{
      '--camera-x': positionX + '%', '--camera-y': (2 * following + 2 * closeup - 8 * watch) + '%',
      '--camera-scale': 1.18 + .33 * closeup + .18 * watch + .09 * following,
      '--camera-angle': ((variation % 2 ? 1 : -1) * 9 * following) + 'deg',
      '--focus-x': x + '%', '--focus-y': (y - 10) + '%',
    }}>
      <div className="cartoon-set" />
      {!audience && <div className="cartoon-actor" aria-hidden="true" style={{
        left: x + '%', top: y + '%', '--frame-x': (frame % 4 * 100 / 3) + '%', '--frame-y': (frame > 3 ? 100 : 0) + '%',
        '--step': (stride * 3) + 'px', '--lean': (stride * 3) + 'deg', '--facing': returning && route >= .95 && route < 4.65 ? -1 : 1,
      }} />}
      <div className="cartoon-audience" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => <i key={i} style={{
          '--seat-x': ((i + variation) % 4 * 100 / 3) + '%', '--sway': i % 3 === variation % 3 ? '6deg' : (i % 2 ? '-2deg' : '2deg'),
          '--beat': (2.15 + i % 4 * .37) + 's', '--delay': (-i * .34) + 's',
        }}/>)}
      </div>
    </div>
    {mode === 'entrance' && <audio ref={narration} src="/assets/cartoon-girl-voice.mp3" preload="auto"/>}
    {subtitle && <p className="cartoon-caption" aria-live="polite">{subtitle}</p>}
    <button className="cartoon-skip" type="button" onClick={onSkip}>Kadrni o‘tkazish</button>
  </div>;
}
