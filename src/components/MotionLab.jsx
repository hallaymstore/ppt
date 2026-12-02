import { useEffect, useRef, useState } from 'react';
import RiggedPresenter from './RiggedPresenter';
import { sampleMotionFrame, stairProgress } from '../engine/motionFrames';
import './motionLab.css';

const clips = {
  walk: { label: 'Yurish', action: 'walk_right', seconds: 2.88, cycles: 4 },
  climb: { label: 'Zinadan chiqish', action: 'climb_stairs', seconds: 2.6, cycles: 4 },
  descend: { label: 'Zinadan tushish', action: 'descend_stairs', seconds: 2.8, cycles: 4 },
  pull: { label: 'Ipni tortish', action: 'pull_rope', seconds: 3.6, cycles: 4 },
};
const phases = ['Tayanch', 'Oyoqni ko‘tarish', 'O‘tkazish', 'Qadam qo‘yish', 'Vaznni o‘tkazish'];

export default function MotionLab({ character: initialCharacter, onClose, quality }) {
  const dialog = useRef(null);
  const [character, setCharacter] = useState(initialCharacter);
  const [mode, setMode] = useState('walk');
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(.75);
  const clip = clips[mode];
  const p = Math.min(time / clip.seconds, .99999);
  const cycle = p * clip.cycles;
  const {frame} = sampleMotionFrame(mode,time,cycle);
  let x = 24 + p * 46, y = 83;
  if(mode==='climb') {x=31+p*23;y=83-stairProgress(p)*26;}
  if(mode==='descend') {x=54-p*23;y=57+stairProgress(p)*26;}
  if(mode==='pull') {x=73-p*38;y=83;}

  useEffect(() => {dialog.current.showModal();return () => dialog.current?.close();}, []);
  useEffect(() => {
    if(!playing)return;
    let raf,last=performance.now();
    const tick=now=>{
      const dt=Math.min((now-last)/1000,.05);last=now;
      if(!document.hidden)setTime(t=>(t+dt*speed)%clip.seconds);
      raf=requestAnimationFrame(tick);
    };
    raf=requestAnimationFrame(tick);return()=>cancelAnimationFrame(raf);
  },[playing,speed,clip.seconds]);
  const seek = (value) => {setPlaying(false);setTime(value);};
  return <dialog ref={dialog} className="motion-lab" aria-labelledby="motion-title" onCancel={onClose} onClick={e=>{if(e.target===dialog.current)onClose();}}>
    <header><div><small>HALLAYM · ANIMATSIYA</small><h2 id="motion-title">Harakat ustaxonasi</h2></div><button onClick={onClose} aria-label="Harakat ustaxonasini yopish">✕</button></header>
    <div className="motion-tools">
      <label>Personaj <select aria-label="Sinov personaji" value={character} onChange={e=>{setCharacter(e.target.value);setTime(0);}}>{['Laylo','Zebo','Aziz','Jasur'].map(c=><option key={c}>{c}</option>)}</select></label>
      <label>Tezlik <select aria-label="Harakat tezligi" value={speed} onChange={e=>setSpeed(Number(e.target.value))}>{[.25,.5,.75,1].map(v=><option key={v} value={v}>{v}×</option>)}</select></label>
      <span>5 holat / qadam · 20 holat / personaj</span>
    </div>
    <nav aria-label="Sinov harakatlari">{Object.entries(clips).map(([id,c])=><button key={id} aria-pressed={mode===id} onClick={()=>{setMode(id);setTime(0);}}>{c.label}</button>)}</nav>
    <div className="motion-preview" data-motion={mode}>
      <div className="motion-floor" />
      {(mode==='climb'||mode==='descend')&&<img className="motion-stairs" src="/assets/cartoon-stairs.webp" alt="To‘rt pog‘onali zina" />}
      {mode==='pull'&&<svg viewBox="0 0 100 100" preserveAspectRatio="none" className="motion-test-rope" aria-hidden="true"><path d={`M 85 0 Q 85 35 ${x+2.5} ${y-31} l -1 5`} stroke="#ffd576" strokeWidth=".35" fill="none"/></svg>}
      <div className="motion-test-actor" style={{left:x+'%',top:y+'%'}}><RiggedPresenter character={character} action={clip.action} elapsedOverride={time} motionCycle={cycle} facing={1} paused={!playing} quality={quality}/></div>
      <span className="motion-frame-status">{frame+1} / 5 · {phases[frame]}</span>
    </div>
    <div className="motion-playback"><button onClick={()=>setPlaying(v=>!v)}>{playing?'Pauza':'Ijro'}</button><button onClick={()=>seek(Math.min(clip.seconds-.0001,time+clip.seconds/clip.cycles/5))}>Keyingi kadr</button><button onClick={()=>{setTime(0);setPlaying(true);}}>Qayta</button><output>{time.toFixed(2)} s</output></div>
    <input aria-label="Harakat vaqti" type="range" min="0" max={clip.seconds-.0001} step=".001" value={time} onChange={e=>seek(Number(e.target.value))}/>
    <p>Yuz va kiyim saqlangan rasmli animatsiya. Har bir qadamdagi 5 holatni sekinlatib yoki alohida ko‘ring.</p>
  </dialog>;
}
