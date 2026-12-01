import { mouthForTime } from './cartoonSpeech';
import { useEffect, useRef, useState } from 'react';
import './cartoon.css';
import RivePresenter, { warmPresenter } from './RivePresenter';
import { presenters, venues } from './studioTheme';

const stagedAssets = [];
function warmTheater(venue) {
  const backdrop = venue === 'theater' ? 'cartoon-theater-set' : 'studio-' + venue;
  const crowd = venue === 'theater' ? 'cartoon-audience' : 'studio-crowd-' + venue;
  for (const name of [backdrop, crowd, 'cartoon-stairs', 'cartoon-desk', 'cartoon-chair', 'cartoon-lamp']) {
    if (stagedAssets.some(image => image.src.endsWith('/' + name + '.webp'))) continue;
    const image = new Image();
    image.src = '/assets/' + name + '.webp';
    stagedAssets.push(image);
  }
}

const spokenLine = 'Tushunarli bo‘ldimi? Unda keyingi sahifani birga ko‘raylik!';
const reactions = ['Qanday fikrdasiz?', 'Bu qismi tushunarlimi?', 'Birgalikda eslab qolamiz!'];
const smooth = t => t * t * (3 - 2 * t);
const between = (x, a, b) => smooth(Math.max(0, Math.min(1, (x - a) / (b - a))));
const mix = (a, b, t) => a + (b - a) * t;

export function StageControls({ duration, seconds, onDuration, paused, onPause, onPreview, voice, onVoice, theme, onTheme }) {
  return <div className="cartoon-controls" aria-label="Multfilm rejimi">
    <label>
      <span>🎬 Multfilm</span>
      <select aria-label="Multfilm davomiyligi" value={duration} onChange={e => onDuration(Number(e.target.value))}>
        <option value={0}>Qo‘lda</option>
        <option value={90}>90 soniya</option>
        <option value={120}>120 soniya</option>
      </select>
    </label>
    <label><select aria-label="Sahna qahramoni" value={theme.character} onChange={e=>onTheme({character:e.target.value})}>
      {presenters.map(name=><option key={name}>{name}</option>)}
    </select></label>
    <label><select aria-label="Sahna muhiti" value={theme.venue} onChange={e=>onTheme({venue:e.target.value})}>
      {venues.map(([key,name])=><option key={key} value={key}>{name}</option>)}
    </select></label>
    {duration > 0 && <>
      <span className="cartoon-countdown" aria-label="Qolgan vaqt">{Math.max(0,duration-seconds)} s</span>
      <button type="button" onClick={onPause}>{paused ? 'Davom etish' : 'Pauza'}</button>
      <button type="button" aria-pressed={voice} onClick={onVoice}>{voice ? 'Ovoz yoqilgan' : 'Ovoz o‘chiq'}</button>
      {onPreview && <button type="button" onClick={onPreview}>Keyingi sahna</button>}
    </>}
  </div>;
}

export default function CartoonShow({ mode, variation, sound, paused, slide, theme, transitioning, onComplete, onSkip, children }) {
  const [time, setTime] = useState(0);
  useEffect(() => {
    warmTheater(theme.venue);
    if (theme.character !== 'Laylo') { warmPresenter().catch(console.error); return; }
    const images = ['acting','steps','face','descent'].map(name => {
      const image = new Image();
      image.src = '/assets/cartoon-' + name + '.webp';
      return image;
    });
    return () => { images.length = 0; };
  }, [theme.venue, theme.character]);
  const played = useRef(false);
  const narration = useRef(null);
  const duration = mode === 'entrance' ? 11.2 : mode === 'return' ? 5.9 : 3.8;
  useEffect(() => {
    if (paused || transitioning) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const delta = (now - last) / 1000;
      last = now;
      if (!document.hidden) setTime(t => Math.min(duration, t + delta));
    }, 56);
    return () => clearInterval(timer);
  }, [duration, paused, transitioning]);
  useEffect(() => {
    if (mode !== 'switch' && time >= duration && !played.current) {
      played.current = true;
      onComplete();
    }
  }, [duration, mode, time, onComplete]);

  const speaking = mode === 'entrance' && time >= 5.65 && time < 9.6 && !transitioning;
  useEffect(() => {
    if (!speaking || !sound || paused) return;
    const voice = narration.current;
    if (!voice) return;
    voice.currentTime = Math.max(0, time - 5.65);
    voice.play().catch(() => {});
    return () => voice.pause();
    // Play the dialogue once per cue, and resume at the current frame after a pause.
  }, [speaking, sound, paused]);

  const outbound = mode === 'entrance';
  const returning = mode === 'return';
  const audience = mode === 'audience';
  const route = outbound ? time : 0;
  const crossing = between(route, .95, 3);
  const climbing = Math.max(0, Math.min(1, (route - 3) / 1.88));
  const stairContact = p => (Math.floor(p * 4) + smooth((p * 4) % 1)) / 4;
  const onStage = between(route, 4.88, 5.5);
  const fetchRope = between(route, 9.6, 11.2);
  const backToStairs = between(time, 0, 1.65);
  const descend = Math.max(0, Math.min(1, (time - 1.65) / 2));
  const backToSeat = between(time, 3.65, 5.4);
  const stairBase = theme.venue === 'garden' ? 15.5 : 31;
  const stairTop = theme.venue === 'garden' ? 27 : 46;
  const curtainSide = theme.venue === 'academy' ? 81 : 89;
  const x = returning ? mix(curtainSide,stairTop,backToStairs) - (stairTop-stairBase)*descend - (stairBase-14)*backToSeat
    : 14 + (stairBase-14)*crossing + (stairTop-stairBase)*climbing + (62-stairTop)*onStage + (curtainSide-62)*fetchRope;
  const y = returning ? 61 + 16 * stairContact(descend)
    : 77 - 15 * stairContact(climbing) - onStage;
  const watch = audience ? Math.sin(Math.PI * time / duration) : 0;
  const closeup = outbound ? between(time, 4.95, 5.65) * (1 - fetchRope) : 0;
  const following = outbound ? between(time, 1.25, 3.2) * (1 - between(time, 4.9, 5.65)) : 0;
  const positionX = audience ? (variation % 2 ? -1 : 1) * 8 * watch
    : returning ? mix(0, 13, between(time, 2.8, 5.6)) : mix(14, -4, crossing) - 3 * following;
  const walking = returning ? time < 1.65 || (time >= 3.65 && time < 5.4)
    : route >= .95 && (route < 3 || (route >= 4.88 && route < 5.45) || route >= 9.6);
  const onStairs = returning ? time >= 1.65 && time < 3.65 : route >= 3 && route < 4.88;
  const clip = onStairs ? (returning ? 'Descend' : 'Climb') : walking ? 'Walk'
    : speaking ? 'Talk' : returning || route < .28 ? 'Sit' : route < .95 ? 'Rise' : 'Idle';
  const step = Math.floor(time * (onStairs ? 8 : 10)) % 4;
  let atlas = 'acting';
  let pose = returning ? time < 5.65 ? 1 : 0 : route < .28 ? 0 : 1;
  if (walking || onStairs) {
    atlas = returning ? 'descent' : 'steps';
    pose = ((returning ? walking : onStairs) ? 4 : 0) + step;
  } else if (!returning && route >= 4.88) {
    atlas = 'face';
    const voice = narration.current;
    pose = route < 5.65 ? 7 : speaking ? mouthForTime(voice && !voice.paused ? voice.currentTime : time - 5.65) : 5;
  }
  const stride = walking || onStairs ? Math.sin(time * 16) : 0;
  const subtitle = speaking ? spokenLine : audience && time > 1.1 ? reactions[variation % reactions.length] : '';
  const shot = audience ? 'zal' : transitioning ? 'parda' : onStairs ? 'zina' : walking ? 'kuzatuv' : (returning || route < .95) ? 'stol' : 'sahna';
  const lockedCamera = transitioning || mode === 'switch';

  return <div className={'cartoon-show cartoon-' + mode} data-shot={shot} data-venue={theme.venue}>
    <div className="cartoon-camera" style={{
      '--camera-x': (lockedCamera ? 0 : positionX) + '%',
      '--camera-y': (lockedCamera ? 0 : 2 * following + 2 * closeup - 8 * watch) + '%',
      '--camera-scale': lockedCamera ? 1 : 1.12 + .33 * closeup + .18 * watch + .09 * following,
      '--camera-angle': (lockedCamera ? 0 : (variation % 2 ? 1 : -1) * 9 * following) + 'deg',
      '--focus-x': x + '%', '--focus-y': (y - 10) + '%',
    }}>
      <div className="cartoon-set" />
      <div className="cartoon-stairs" aria-hidden="true"/>
      <div className="cartoon-furniture cartoon-desk" aria-hidden="true"/>
      <div className="cartoon-furniture cartoon-lamp" aria-hidden="true"/>
      <div className="cartoon-furniture cartoon-chair" aria-hidden="true"/>
      <div className="cartoon-projection" aria-hidden="true">
        <strong>{slide?.title}</strong>
      </div>
      <div className="cartoon-proscenium">{children}</div>
      {!transitioning&&<div className="cartoon-hanging-rope" aria-hidden="true"/>}
      {!audience && !lockedCamera && <div className="cartoon-actor" aria-hidden="true" style={{
        left:x+'%',top:y+'%','--step':(stride*2)+'px','--lean':(stride*1.5)+'deg',
      }}>{theme.character === 'Laylo' ?
        <div className="laylo-portrait" data-laylo-pose={atlas+'-'+pose} style={{
          backgroundImage:'url("/assets/cartoon-'+atlas+'.webp")',
          backgroundPosition:(pose%4*100/3)+'% '+(pose>=4?100:0)+'%',
        }}/> : <RivePresenter character={theme.character} clip={clip} paused={paused} facing={returning&&walking?-1:1}/>}</div>}
      <div className="cartoon-audience" aria-hidden="true">
        {Array.from({ length: theme.venue === 'garden' ? 6 : theme.venue === 'academy' ? 8 : 9 }, (_, i) => <i key={i} style={{
          '--seat-x': (i % 4 * 100 / 3) + '%', '--sway': i % 3 === variation % 3 ? '6deg' : (i % 2 ? '-2deg' : '2deg'),
          '--beat': (2.15 + i % 4 * .37) + 's', '--delay': (-i * .34) + 's',
        }}/>)}
      </div>
    </div>
    {mode === 'entrance' && <audio ref={narration} src={theme.character === 'Aziz' || theme.character === 'Jasur' ? "/assets/studio-boy-voice.mp3" : "/assets/cartoon-girl-voice.mp3"} preload="auto"/>}
    {subtitle && <p className="cartoon-caption" aria-live="polite">{subtitle}</p>}
    {!transitioning&&<button className="cartoon-skip" type="button" onClick={onSkip}>Kadrni o‘tkazish</button>}
  </div>;
}
