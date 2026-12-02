import { studioTheme } from './studioTheme';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import {
  ArrowLeft, ArrowRight, BookOpen, Check, Clock3, Crosshair, ExternalLink, FileDown,
  FolderOpen, Gauge, HelpCircle, Layers, LayoutGrid, Maximize, Menu, MessageSquare,
  PanelBottom, PanelLeft, PanelRight, Pause, Play, Plus, RotateCcw, Sliders, Sparkles,
  Square, Users, Volume2, VolumeX, Wand2, X,
} from 'lucide-react';
import { budgetSeries, debtSeries, questions, slides as fiscalSlides, sources } from './data';
import './style.css';
import './hub.css';
import './game.css';
import './typography.css';
import './layers.css';
import './studio.css';
import './slideLayers.css';
import './studio2.css';
import CurtainTransition from './CurtainTransition';
import CartoonShow, { StageControls } from './CartoonShow';
import { SlideLayers } from './SlideLayers';
import DeckTemplate, { readDeck } from './DeckTemplate';
import RiggedPresenter from './components/RiggedPresenter';
import MotionLab from './components/MotionLab';
import CharacterCabinet from './components/CharacterCabinet';
import VirtualTeacherPanel from './components/VirtualTeacherPanel';
import ClassroomQuizOverlay from './components/ClassroomQuizOverlay';
import AssetLibraryModal from './components/AssetLibraryModal';
import ScratchEditor from './components/ScratchEditor';
import TimelineEditor from './components/TimelineEditor';
import PresenterOverlay from './components/PresenterOverlay';
import { detectDeviceQuality, QUALITY_PRESETS } from './engine/assetPipeline';
import { buildSubtitleCues, buildVisemeTimeline, subtitleAtTime, visemeAtTime } from './engine/lipSync';
import { evaluateTimelineAt } from './engine/timelineModel';
import { playWebSpeechFallback, synthesizeUzbekSpeech } from './engine/uzbekTts';
import { createTeacherSlideConfig, DEFAULT_VOICE_BY_CHARACTER } from './engine/virtualTeacherData';
import {
  createFiscalTemplateProject,
  createNewProjectFromTemplate,
  deleteProject,
  listProjects,
  loadActiveProject,
  saveProject,
  SUBJECT_TEMPLATES,
} from './engine/projectStore';

const fmt = (n, digits = 1) => Number(n).toLocaleString('uz-UZ', { maximumFractionDigits: digits, minimumFractionDigits: digits }).replace(/\u00a0/g, ' ');
const foregroundAsset = i => `/assets/foreground-${['vault', 'ledger', 'services', 'tax', 'debt', 'policy', 'crystals', 'trophy'][i % 8]}.webp`;
const sourceLink = id => <a key={id} className="source-link" href={sources[id]?.url} target="_blank" rel="noreferrer">{sources[id]?.label}<ExternalLink size={13} /></a>;
const ease = [0.22, 1, 0.36, 1];

function Particles({ performance, enabled = true }) {
  const canvas = useRef(null);
  useEffect(() => {
    if (performance || !enabled || !canvas.current) return;
    const node = canvas.current, ctx = node.getContext('2d');
    let raf;
    const points = Array.from({ length: 34 }, (_, i) => ({ x: ((i * 139.7) % 1000) / 1000, y: ((i * 71.9) % 1000) / 1000, s: (i % 4 + 1) * 0.4, v: 0.000013 * (i % 3 + 1) }));
    const sparkle = ['rgba(255,222,128,.69)', 'rgba(255,144,209,.56)', 'rgba(151,235,255,.55)'];
    const draw = (t) => {
      if (document.hidden) { raf = requestAnimationFrame(draw); return; }
      const w = node.clientWidth, h = node.clientHeight;
      if (node.width !== w || node.height !== h) { node.width = w; node.height = h; }
      ctx.clearRect(0, 0, w, h);
      points.forEach((p, i) => {
        const y = ((p.y + t * p.v) % 1) * h;
        ctx.fillStyle = sparkle[i % 3];
        ctx.beginPath();
        ctx.arc(p.x * w, y, p.s, 0, Math.PI * 2);
        ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [performance, enabled]);
  if (performance || !enabled) return null;
  return <canvas ref={canvas} className="particles" aria-hidden="true" />;
}

function AnimatedNumber({ value }) {
  const n = Number(String(value).replace(',', '.')), digits = (String(value).split(',')[1] || '').length;
  const [display, setDisplay] = useState('0');
  useEffect(() => {
    if (!Number.isFinite(n)) { setDisplay(value); return; }
    let start, raf;
    const draw = t => {
      start ??= t;
      const k = Math.min(1, (t - start) / 850), e = 1 - Math.pow(1 - k, 3);
      setDisplay(fmt(n * e, digits));
      if (k < 1) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [value, n, digits]);
  return display;
}

function Stat({ label, value, detail, accent = false, explainId }) {
  return <div className={`stat-card ${accent ? 'accent' : ''}`} data-explain-id={explainId}><span className="stat-label">{label}</span><b><AnimatedNumber value={value} /></b>{detail && <small>{detail}</small>}</div>;
}
function GlassCard({ title, children, icon, subtle = false }) { return <div className={`glass-card ${subtle ? 'subtle' : ''}`}><div className="glass-card__head"><span className="micro-icon">{icon || '✦'}</span><h3>{title}</h3></div><div className="glass-card__body">{children}</div></div>; }
function FactTiles({ items }) { return <div className="fact-tiles">{items.map((f, i) => <div className="fact-tile reveal" key={f}><span className="tile-index">0{i + 1}</span><span>{f}</span><i /></div>)}</div>; }
function Range({ label, value, min, max, step = 1, onChange, suffix = '' }) { return <label className="range-field"><span><b>{label}</b><strong>{fmt(value, step < 1 ? 1 : 0)}{suffix}</strong></span><input aria-label={label} type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(Number(e.target.value))} /></label>; }
function Chip({ children, variant = '' }) { return <span className={`chip ${variant}`}>{children}</span>; }

function BudgetSimulator() {
  const total = 402.7;
  const [values, setValues] = useState([100.3, 49, 18.5, 200]);
  const labels = ['Ta’lim', 'Sog‘liqni saqlash', 'Infratuzilma', 'Boshqa yo‘nalishlar'];
  const colors = ['#ffce62', '#ff769c', '#69dcda', '#b07af8'];
  const used = values.reduce((a, b) => a + b, 0), remaining = total - used;
  const update = (idx, n) => setValues(prev => prev.map((v, i) => i === idx ? Math.min(n, Math.max(0, total - prev.reduce((sum, x, j) => j === idx ? sum : sum + x, 0))) : v));
  return <div className="sim-layout"><div className="sim-panel"><div className="sim-caption"><Chip variant="gold">SHARTLI TAQSIMOT</Chip><span>Jami limit: {fmt(total)} trln so‘m</span></div>{values.map((v, i) => <Range key={labels[i]} label={labels[i]} value={v} min={0} max={250} step={0.1} onChange={n => update(i, n)} suffix=" trln" />)}<button className="text-button" onClick={() => setValues([100.3, 49, 18.5, 200])}><RotateCcw size={15} /> Boshlang‘ich holat</button></div><div className="sim-result"><span className="result-eyebrow">SIZNING BUDJETINGIZ</span><strong className="huge-metric">{fmt(used)}<em> trln</em></strong><div className="stack-bar" role="img" aria-label="Budjetning taqsimoti">{values.map((v, i) => <span key={i} style={{ width: `${v / total * 100}%`, background: colors[i] }} />)}</div><div className="legend-grid">{labels.map((l, i) => <span key={l}><i style={{ background: colors[i] }} />{l}<b>{fmt(values[i])}</b></span>)}</div><div className="remaining"><span>Taqsimlanmagan</span><b>{fmt(Math.max(remaining, 0))} trln</b></div><p className="disclaimer">Harakatlar o‘quv tajribasi; “boshqa” summasi rasmiy xarajat satri sifatida berilmaydi.</p></div></div>;
}

function TaxSimulator() {
  const [rates, setRates] = useState([12, 15, 12]), [collection, setCollection] = useState(85);
  const bases = [80, 45, 55], labels = ['QQS', 'Foyda solig‘i', 'Daromad solig‘i'];
  const total = rates.reduce((a, v, i) => a + bases[i] * v / 100 * collection / 100, 0);
  const baseline = [12, 15, 12].reduce((a, v, i) => a + bases[i] * v / 100 * 0.85, 0);
  return <div className="sim-layout" data-explain-id="tax-calculator"><div className="sim-panel"><div className="sim-caption"><Chip variant="gold">O‘QUV MODELI</Chip><span>Bazalar: 80 / 45 / 55 trln</span></div>{rates.map((r, i) => <Range key={i} label={labels[i]} value={r} min={0} max={30} onChange={n => setRates(v => v.map((x, j) => j === i ? n : x))} suffix="%" />)}<Range label="Yig‘ilish koeffitsiyenti" value={collection} min={50} max={100} onChange={setCollection} suffix="%" /><button className="text-button" onClick={() => { setRates([12, 15, 12]); setCollection(85); }}><RotateCcw size={15} /> Qayta boshlash</button></div><div className="sim-result"><span className="result-eyebrow">SHARTLI SOLIQ TUSHUMI</span><strong className="huge-metric">{fmt(total)}<em> trln</em></strong><div className="spark-rule" /><div className="result-comparison"><span>Asosiy holat</span><b>{fmt(baseline)} trln</b></div><div className="result-comparison"><span>Farq</span><b className={total >= baseline ? 'positive' : 'negative'}>{total >= baseline ? '+' : ''}{fmt(total - baseline)} trln</b></div><p className="disclaimer">Har bir soliq uchun alohida taxminiy baza ishlatilgan. Bu O‘zbekiston budjeti prognozi emas.</p></div></div>;
}

function DebtSimulator() {
  const [debt, setDebt] = useState(48.3), [rate, setRate] = useState(5), [gdp, setGdp] = useState(180);
  const interest = debt * rate / 100, ratio = debt / gdp * 100;
  return <div className="sim-layout" data-explain-id="debt-sim"><div className="sim-panel"><div className="sim-caption"><Chip variant="gold">SHARTLI MODEL</Chip><span>Birlik: mlrd AQSH dollari</span></div><Range label="Qarz qoldig‘i" value={debt} min={10} max={110} step={0.1} onChange={setDebt} suffix=" mlrd" /><Range label="Yillik o‘rtacha foiz" value={rate} min={0} max={15} step={0.1} onChange={setRate} suffix="%" /><Range label="Taxminiy YAIM" value={gdp} min={80} max={400} onChange={setGdp} suffix=" mlrd" /><button className="text-button" onClick={() => { setDebt(48.3); setRate(5); setGdp(180); }}><RotateCcw size={15} /> Qayta boshlash</button></div><div className="sim-result"><span className="result-eyebrow">QARZ / YAIM · MODEL</span><strong className="huge-metric">{fmt(ratio)}<em>%</em></strong><div className="result-comparison"><span>Shartli yillik foiz</span><b>{fmt(interest, 2)} mlrd $</b></div><div className="result-comparison"><span>Qarz qoldig‘i</span><b>{fmt(debt)} mlrd $</b></div><div className="spark-rule" /><p className="disclaimer">Rasmiy fakt alohida: 2026-yil II chorakda qarz 48,315 mlrd $, YAIMga nisbati dastlabki prognoz bo‘yicha 27,0%.</p></div></div>;
}

const scenarios = [
  { title: 'Iqtisodiy inqiroz', icon: 'shield', revenue: -8, expense: 9, activity: -5, explain: 'Soliq bazasi qisqaradi; himoya xarajatlariga ehtiyoj ortadi.' },
  { title: 'Inflyatsiya bosimi', icon: 'ruby', revenue: 5, expense: 8, activity: -2, explain: 'Nominal tushum o‘sishi mumkin, real xarajat qiymati ham oshadi.' },
  { title: 'Soliq imtiyozi', icon: 'emerald', revenue: -6, expense: 0, activity: 3, explain: 'Qisqa davrda tushum kamayishi, faollik oshishi mumkin.' },
  { title: 'Maqsadli xarajat', icon: 'coin', revenue: 0, expense: 10, activity: 4, explain: 'Davlat xarajati ortadi; samara loyiha sifatiga bog‘liq.' },
];
function ScenarioSimulator() {
  const [active, setActive] = useState(0), s = scenarios[active];
  return <div className="scenario-wrap" data-explain-id="policy-scenarios"><div className="scenario-picks">{scenarios.map((c, i) => <button key={i} onClick={() => setActive(i)} className={`scenario-option ${active === i ? 'active' : ''}`}><img src={`/assets/badge-${c.icon}.webp`} alt="" /><b>{c.title}</b></button>)}</div><div className="scenario-view"><Chip variant="gold">YO‘NALISHLI TAXMIN</Chip><h3>{s.title}</h3><p>{s.explain}</p><div className="scenario-metrics">{[['Daromad', s.revenue], ['Xarajat', s.expense], ['Faollik', s.activity]].map(([l, v]) => <div key={l}><small>{l}</small><b className={v >= 0 ? 'positive' : 'negative'}>{v >= 0 ? '+' : ''}{v}%</b></div>)}</div><p className="disclaimer">Boshlang‘ich qiymat 100 deb olingan. Foizlar taxminiy va rasmiy prognoz emas.</p></div></div>;
}

const tickStyle = { fill: '#fff0cb', fontSize: 13, fontWeight: 800 };
function BudgetChart({ performance = false }) {
  return <ResponsiveContainer width="100%" height="100%"><BarChart data={budgetSeries} margin={{ top: 20, right: 10, bottom: 5, left: 0 }} barGap={8}><CartesianGrid stroke="#ffe5ac36" vertical={false} /><XAxis dataKey="year" tick={tickStyle} axisLine={false} tickLine={false} /><YAxis tick={tickStyle} axisLine={false} tickLine={false} width={42} /><Tooltip contentStyle={{ background: '#351759', border: '2px solid #ffdb88', borderRadius: 9, color: '#fff' }} formatter={(v, n) => [`${fmt(v)} trln so‘m`, n === 'revenue' ? 'Daromad' : 'Xarajat']} /><Legend formatter={n => n === 'revenue' ? 'Daromad' : 'Xarajat'} wrapperStyle={{ fontSize: 13, color: '#fff1dc' }} /><Bar dataKey="revenue" fill="#ffd067" stroke="#fff1ad" strokeWidth={1} radius={[5, 5, 0, 0]} isAnimationActive={!performance} /><Bar dataKey="expenses" fill="#f981ad" stroke="#ffd0dc" strokeWidth={1} radius={[5, 5, 0, 0]} isAnimationActive={!performance} /></BarChart></ResponsiveContainer>;
}
function DebtChart({ performance = false }) {
  return <ResponsiveContainer width="100%" height="100%"><AreaChart data={debtSeries} margin={{ top: 20, right: 18, bottom: 5, left: 0 }}><defs><linearGradient id="debtGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ffcf65" stopOpacity=".58" /><stop offset="95%" stopColor="#fa7cad" stopOpacity="0" /></linearGradient></defs><CartesianGrid stroke="#ffe5ac36" vertical={false} /><XAxis dataKey="year" tick={tickStyle} axisLine={false} tickLine={false} /><YAxis domain={[35, 52]} tick={tickStyle} axisLine={false} tickLine={false} width={42} /><Tooltip contentStyle={{ background: '#351759', border: '2px solid #ffdb88', borderRadius: 9, color: '#fff' }} formatter={v => `${fmt(v, 3)} mlrd $`} /><Area dataKey="amount" type="monotone" stroke="#ffe288" strokeWidth={4} fill="url(#debtGrad)" isAnimationActive={!performance} /></AreaChart></ResponsiveContainer>;
}

function Dashboard({ performance }) {
  const [mode, setMode] = useState('budget');
  return <div className="dashboard-wrap" data-explain-id="dashboard-panel"><div className="tab-row"><button className={mode === 'budget' ? 'selected' : ''} onClick={() => setMode('budget')}>Budjet · trln so‘m</button><button className={mode === 'debt' ? 'selected' : ''} onClick={() => setMode('debt')}>Qarz · mlrd $</button></div><div className="dashboard-main"><div className="chart-panel">{mode === 'budget' ? <BudgetChart performance={performance} /> : <DebtChart performance={performance} />}</div><div className="dashboard-side">{mode === 'budget' ? <><Stat label="2024 · IJRO" value="274,4" detail="Daromad, trln so‘m" /><Stat label="2025 · IJRO" value="359,8" detail="Daromad, trln so‘m" accent /><Stat label="2026 · REJA" value="368,9" detail="Daromad, trln so‘m" /></> : <><Stat label="2024 · YIL OXIRI" value="40,199" detail="mlrd AQSH dollari" /><Stat label="2025 · YIL OXIRI" value="46,851" detail="mlrd AQSH dollari" accent /><Stat label="2026 · II CHORAK" value="48,315" detail="mlrd AQSH dollari" explainId="debt-stat-2026" /></>}</div></div><p className="dashboard-note">{mode === 'budget' ? '2024–2025 — ijro; 2026 — tasdiqlangan reja. Birlik: trln so‘m.' : '2024–2025 yil oxiri; 2026 II chorak holati. Birlik: mlrd AQSH dollari.'}</p></div>;
}

function Quiz() {
  const [current, setCurrent] = useState(0), [chosen, setChosen] = useState(null), [score, setScore] = useState(0), [done, setDone] = useState(false);
  const q = questions[current];
  const restart = () => { setCurrent(0); setChosen(null); setScore(0); setDone(false); };
  return <div className="quiz-wrap" data-explain-id="finish-quiz-tab">{done ? <div className="quiz-finish"><img className="badge-art" src={`/assets/badge-${score >= 13 ? 'crown' : score >= 9 ? 'star' : 'emerald'}.webp`} alt="" /><Chip variant="gold">ACHIEVEMENT UNLOCKED</Chip><h3>{score >= 13 ? 'Fiskal strateg' : score >= 9 ? 'Bilimdon tahlilchi' : 'Izlanuvchi'}</h3><strong>{score} / 15</strong><p>{score >= 13 ? 'Ajoyib! Siz asosiy tushunchalarni puxta egallagansiz.' : 'Ma’lumotlarni qayta ko‘rib, natijangizni yaxshilang.'}</p><button className="action-button" onClick={restart}><RotateCcw size={16} /> Qayta ishlash</button></div> : <><div className="quiz-top"><Chip variant="gold">{current + 1} / 15 · SAVOL</Chip><span>Ball: {score}</span></div><div className="quiz-progress"><i style={{ width: `${(current + 1) / 15 * 100}%` }} /></div><h3>{q.q}</h3><div className="quiz-options">{q.a.map((opt, i) => <button key={i} disabled={chosen !== null} className={chosen !== null ? (i === q.c ? 'correct' : chosen === i ? 'wrong' : '') : ''} onClick={() => { setChosen(i); if (i === q.c) setScore(s => s + 1); }}><span>{String.fromCharCode(65 + i)}</span>{opt}{chosen !== null && i === q.c && <Check size={18} />}</button>)}</div><div className="quiz-bottom">{chosen !== null ? <><p>{chosen === q.c ? 'To‘g‘ri!' : 'To‘g‘ri javob: ' + q.a[q.c]}</p><button className="action-button" onClick={() => { if (current === 14) setDone(true); else { setCurrent(v => v + 1); setChosen(null); } }}>{current === 14 ? 'Natijani ko‘rish' : 'Keyingi savol'}<ArrowRight size={16} /></button></> : <span>Javobni tanlang</span>}</div></>}</div>;
}

function HubTabs({ tabs }) {
  const [active, setActive] = useState(0);
  return <div className="hub-layout"><div className="hub-tabs" role="tablist">{tabs.map(([label], i) => <button key={i} role="tab" aria-selected={active === i} className={active === i ? 'selected' : ''} onClick={() => setActive(i)}>{label}</button>)}</div><div className="hub-panel" role="tabpanel" key={active}>{tabs[active][1]}</div></div>;
}
function QuickCheck({ question, options, answer, explain }) {
  const [choice, setChoice] = useState(null);
  return <div className="quick-check"><div className="quick-mark"><img className="quick-gem" src="/assets/badge-ruby.webp" alt="" /> <span>MINI CHALLENGE</span></div><h3>{question}</h3><div className="quick-answers">{options.map((o, i) => <button key={i} disabled={choice !== null} className={choice !== null ? (i === answer ? 'correct' : choice === i ? 'wrong' : '') : ''} onClick={() => setChoice(i)}><strong>{String.fromCharCode(65 + i)}</strong>{o}</button>)}</div>{choice !== null && <div className="quick-feedback"><b>{choice === answer ? 'TO‘G‘RI JAVOB' : 'YANA BIR BOR O‘YLAB KO‘RING'}</b><p>{explain}</p><button onClick={() => setChoice(null)}><RotateCcw size={14} /> Qayta urinish</button></div>}</div>;
}

function BudgetHub({ s }) {
  return <HubTabs tabs={[
    ['Mohiyati va vazifalari', <div className="hub-two" data-explain-id="budget-hub-card"><div className="explain-box"><Chip variant="gold">BUDJET TIZIMI</Chip><h3>Davlat uchun moliyaviy xarita</h3><p>Budjet jamiyat ehtiyojlari uchun yig‘ilgan resurslarni taqsimlaydi. Uning asosiy rollari: qayta taqsimlash, jamoat xizmatlarini moliyalash va iqtisodiy barqarorlikni qo‘llash.</p><div className="inline-flow"><span>Soliq</span><i>→</i><span>Budjet</span><i>→</i><span>Xizmat</span></div></div><div className="compact-facts">{s.facts.slice(0, 3).map((f, i) => <p key={f}><b>0{i + 1}</b>{f}</p>)}</div></div>],
    ['Balans va tuzilma', <div className="hub-two"><div className="explain-box" data-explain-id="budget-formula"><Chip variant="gold">ASOSIY FORMULA</Chip><div className="compact-formula">DAROMAD <b>−</b> XARAJAT <b>=</b> BALANS</div><p>Musbat balans — profitsit; manfiy balans — taqchillik. Masalan, 100 − 110 = −10 trln so‘m (shartli misol). Qarz bu farqni moliyalash vositalaridan biridir.</p></div><div className="compact-facts"><p><b>01</b>Respublika budjeti: umumdavlat vazifalari.</p><p><b>02</b>Mahalliy budjetlar: hududiy ehtiyojlar.</p><p><b>03</b>Maqsadli jamg‘armalar: belgilangan yo‘nalishlar.</p></div></div>],
    ['Mini test', <QuickCheck question="Daromad 100, xarajat 110 trln bo‘lsa nima yuz beradi?" options={['10 trln profitsit', '10 trln taqchillik', 'Qarz avtomatik nol bo‘ladi']} answer={1} explain="100 − 110 = −10 trln. Manfiy balans taqchillikni bildiradi." />]
  ]} />;
}
function FinanceHub({ performance }) {
  return <HubTabs tabs={[
    ['Ijro va reja', <div className="hub-two finance-table"><div className="hub-chart" data-explain-id="finance-chart"><BudgetChart performance={performance} /></div><div className="finance-side"><div className="mini-table"><div><b>YIL / STATUS</b><b>DAROMAD</b><b>XARAJAT</b></div>{budgetSeries.map(v => <div key={v.year}><span>{v.year} <small>{v.type}</small></span><strong>{fmt(v.revenue)}</strong><strong>{fmt(v.expenses)}</strong></div>)}</div><p>Birlik: trln so‘m. 2024–2025 — ijro, 2026 — tasdiqlangan reja.</p></div></div>],
    ['Xarajatlar tarkibi', <div className="hub-two"><div className="explain-box" data-explain-id="edu-stat"><Chip variant="gold">2025 · YILLIK IJRO</Chip><h3>180,4 trln so‘m</h3><p>Ijtimoiy xarajatlar jami xarajatning 47% ini tashkil etdi. Shundan ta’limga 84,2 trln, sog‘liqni saqlashga 43,3 trln so‘m yo‘naltirildi.</p></div><div className="explain-box" data-explain-id="health-stat"><Chip>2026 · TASDIQLANGAN REJA</Chip><h3>402,7 trln so‘m</h3><p>Jami xarajat. Ijtimoiy soha 220,1 trln; uning ichida ta’lim 100,3 va tibbiyot 49,0 trln. Infratuzilma dasturi 18,5 trln so‘m.</p></div></div>],
    ['Budget Simulator', <BudgetSimulator />],
    ['Mini test', <QuickCheck question="2026-yil 402,7 trln so‘m qaysi ko‘rsatkich?" options={['Yillik ijro', 'Tasdiqlangan xarajat rejasi', '2025-yil qarzi']} answer={1} explain="2026-yil yakuniy ijrosi emas, davlat budjeti xarajatlarining tasdiqlangan rejasi." />]
  ]} />;
}
function TaxHub() {
  return <HubTabs tabs={[
    ['Mohiyat va turlar', <div className="hub-two" data-explain-id="tax-intro"><div className="explain-box"><Chip variant="gold">SOLIQ KODEKSI</Chip><h3>Baza × stavka</h3><p>Soliq davlat budjeti yoki maqsadli jamg‘armaga to‘lanadigan majburiy beg‘araz to‘lov. Fiskal, tartibga soluvchi va qayta taqsimlovchi vazifalarni bajaradi.</p></div><div className="compact-facts"><p><b>01</b>To‘g‘ri: jismoniy daromad, korxona foydasi.</p><p><b>02</b>Egri: QQS, aksiz; narxga ta’sir qilishi mumkin.</p><p><b>03</b>Resurs: yer, mol-mulk, suvga oid soliqlar.</p></div></div>],
    ['2026 stavkalari', <div className="hub-rates" data-explain-id="tax-rates"><div><b>12%</b><span>QQS</span></div><div><b>15%</b><span>Foyda solig‘i</span></div><div><b>12%</b><span>Daromad solig‘i</span></div><div><b>4%</b><span>Aylanmadan soliq</span></div><p>Umumiy bazaviy stavkalar; imtiyozlar va maxsus rejimlar mavjud. Har bir foiz o‘z soliq bazasiga tatbiq etiladi.</p></div>],
    ['Tax Calculator', <TaxSimulator />],
    ['Mini test', <QuickCheck question="Qo‘shilgan qiymat solig‘i qaysi turga kiradi?" options={['To‘g‘ri soliq', 'Egri soliq', 'Davlat qarzi']} answer={1} explain="QQS egri soliq; 2026-yil umumiy bazaviy stavkasi 12%." />]
  ]} />;
}
function DebtHub({ performance }) {
  return <HubTabs tabs={[
    ['Tahlil va xatarlar', <div className="hub-two finance-table"><div className="hub-chart" data-explain-id="debt-chart"><DebtChart performance={performance} /></div><div className="compact-facts" data-explain-id="debt-stat-2026"><p><b>24</b>2024 oxiri: 40,199 mlrd $ · YAIMning 33,1%.</p><p><b>25</b>2025 oxiri: 46,851 mlrd $ · 31,9%.</p><p><b>26</b>2026 II chorak: 48,315 mlrd $ · 27,0%*.</p><small>* Dastlabki prognoz YAIM asosida.</small></div></div>],
    ['Turlari va oqibatlari', <div className="hub-two"><div className="explain-box"><Chip variant="gold">QARZ TARKIBI</Chip><h3>Ichki / tashqi</h3><p>Qarz ichki yoki tashqi manbadan olinadi. Muddat, valyuta va qat’iy yoki o‘zgaruvchan foiz to‘lov xatarini belgilaydi.</p></div><div className="compact-facts"><p><b>01</b>Sabablar: taqchillik, investitsiya, qayta moliyalash.</p><p><b>02</b>Oqibat: foiz to‘lovi kelajak budjet maydonini qisqartiradi.</p><p><b>03</b>Samarali loyiha o‘sish va qaytarish salohiyatini oshiradi.</p></div></div>],
    ['Debt Simulator', <DebtSimulator />],
    ['Mini test', <QuickCheck question="2026-yil II chorakdagi davlat qarzi qoldig‘i qancha?" options={['48,315 mlrd $', '402,7 trln so‘m', '33,1 mlrd $']} answer={0} explain="IMV jadvalida 2026-yil II chorak holati: 48,315 mlrd AQSH dollari." />]
  ]} />;
}
function PolicyHub() {
  return <HubTabs tabs={[
    ['Maqsad va vositalar', <div className="hub-two" data-explain-id="policy-box"><div className="explain-box" data-explain-id="policy-limit"><Chip variant="gold">FISKAL BOSHQARUV</Chip><h3>O‘sish va barqarorlik</h3><p>Davlat soliqlar va xarajatlarni muvofiqlashtirib bandlik, ijtimoiy himoya va iqtisodiy faollikka ta’sir etadi. 2026-yil konsolidatsiyalashgan budjet taqchilligi limiti YAIMning 3%.</p></div><div className="compact-facts"><p><b>↗</b>Pasayishda: maqsadli xarajat va vaqtinchalik yengillik.</p><p><b>↘</b>Qizishda: taqchillik va ortiqcha talabni cheklash.</p><p><b>◈</b>Strategiya: natijadorlik, birlamchi balans va qarz barqarorligi.</p></div></div>],
    ['Economic Scenarios', <ScenarioSimulator />],
    ['Mini test', <QuickCheck question="Iqtisodiy pasayishda qaysi fiskal chorani ko‘rib chiqish mumkin?" options={['Maqsadli xarajat va vaqtinchalik yordam', 'Barcha xarajatni darhol nolga tushirish', 'Qarzni YAIMga qo‘shib yuborish']} answer={0} explain="Rag‘batlantiruvchi siyosat pasayishda bandlik va talabni maqsadli qo‘llashi mumkin." />]
  ]} />;
}
function DashboardHub({ s, performance }) {
  return <HubTabs tabs={[
    ['Fiscal Dashboard', <Dashboard performance={performance} />],
    ['Xalqaro qiyos', <div className="hub-two" data-explain-id="eu-compare"><div className="explain-box"><Chip variant="gold">O‘ZBEKISTON / 2026</Chip><h3>3% limit</h3><p>Konsolidatsiyalashgan budjet taqchilligining YAIMga nisbatan cheklangan miqdori.</p></div><div className="explain-box"><Chip>YEVROPA ITTIFOQI</Chip><h3>3% mezon</h3><p>Umumiy hukumat taqchilligi uchun. Qamrov va hisoblash tartibi farq qiladi; raqamlar to‘g‘ridan-to‘g‘ri tenglashtirilmaydi.</p></div></div>],
    ['Amaliy takliflar', <div className="compact-facts proposals" data-explain-id="proposals-list">{s.facts.slice(2).concat(['Ta’lim va sog‘liq uchun o‘lchanadigan natija indikatorlari.', 'Qarz loyihalari uchun valyuta va foiz riskini ochiq baholash.']).map((f, i) => <p key={i}><b>0{i + 1}</b>{f}</p>)}</div>],
    ['Mini test', <QuickCheck question="O‘zbekiston va YI uchun ko‘rsatilgan 3% raqamlarini bevosita tenglashtirish mumkinmi?" options={['Ha, qamrovi bir xil', 'Yo‘q, ko‘rsatkich qamrovi farq qiladi', 'Bu qarz foizi']} answer={1} explain="O‘zbekistonda konsolidatsiyalashgan budjet limiti, YIda umumiy hukumat mezoni haqida gap ketmoqda." />]
  ]} />;
}
function FinishHub({ s }) {
  return <HubTabs tabs={[
    ['Xulosa', <div className="hub-two" data-explain-id="finish-summary"><div className="explain-box"><Chip variant="gold">FISCAL STRATEGY / YAKUN</Chip><h3>Har bir so‘m — tanlov</h3><p>Shaffof daromad, natijador xarajat va boshqariladigan qarz birgalikda uzoq muddatli barqarorlikni ta’minlaydi.</p><small>Abdurahmon Qoryogdiyev · Makroiqtisodiyot</small></div><div className="compact-facts">{s.facts.map((f, i) => <p key={f}><b>0{i + 1}</b>{f}</p>)}</div></div>],
    ['15 savol', <Quiz />],
    ['Manbalar', <div className="sources-grid compact-sources">{Object.keys(sources).map(id => sourceLink(id))}</div>]
  ]} />;
}

function Content({ slide: s, performance }) {
  switch (s.kind) {
    case 'custom-hub': return <div className="custom-facts" data-count={s.facts?.length || 0}>{(s.facts || []).map((fact, i) => <p className="explain-box reveal" key={i}>{fact}</p>)}</div>;
    case 'budget-hub': return <BudgetHub s={s} />;
    case 'finance-hub': return <FinanceHub performance={performance} />;
    case 'tax-hub': return <TaxHub />;
    case 'debt-hub': return <DebtHub performance={performance} />;
    case 'policy-hub': return <PolicyHub />;
    case 'dashboard-hub': return <DashboardHub s={s} performance={performance} />;
    case 'finish-hub': return <FinishHub s={s} />;
    case 'hero': return <div className="hero-layout"><div className="hero-copy"><div className="hero-eyebrow reveal">FISCAL / STRATEGY <span>2026</span></div><h1 className="reveal" data-explain-id="hero-title">DAVLAT<br /><em>MOLIYASI</em></h1><p className="hero-sub reveal">{s.lead}</p><div className="hero-by reveal"><span>MAKROIQTISODIYOT</span><b>Tayyorladi: Abdurahmon Qoryogdiyev</b></div></div><img className="hero-game-medal" data-explain-id="hero-medal" src="/assets/badge-star.webp" alt="" /><img className="hero-coin-cutout" src="/assets/coins.webp" alt="" /><div className="hero-coordinate">UZBEKISTAN / FISCAL SYSTEM</div></div>;
    default: return <FactTiles items={s.facts || []} />;
  }
}

function App() {
  const [project, setProject] = useState(() => createFiscalTemplateProject());
  const [projectsList, setProjectsList] = useState([]);
  const [showProjectsModal, setShowProjectsModal] = useState(false);
  const [newProjTpl, setNewProjTpl] = useState('blank');
  const [newProjName, setNewProjName] = useState('');

  // Studio layout controls
  const [studioOpen, setStudioOpen] = useState(false);
  const [leftTab, setLeftTab] = useState('slides'); // 'slides' | 'characters' | 'assets' | 'scratch'
  const [rightTab, setRightTab] = useState('teacher'); // 'teacher' | 'effects'
  const [timelineOpen, setTimelineOpen] = useState(false);
  const [mobileDrawer, setMobileDrawer] = useState('stage'); // 'stage' | 'left' | 'right' | 'timeline'

  // Legacy DeckTemplate compatibility
  const [savedDeck, setSavedDeck] = useState(readDeck);
  const [editDeck, setEditDeck] = useState(false);

  // Playback & Stage states
  const [index, setIndex] = useState(0);
  const [map, setMap] = useState(false);
  const [notes, setNotes] = useState(false);
  const [laser, setLaser] = useState(false);
  const [sound, setSound] = useState(false);
  const [performance, setPerformance] = useState(() => localStorage.getItem('fiscal-performance') === 'true');
  const [quality, setQuality] = useState(() => localStorage.getItem('hallaym-quality') || detectDeviceQuality());
  const [elapsed, setElapsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [presentationMode, setPresentationMode] = useState(false);
  const [curtain, setCurtain] = useState(null);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [showDuration, setShowDuration] = useState(0);
  const [showPaused, setShowPaused] = useState(false);
  const [showVoice, setShowVoice] = useState(true);
  const [cartoon, setCartoon] = useState(null);
  const [showSeconds, setShowSeconds] = useState(0);
  const [variation, setVariation] = useState(0);

  // Live Virtual Teacher & Classroom Q&A & Timeline Scrubbing
  const [teacherSpeaking, setTeacherSpeaking] = useState(false);
  const [teacherAction, setTeacherAction] = useState('idle');
  const [teacherExpr, setTeacherExpr] = useState('smile');
  const [teacherViseme, setTeacherViseme] = useState(0);
  const [teacherSubtitle, setTeacherSubtitle] = useState('');
  const [teacherWarn, setTeacherWarn] = useState('');
  const [highlightedId, setHighlightedId] = useState(null);
  const [showClassroom, setShowClassroom] = useState(false);
  const [motionLabOpen, setMotionLabOpen] = useState(false);
  const [classroomScore, setClassroomScore] = useState(0);
  const [playhead, setPlayhead] = useState(0);
  const [timelinePlaying, setTimelinePlaying] = useState(false);
  const [scratchOverride, setScratchOverride] = useState(null);

  const touch = useRef(null), audio = useRef(null), stage = useRef(null), scene = useRef(null);
  const frame = useRef(null), activeIndexRef = useRef(0), curtainBusy = useRef(false);
  const lastAudienceBeat = useRef(0), teacherAudioRef = useRef(null), stopWebSpeechRef = useRef(null);
  const visemeTlRef = useRef([]), subtitleCuesRef = useRef([]), segmentsRef = useRef([]);

  // Hydrate persisted project on load
  useEffect(() => {
    loadActiveProject().then((loaded) => {
      setProject(loaded);
    });
    listProjects().then(setProjectsList);
  }, []);

  // Debounced autosave when project changes
  useEffect(() => {
    const id = setTimeout(() => {
      saveProject(project).then(() => listProjects().then(setProjectsList));
    }, 550);
    return () => clearTimeout(id);
  }, [project]);

  useEffect(() => { localStorage.setItem('hallaym-quality', quality); }, [quality]);

  const slides = project.slides || fiscalSlides;
  const s = slides[index] || slides[0];
  const teacher = useMemo(() => createTeacherSlideConfig(s, index), [s, index]);
  const theme = studioTheme({ ...project.theme, character: teacher.character || project.theme?.character, venue: teacher.venue || project.theme?.venue });

  const updateProject = useCallback((updater) => {
    setProject(prev => typeof updater === 'function' ? updater(prev) : { ...prev, ...updater });
  }, []);

  const updateSlideAt = (slideIdx, patch) => {
    updateProject(prev => ({
      ...prev,
      slides: prev.slides.map((item, i) => i === slideIdx ? { ...item, ...patch } : item),
    }));
  };

  const changeScene = choice => updateProject(prev => ({ ...prev, theme: { ...prev.theme, ...choice } }));

  // Highlight DOM target element on stage
  const triggerHighlight = useCallback((elId, ms = 2400) => {
    if (!elId) return;
    setHighlightedId(elId);
    const node = stage.current?.querySelector(`[data-explain-id="${elId}"]`);
    if (node) {
      node.classList.add('explain-highlight');
      setTimeout(() => node.classList.remove('explain-highlight'), ms);
    }
    setTimeout(() => setHighlightedId(curr => curr === elId ? null : curr), ms);
  }, []);

  const stopTeacherSpeech = useCallback(() => {
    if (teacherAudioRef.current) {
      teacherAudioRef.current.pause();
      teacherAudioRef.current.currentTime = 0;
    }
    stopWebSpeechRef.current?.();
    setTeacherSpeaking(false);
    setTeacherViseme(0);
    setTeacherAction('idle');
    setTeacherSubtitle('');
  }, []);

  // Speak current slide with Uzbek Neural TTS + live Lip-Sync + Smart Explanation cues
  const startTeacherSpeech = useCallback(async () => {
    if (teacherSpeaking) {
      stopTeacherSpeech();
      return;
    }
    setTeacherWarn('');
    setTeacherSpeaking(true);
    setTeacherAction('talking');
    segmentsRef.current = teacher.segments || [];

    try {
      let audioUrl = teacher.customAudioUrl;
      let words = [];
      let dur = Math.max(3000, (teacher.narrationScript || '').length * 68);
      if (!audioUrl) {
        const res = await synthesizeUzbekSpeech({
          text: teacher.narrationScript,
          voiceId: teacher.voiceId,
          rate: teacher.rate ?? 1,
          pitch: teacher.pitch ?? 0,
          slideIndex: project.isTemplate ? index : null,
        });
        if (res.browserSpeech) {
          visemeTlRef.current = buildVisemeTimeline([], res.text, res.durationMs);
          subtitleCuesRef.current = buildSubtitleCues(teacher.narrationScript, [], res.durationMs);
          stopWebSpeechRef.current = playWebSpeechFallback({
            text: res.text,
            voice: res.voice,
            rate: res.rate,
            onEnd: () => stopTeacherSpeech(),
          });
          return;
        }
        audioUrl = res.audioUrl;
        words = res.words || [];
        dur = res.durationMs || dur;
      }
      visemeTlRef.current = buildVisemeTimeline(words, teacher.narrationScript, dur);
      subtitleCuesRef.current = buildSubtitleCues(teacher.narrationScript, words, dur);
      const audioEl = teacherAudioRef.current;
      if (audioEl) {
        audioEl.src = audioUrl;
        audioEl.playbackRate = teacher.rate ?? 1;
        await audioEl.play();
      }
    } catch (err) {
      setTeacherWarn(err.message);
      setTeacherSpeaking(false);
      setTeacherAction('idle');
    }
  }, [teacherSpeaking, teacher, project.isTemplate, index, stopTeacherSpeech]);

  // 60 FPS Live Lip-Sync + Smart Segment Keyword Matcher while Teacher speaks
  useEffect(() => {
    if (!teacherSpeaking) return;
    let raf = 0;
    let lastCueId = null;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const el = teacherAudioRef.current;
      if (!el || el.paused || el.ended) return;
      const ms = el.currentTime * 1000;
      setTeacherViseme(visemeAtTime(visemeTlRef.current, ms));
      const sub = subtitleAtTime(subtitleCuesRef.current, ms);
      if (sub) setTeacherSubtitle(sub);

      // Match Smart Explanation segments by spoken text/keyword
      for (const seg of segmentsRef.current) {
        if (seg.keyword && sub.toLowerCase().includes(seg.keyword.toLowerCase()) && lastCueId !== seg.id) {
          lastCueId = seg.id;
          setTeacherAction(seg.action || 'explain');
          setTeacherExpr(seg.expression || 'smile');
          triggerHighlight(seg.targetElementId, 2600);
        }
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [teacherSpeaking, triggerHighlight]);

  // Stop speech when changing slides
  useEffect(() => {
    stopTeacherSpeech();
  }, [index, stopTeacherSpeech]);

  const clickSound = () => {
    if (!sound) return;
    try {
      const ctx = audio.current?.ctx;
      if (!ctx) return;
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(850, ctx.currentTime + 0.06);
      gain.gain.setValueAtTime(0.025, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    } catch {}
  };

  const go = (next, keepScene = false) => {
    const from = activeIndexRef.current;
    const to = Math.min(slides.length - 1, Math.max(0, typeof next === 'function' ? next(from) : next));
    if (to === from || curtainBusy.current) return;
    curtainBusy.current = true;
    setTimeout(() => { curtainBusy.current = false; }, 9000);
    if (!keepScene) setCartoon(null);
    clickSound();
    setCurtain({ to, performance, withReturn: keepScene });
  };
  const showNextScene = () => {
    activeIndexRef.current = curtain.to;
    setIndex(curtain.to);
  };
  const finishCurtain = () => {
    curtainBusy.current = false;
    setCurtain(null);
    setShowSeconds(0);
    lastAudienceBeat.current = 0;
    setCartoon(curtain.withReturn ? 'return' : null);
  };
  const changeShowDuration = duration => {
    setShowDuration(duration);
    setShowSeconds(0);
    lastAudienceBeat.current = 0;
    setShowPaused(false);
    setCartoon(null);
  };
  const finishCartoon = () => {
    if (cartoon === 'entrance') {
      setVariation(v => v + 1);
      go(v => v + 1, true);
    } else setCartoon(null);
  };
  const startCartoon = () => {
    if (curtainBusy.current || activeIndexRef.current === slides.length - 1) return;
    setCartoon(current => current === 'entrance' || current === 'return' ? current : 'entrance');
  };

  useEffect(() => {
    if (!showDuration || showPaused || editDeck || (cartoon && cartoon !== 'audience') || curtain || index === slides.length - 1) return;
    const timer = setInterval(() => { if (!document.hidden) setShowSeconds(v => v + 1); }, 1000);
    return () => clearInterval(timer);
  }, [showDuration, showPaused, editDeck, cartoon, curtain, index, slides.length]);

  useEffect(() => {
    if (!showDuration || showPaused || editDeck || cartoon || curtain || index === slides.length - 1 || !showSeconds) return;
    if (showSeconds >= showDuration) startCartoon();
    else if (Math.floor(showSeconds / 30) > lastAudienceBeat.current) {
      lastAudienceBeat.current = Math.floor(showSeconds / 30);
      setVariation(v => v + 1);
      setCartoon('audience');
    }
  }, [showDuration, showPaused, editDeck, cartoon, curtain, index, showSeconds, slides.length]);

  const toggleSound = () => {
    if (sound) {
      audio.current?.osc.stop();
      audio.current?.ctx.close();
      audio.current = null;
      setSound(false);
      return;
    }
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)(), osc = ctx.createOscillator(), gain = ctx.createGain(), filter = ctx.createBiquadFilter();
      osc.type = 'sine';
      osc.frequency.value = 82;
      filter.type = 'lowpass';
      filter.frequency.value = 190;
      gain.gain.value = 0.012;
      osc.connect(filter).connect(gain).connect(ctx.destination);
      osc.start();
      audio.current = { ctx, osc };
      setSound(true);
    } catch { setSound(false); }
  };

  useEffect(() => () => { try { audio.current?.osc.stop(); audio.current?.ctx.close(); } catch {} }, []);
  useEffect(() => { if (paused) return; const id = setInterval(() => setElapsed(v => v + 1), 1000); return () => clearInterval(id); }, [paused]);
  useEffect(() => { localStorage.setItem('fiscal-performance', String(performance)); }, [performance]);

  const toggleFullscreen = useCallback(() => {
    setPresentationMode(v => !v);
    if (document.fullscreenElement) document.exitFullscreen?.();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  }, []);

  useEffect(() => {
    const handler = e => {
      if (motionLabOpen) return;
      if (editDeck || showProjectsModal || showClassroom) { if (e.key === 'Escape') { setEditDeck(false); setShowProjectsModal(false); setShowClassroom(false); } return; }
      const tag = e.target?.tagName?.toLowerCase();
      if (['input', 'textarea', 'select', 'button'].includes(tag)) return;
      if (e.key === 'Escape') { setMap(false); setNotes(false); setLaser(false); setPresentationMode(false); if (document.fullscreenElement) document.exitFullscreen?.(); return; }
      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') { e.preventDefault(); go(v => v + 1); }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(v => v - 1); }
      if (e.key === 'Home') go(0);
      if (e.key === 'End') go(slides.length - 1);
      if (e.key.toLowerCase() === 'f') toggleFullscreen();
      if (e.key.toLowerCase() === 'l') setLaser(v => !v);
      if (e.key.toLowerCase() === 'n') setNotes(v => !v);
      if (e.key.toLowerCase() === 'p') setPerformance(v => !v);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [slides.length, editDeck, showProjectsModal, showClassroom, motionLabOpen, toggleFullscreen]);

  useLayoutEffect(() => {
    if (!scene.current || performance) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.reveal', { opacity: 0, y: 24, filter: 'blur(7px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', stagger: 0.075, duration: 0.7, ease: 'power3.out', clearProps: 'filter' });
    }, scene);
    return () => ctx.revert();
  }, [index, performance]);

  useEffect(() => {
    const sync = () => { if (!document.fullscreenElement) setPresentationMode(false); };
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  const onTouchStart = e => { touch.current = { x: e.changedTouches[0].screenX, y: e.changedTouches[0].screenY }; };
  const onTouchEnd = e => {
    if (!touch.current) return;
    const dx = e.changedTouches[0].screenX - touch.current.x, dy = e.changedTouches[0].screenY - touch.current.y;
    if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      if (dx < 0) go(v => v + 1);
      else go(v => v - 1);
    }
    touch.current = null;
  };
  const handlePointer = e => {
    if (!laser || !stage.current) return;
    const box = stage.current.getBoundingClientRect();
    if (frame.current) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => setPointer({ x: e.clientX - box.left, y: e.clientY - box.top }));
  };

  // Scratch Runtime Host API wired directly to live stage!
  const scratchHostApi = useMemo(() => ({
    setCharacter: (ch) => updateSlideAt(index, { teacher: { ...teacher, character: ch } }),
    setVenue: (v) => updateSlideAt(index, { teacher: { ...teacher, venue: v } }),
    performAction: async (action, opts = {}) => {
      setTeacherAction(action);
      if (opts.curtainTravel !== undefined) setScratchOverride({ curtainTravel: opts.curtainTravel });
      await new Promise(r => setTimeout(r, (opts.duration || 0.8) * 1000));
      setTeacherAction('idle');
    },
    moveTo: async ({ x, y, action = 'walk_right', duration = 1 }) => {
      setTeacherAction(action);
      updateSlideAt(index, { teacher: { ...teacher, characterPos: { x, y } } });
      await new Promise(r => setTimeout(r, duration * 1000));
      setTeacherAction('idle');
    },
    setLookTarget: () => {},
    setFacing: () => {},
    setExpression: (expr) => setTeacherExpr(expr),
    showSticker: (url) => {
      if (!url) return;
      updateSlideAt(index, { layers: [...(s.layers || []), { id: `stk-${Date.now()}`, kind: 'image', image: url, x: 74, y: 18, width: 14, height: 18, crop: [0, 0, 0, 0], animation: 'bounce' }] });
    },
    playSlideVoice: () => startTeacherSpeech(),
    sayText: async (text, voiceId) => {
      const res = await synthesizeUzbekSpeech({ text, voiceId, rate: 1, pitch: 0 });
      if (!res.browserSpeech && teacherAudioRef.current) {
        teacherAudioRef.current.src = res.audioUrl;
        setTeacherSpeaking(true);
        setTeacherSubtitle(text);
        await new Promise(resolve => {
          teacherAudioRef.current.onended = () => { setTeacherSpeaking(false); setTeacherSubtitle(''); resolve(); };
          teacherAudioRef.current.play().catch(resolve);
        });
      }
    },
    playEffectSound: () => clickSound(),
    waitForAudioEnd: (signal) => new Promise(resolve => {
      const el = teacherAudioRef.current;
      if (!el || el.paused || el.ended) return resolve();
      const done = () => resolve();
      el.addEventListener('ended', done, { once: true });
      signal?.addEventListener('abort', done, { once: true });
    }),
    setCurtainTravel: (v) => setScratchOverride({ curtainTravel: v }),
    setCamera: (cam) => setScratchOverride({ camera: cam }),
    goToSlide: (si) => go(si),
    nextSlide: () => go(v => v + 1),
    highlightElement: (id, ms) => triggerHighlight(id, ms),
    setLightLevel: () => {},
    openClassroomQuestion: () => setShowClassroom(true),
    waitForClassroomAnswer: () => new Promise(r => setTimeout(r, 1500)),
    cancelAll: () => { stopTeacherSpeech(); setScratchOverride(null); },
  }), [index, teacher, s.layers, startTeacherSpeech, stopTeacherSpeech, triggerHighlight]);

  const time = `${String(Math.floor(elapsed / 60)).padStart(2, '0')}:${String(elapsed % 60).padStart(2, '0')}`;
  const grouped = useMemo(() => slides.reduce((acc, item, i) => {
    const ch = item.chapter || project.subject || 'Bo‘lim';
    (acc[ch] ??= []).push({ ...item, i });
    return acc;
  }, Object.create(null)), [slides, project.subject]);

  const tlEval = useMemo(() => timelineOpen ? evaluateTimelineAt(project.timeline, playhead) : null, [timelineOpen, project.timeline, playhead]);

  const loadLegacyDeck = (deck) => {
    if (deck) {
      setSavedDeck(deck);
      updateProject(prev => ({
        ...prev,
        name: deck.title,
        theme: deck.theme,
        isTemplate: false,
        slides: deck.slides.map((sl, idx) => ({ ...sl, id: `slide-${idx + 1}`, chapter: deck.title, kind: 'custom-hub', eyebrow: '', refs: [], note: sl.lead })),
      }));
    } else {
      setProject(createFiscalTemplateProject());
    }
    activeIndexRef.current = 0;
    setIndex(0);
    setEditDeck(false);
  };

  return (
    <div className={`app ${performance ? 'performance-mode' : ''} ${presentationMode ? 'presentation-mode' : ''}`}>
      <header className="topbar">
        <div className="brand">
          <span className="studio-mark" aria-hidden="true">H</span>
          <div>
            <b>Hallaym <em>Studio 2.0</em></b>
            <small>{project.name}</small>
          </div>
        </div>

        <div className="top-center">
          <span className="status-line" />
          <span>{(s.chapter || project.subject || 'STUDIO').toUpperCase()}</span>
          <i />
          <span>{String(index + 1).padStart(2, '0')} / {slides.length}</span>
        </div>

        <div className="toolbar">
          <button type="button" className={`template-toggle ${studioOpen ? 'is-active' : ''}`} onClick={() => setStudioOpen(v => !v)}>
            <Sliders size={14} style={{ marginRight: 5 }} /> Studio
          </button>
          <button type="button" className="template-toggle" onClick={() => setShowProjectsModal(true)}>
            <FolderOpen size={14} style={{ marginRight: 5 }} /> Loyihalar
          </button>
          <button type="button" className="template-toggle" onClick={() => setEditDeck(true)}>
            Canvas
          </button>
          <button title="Timeline" aria-label="Timeline" className={timelineOpen ? 'is-active' : ''} onClick={() => { setStudioOpen(true); setTimelineOpen(v => !v); }}><PanelBottom /></button>
          <button title="Mundarija" aria-label="Mundarija" onClick={() => setMap(true)}><Menu /></button>
          <button title="Ma’ruzachi eslatmalari (N)" aria-label="Eslatmalar" className={notes ? 'is-active' : ''} onClick={() => setNotes(v => !v)}><BookOpen /></button>
          <button title="Lazer ko‘rsatkichi (L)" aria-label="Lazer" className={laser ? 'is-active' : ''} onClick={() => setLaser(v => !v)}><Crosshair /></button>
          <button title="Fon musiqasi va tugma ovozi" aria-label="Ovoz" className={sound ? 'is-active' : ''} onClick={toggleSound}>{sound ? <Volume2 /> : <VolumeX />}</button>
          <button title="Performance Mode (P)" aria-label="Performance Mode" className={performance ? 'is-active' : ''} onClick={() => setPerformance(v => !v)}><Gauge /></button>
          <button title="PDF eksport" aria-label="PDF eksport" onClick={() => window.print()}><FileDown /></button>
          <button title="To‘liq ekran Presenter (F)" aria-label="To‘liq ekran" onClick={toggleFullscreen}><Maximize /></button>
        </div>
      </header>

      {studioOpen && !presentationMode && (
        <div className="mobile-studio-bar">
          <button type="button" className={mobileDrawer === 'stage' ? 'is-active' : ''} onClick={() => setMobileDrawer('stage')}>Sahna</button>
          <button type="button" className={mobileDrawer === 'left' ? 'is-active' : ''} onClick={() => setMobileDrawer('left')}>Slayd / Blok / Asset</button>
          <button type="button" className={mobileDrawer === 'right' ? 'is-active' : ''} onClick={() => setMobileDrawer('right')}>Virtual O‘qituvchi</button>
          <button type="button" className={mobileDrawer === 'timeline' ? 'is-active' : ''} onClick={() => { setTimelineOpen(true); setMobileDrawer('timeline'); }}>Timeline</button>
        </div>
      )}

      <div className="studio-shell">
        {studioOpen && !presentationMode && (
          <aside className={`studio-dock-left ${mobileDrawer === 'left' ? 'mobile-open' : ''}`}>
            <div className="studio-dock-tabs">
              <button type="button" className={leftTab === 'slides' ? 'is-active' : ''} onClick={() => setLeftTab('slides')}><Layers size={12} /> Slaydlar</button>
              <button type="button" className={leftTab === 'characters' ? 'is-active' : ''} onClick={() => setLeftTab('characters')}><Users size={12} /> Personajlar</button>
              <button type="button" className={leftTab === 'assets' ? 'is-active' : ''} onClick={() => setLeftTab('assets')}><LayoutGrid size={12} /> Assetlar</button>
              <button type="button" className={leftTab === 'scratch' ? 'is-active' : ''} onClick={() => setLeftTab('scratch')}><Wand2 size={12} /> Bloklar</button>
            </div>
            <div className="studio-dock-body">
              {leftTab === 'slides' && (
                <div className="studio-panel-stack">
                  <div className="studio-section-head">
                    <h4>Sahnalar ({slides.length})</h4>
                    <button
                      type="button"
                      className="btn-accent"
                      onClick={() => {
                        const newS = {
                          id: `slide-${Date.now()}`,
                          chapter: project.subject || 'Bo‘lim',
                          kind: 'custom-hub',
                          eyebrow: 'YANGI SAHIFA',
                          title: `Yangi slayd ${slides.length + 1}`,
                          lead: 'Qisqa tushuntirish matni',
                          facts: ['Asosiy fikr 1', 'Asosiy fikr 2'],
                          layers: [],
                          freeLayout: false,
                        };
                        updateProject(p => ({ ...p, slides: [...p.slides, newS] }));
                        setIndex(slides.length);
                      }}
                    >
                      <Plus size={12} /> Slayd
                    </button>
                  </div>
                  {slides.map((sl, si) => (
                    <div
                      key={sl.id || si}
                      className={`char-card ${si === index ? 'is-selected' : ''}`}
                      style={{ flexDirection: 'row', justifyContent: 'space-between', cursor: 'pointer' }}
                      onClick={() => { activeIndexRef.current = si; setIndex(si); }}
                    >
                      <span style={{ fontSize: 12, fontWeight: 700 }}>{String(si + 1).padStart(2, '0')} · {sl.title}</span>
                      <div className="inline-btns">
                        {slides.length > 1 && (
                          <button type="button" onClick={e => {
                            e.stopPropagation();
                            updateProject(p => ({ ...p, slides: p.slides.filter((_, idx) => idx !== si) }));
                            if (index >= slides.length - 1) setIndex(Math.max(0, slides.length - 2));
                          }}>×</button>
                        )}
                      </div>
                    </div>
                  ))}
                  <button type="button" onClick={() => setEditDeck(true)}>Canvas Layer Muharririni Ochish</button>
                </div>
              )}

              {leftTab === 'characters' && (
                <CharacterCabinet
                  activeCharacter={teacher.character}
                  characters={project.characters}
                  quality={quality}
                  onSelectMain={(char) => {
                    const voiceId = DEFAULT_VOICE_BY_CHARACTER[char] || 'uz-UZ-MadinaNeural';
                    updateSlideAt(index, { teacher: { ...teacher, character: char, voiceId } });
                  }}
                  onUpdateCharacter={(char, patch) => {
                    updateProject(prev => {
                      const exists = (prev.characters || []).some(c => c.character === char);
                      const nextChars = exists
                        ? prev.characters.map(c => c.character === char ? { ...c, ...patch } : c)
                        : [...(prev.characters || []), { id: `char-${char}`, character: char, x: 40, y: 61, active: true, ...patch }];
                      return { ...prev, characters: nextChars };
                    });
                  }}
                />
              )}

              {leftTab === 'assets' && (
                <AssetLibraryModal
                  inline
                  onSelectAsset={(asset) => {
                    if (asset.type === 'image' || asset.type === 'video') {
                      const layer = {
                        id: `layer-${crypto.randomUUID().slice(0, 6)}`,
                        kind: asset.type === 'video' ? 'video' : 'image',
                        [asset.type === 'video' ? 'video' : 'image']: asset.url,
                        mediaId: asset.mediaId,
                        x: 68, y: 20, width: 22, height: 24,
                        crop: [0, 0, 0, 0], animation: 'entrance',
                      };
                      updateSlideAt(index, { layers: [...(s.layers || []), layer] });
                    }
                  }}
                />
              )}

              {leftTab === 'scratch' && (
                <ScratchEditor
                  blocks={project.scratchBlocks || []}
                  onChange={blocks => updateProject(prev => ({ ...prev, scratchBlocks: blocks }))}
                  hostApi={scratchHostApi}
                />
              )}
            </div>
          </aside>
        )}

        <div className="studio-center-col">
          <main className="presentation-shell">
            <div className="side-rail">
              <div className="rail-text">HALLAYM STUDIO <span>·</span> 2026</div>
              <div className="rail-bars">{Array.from({ length: 5 }, (_, i) => <i key={i} className={index >= i ? 'active' : ''} />)}</div>
              <small>01 — {String(slides.length).padStart(2, '0')}</small>
            </div>

            <div className="stage-frame" ref={stage} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} onPointerMove={handlePointer}>
              <AnimatePresence mode="sync" initial={false}>
                <motion.section
                  key={index}
                  ref={scene}
                  data-velvet={theme.velvet}
                  data-font={theme.font}
                  style={scratchOverride?.camera ? {
                    transform: `scale(${scratchOverride.camera.scale}) translate(${scratchOverride.camera.x}%, ${scratchOverride.camera.y}%)`,
                    transition: 'transform 0.45s ease',
                  } : undefined}
                  className={`stage stage--${s.kind}`}
                  initial={performance ? { opacity: 0 } : { opacity: 0, scale: 1.025, x: 24 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={performance ? { opacity: 0 } : { opacity: 0, scale: 0.985, x: -28 }}
                  transition={{ duration: performance ? 0.10 : 0.29, ease }}
                >
                  <div className="stage-bg studio-velvet" aria-hidden="true" />
                  <div className="stage-ornate" aria-hidden="true">{['ruby', 'emerald', 'coin', 'star'].map((gem, i) => <img key={gem} className={`ornate-${['tl', 'tr', 'bl', 'br'][i]}`} src={`/assets/badge-${gem}.webp`} alt="" />)}</div>
                  {project.effects?.spotlight !== false && <div className="stage-spotlight-cone" aria-hidden="true" />}
                  {project.effects?.dof && <div className="stage-dof-vignette" aria-hidden="true" />}
                  <Particles performance={performance || quality === 'low'} enabled={project.effects?.particles !== false} />
                  {project.isTemplate && (
                    <div className={`scene-relic-wrap relic-${index + 1}`} aria-hidden="true">
                      <motion.img src={foregroundAsset(index)} alt="" initial={performance ? { opacity: 1 } : { opacity: 0, scale: 0.74, rotate: -6 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: performance ? 0.1 : 0.9, ease }} />
                    </div>
                  )}
                  <img className="stage-emblem" src={`/assets/badge-${['star', 'crown', 'coin', 'emerald', 'shield', 'graph', 'chest', 'star'][index % 8]}.webp`} alt="" />
                  <div className="stage-noise" />
                  <div className="stage-topline"><span>H/S <i>·</i> {s.eyebrow || project.subject}</span><span>UZ / 2026</span></div>
                  {!s.freeLayout && (
                    <div className="stage-content">
                      {s.kind !== 'hero' && (
                        <div className="slide-intro" data-explain-id="slide-header">
                          <span className="eyebrow reveal">{s.eyebrow}</span>
                          <h2 className="reveal">{s.title}</h2>
                          <p className="reveal">{s.lead}</p>
                        </div>
                      )}
                      <Content slide={s} performance={performance} />
                    </div>
                  )}
                  <SlideLayers layers={s.layers} highlightedId={highlightedId} />
                  <div className="stage-footer"><span>{s.refs?.slice(0, 2).map(sourceLink)}</span><div>{String(index + 1).padStart(2, '0')}<i /> {String(slides.length).padStart(2, '0')}</div></div>
                </motion.section>
              </AnimatePresence>

              {/* Live Virtual Teacher on Slide Stage */}
              {!cartoon && !curtain && (
                <div className="stage-live-teacher-layer">
                  <div
                    className="stage-live-actor"
                    style={{ left: `${teacher.characterPos?.x ?? 92}%`, top: `${teacher.characterPos?.y ?? 94}%` }}
                    onClick={startTeacherSpeech}
                    title="Virtual o‘qituvchini tinglash"
                  >
                    <RiggedPresenter
                      character={tlEval?.state?.character || teacher.character}
                      action={tlEval?.state?.action || teacherAction}
                      expression={tlEval?.state?.expression || teacherExpr}
                      viseme={teacherViseme}
                      speaking={teacherSpeaking}
                      paused={paused}
                      quality={quality}
                    />
                  </div>
                  {(project.characters || []).filter(c => c.active && c.character !== teacher.character).map((co, ci) => (
                    <div
                      key={co.id || co.character}
                      className="stage-live-actor"
                      style={{ left: `${co.x ?? (14 + ci * 12)}%`, top: '92%', width: 'clamp(76px, 9.5vw, 136px)' }}
                    >
                      <RiggedPresenter
                        character={co.character}
                        action={teacherSpeaking ? 'listening' : 'idle'}
                        expression="smile"
                        quality={quality}
                      />
                    </div>
                  ))}
                  {teacherSubtitle && teacher.subtitles !== false && (
                    <div className="stage-live-subtitle" aria-live="polite">{teacherSubtitle}</div>
                  )}
                  {teacherWarn && <p className="cartoon-tts-warn" role="status">{teacherWarn}</p>}
                </div>
              )}

              {(cartoon || curtain) && (
                <CartoonShow
                  key={cartoon || 'switch'}
                  mode={cartoon || 'switch'}
                  theme={theme}
                  variation={variation}
                  sound={showVoice}
                  paused={showPaused}
                  slide={s}
                  slideIndex={index}
                  teacherConfig={teacher}
                  coPresenters={(project.characters || []).filter(c => c.active)}
                  quality={quality}
                  transitioning={Boolean(curtain)}
                  onComplete={finishCartoon}
                  onSkip={finishCartoon}
                >
                  <CurtainTransition
                    character={theme.character}
                    active={Boolean(curtain)}
                    performance={curtain?.performance ?? performance}
                    onCovered={showNextScene}
                    onFinished={finishCurtain}
                  />
                </CartoonShow>
              )}

              {!presentationMode && (
                <StageControls
                  theme={theme}
                  onTheme={changeScene}
                  voice={showVoice}
                  onVoice={() => setShowVoice(v => !v)}
                  duration={showDuration}
                  seconds={showSeconds}
                  onDuration={changeShowDuration}
                  paused={showPaused}
                  onPause={() => setShowPaused(v => !v)}
                  onPreview={index < slides.length - 1 && !cartoon && !curtain ? startCartoon : null}
                />
              )}

              {laser && <div className="laser-dot" style={{ left: pointer.x, top: pointer.y }} />}
              {presentationMode && (
                <PresenterOverlay
                  index={index}
                  total={slides.length}
                  paused={paused}
                  onTogglePause={() => setPaused(v => !v)}
                  onPrev={() => go(v => v - 1)}
                  onNext={() => go(v => v + 1)}
                  onExit={toggleFullscreen}
                  onReplayIntro={() => setCartoon('entrance')}
                  slideNote={s.note || teacher.narrationScript}
                  timeText={time}
                />
              )}
            </div>

            <div className="right-rail"><span>STUDIO / DATA</span><i /><span>UZBEKISTAN</span></div>
          </main>

          {timelineOpen && !presentationMode && (
            <section className={`studio-bottom-timeline ${mobileDrawer === 'timeline' ? 'mobile-open' : ''}`}>
              <TimelineEditor
                timeline={project.timeline}
                onChange={tl => updateProject(prev => ({ ...prev, timeline: tl }))}
                playhead={playhead}
                playing={timelinePlaying}
                onPlayToggle={setTimelinePlaying}
                onScrub={(t) => { setPlayhead(t); }}
              />
            </section>
          )}
        </div>

        {studioOpen && !presentationMode && (
          <aside className={`studio-dock-right ${mobileDrawer === 'right' ? 'mobile-open' : ''}`}>
            <div className="studio-dock-tabs">
              <button type="button" className={rightTab === 'teacher' ? 'is-active' : ''} onClick={() => setRightTab('teacher')}>O‘qituvchi</button>
              <button type="button" className={rightTab === 'effects' ? 'is-active' : ''} onClick={() => setRightTab('effects')}>Effekt & Sifat</button>
            </div>
            <div className="studio-dock-body">
              {rightTab === 'teacher' && (
                <VirtualTeacherPanel
                  slideIndex={index}
                  slide={s}
                  teacher={teacher}
                  onChange={(nextTeacher) => updateSlideAt(index, { teacher: nextTeacher })}
                  onTriggerAction={(act) => setTeacherAction(act)}
                  onHighlightTarget={(elId) => triggerHighlight(elId, 2500)}
                  onBatchSynthesize={async (onProg) => {
                    for (let i = 0; i < slides.length; i++) {
                      const t = createTeacherSlideConfig(slides[i], i);
                      if (t.narrationScript) {
                        await synthesizeUzbekSpeech({
                          text: t.narrationScript,
                          voiceId: t.voiceId,
                          rate: t.rate ?? 1,
                          pitch: t.pitch ?? 0,
                          slideIndex: project.isTemplate ? i : null,
                        }).catch(() => {});
                      }
                      onProg?.(i + 1, slides.length);
                    }
                  }}
                />
              )}

              {rightTab === 'effects' && (
                <div className="studio-panel-stack">
                  <div className="studio-section-head"><h4>Grafik sifat va Kamera effektlari</h4></div>
                  <label>
                    Grafik sifat rejimi
                    <select value={quality} onChange={e => setQuality(e.target.value)}>
                      {Object.values(QUALITY_PRESETS).map(q => (
                        <option key={q.id} value={q.id}>{q.label}</option>
                      ))}
                    </select>
                  </label>
                  {[
                    ['spotlight', 'Sahna projektori (Spotlight)'],
                    ['particles', 'Chang zarralari (Dust particles)'],
                    ['dof', 'Depth of Field ramka xiraligi'],
                    ['parallax', 'Kamera parallaksi'],
                    ['stageLighting', 'Dinamik sahna yoritish'],
                    ['cameraTracking', 'Personajga kamera fokusi'],
                    ['applause', 'Tomoshabin qarsagi'],
                  ].map(([key, lbl]) => (
                    <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <input
                        type="checkbox"
                        style={{ width: 'auto' }}
                        checked={project.effects?.[key] !== false}
                        onChange={e => updateProject(p => ({ ...p, effects: { ...p.effects, [key]: e.target.checked } }))}
                      />
                      <span>{lbl}</span>
                    </label>
                  ))}
                  <label>
                    Baxmal foni
                    <select value={theme.velvet} onChange={e => changeScene({ velvet: e.target.value })}>
                      {[['plum', 'Binafsha'], ['navy', 'To‘q ko‘k'], ['pine', 'Zumrad'], ['wine', 'Bordo']].map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                    </select>
                  </label>
                  <label>
                    Shrift uslubi
                    <select value={theme.font} onChange={e => changeScene({ font: e.target.value })}>
                      {[['classic', 'Klassik'], ['orbitron', 'Orbitron'], ['oxanium', 'Oxanium'], ['rajdhani', 'Rajdhani']].map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                    </select>
                  </label>
                </div>
              )}
            </div>
          </aside>
        )}
      </div>

      <footer className="controlbar">
        <div className="progress-track"><i style={{ width: `${(index + 1) / slides.length * 100}%` }} /></div>
        <div className="control-row">
          <div className="control-left">
            <button onClick={() => setMap(true)}><Menu size={16} /> MUNDARIJA</button>
            <div className="stage-teacher-hud-bar">
              <button type="button" className={teacherSpeaking ? 'is-speaking' : ''} onClick={startTeacherSpeech}>
                {teacherSpeaking ? <><Square size={12} /> To‘xtatish</> : <><MessageSquare size={12} /> {teacher.character} tushuntirsin</>}
              </button>
              <button type="button" onClick={() => startCartoon()}>
                <Sparkles size={12} /> Teatr sahnasi
              </button>
              <button type="button" onClick={() => setMotionLabOpen(true)}>Harakatlar</button>
              {teacher.question && (
                <button type="button" onClick={() => setShowClassroom(true)}>
                  <HelpCircle size={12} /> Savol-Javob
                </button>
              )}
            </div>
          </div>
          <div className="control-mid">
            <button className="nav-button" disabled={index === 0} onClick={() => go(v => v - 1)} aria-label="Oldingi slayd"><ArrowLeft size={19} /></button>
            <span>{String(index + 1).padStart(2, '0')} <i>/</i> {String(slides.length).padStart(2, '0')}</span>
            <button className="nav-button next" disabled={index === slides.length - 1} onClick={() => go(v => v + 1)} aria-label="Keyingi slayd"><ArrowRight size={19} /></button>
          </div>
          <div className="control-right">
            <button onClick={() => setPaused(v => !v)} title="Taymerni to‘xtatish yoki davom ettirish">{paused ? <Play size={15} /> : <Pause size={15} />} <Clock3 size={15} /> {time}</button>
            <span>{performance ? 'PERFORMANCE MODE' : `${QUALITY_PRESETS[quality]?.label || '60 FPS'}`}</span>
          </div>
        </div>
      </footer>

      <audio ref={teacherAudioRef} onEnded={stopTeacherSpeech} />

      {editDeck && <DeckTemplate initial={savedDeck} onSave={loadLegacyDeck} onDemo={() => loadLegacyDeck(null)} onClose={() => setEditDeck(false)} />}

      {motionLabOpen && <MotionLab character={theme.character} quality={quality} onClose={() => setMotionLabOpen(false)} />}
      {showClassroom && teacher.question && (
        <ClassroomQuizOverlay
          question={teacher.question}
          character={teacher.character}
          voiceId={teacher.voiceId}
          score={classroomScore}
          onScoreChange={setClassroomScore}
          onClose={() => setShowClassroom(false)}
          quality={quality}
        />
      )}

      {showProjectsModal && (
        <div className="studio-modal-backdrop" onClick={() => setShowProjectsModal(false)}>
          <section className="projects-modal" role="dialog" aria-modal="true" aria-label="Taqdimot loyihalari" onClick={e => e.stopPropagation()}>
            <div className="studio-section-head">
              <h4>Taqdimot Loyihalari Tizimi</h4>
              <button type="button" onClick={() => setShowProjectsModal(false)}><X size={16} /></button>
            </div>
            <div className="studio-grid-2">
              <label>
                Shablon / Fan tanlang
                <select value={newProjTpl} onChange={e => setNewProjTpl(e.target.value)}>
                  {SUBJECT_TEMPLATES.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </label>
              <label>
                Yangi loyiha nomi
                <input value={newProjName} onChange={e => setNewProjName(e.target.value)} placeholder="Masalan: Fizika 1-dars" />
              </label>
            </div>
            <div className="inline-btns">
              <button type="button" className="btn-accent" onClick={() => {
                const created = createNewProjectFromTemplate(newProjTpl, newProjName);
                setProject(created);
                setIndex(0);
                activeIndexRef.current = 0;
                setNewProjName('');
                setShowProjectsModal(false);
              }}><Plus size={14} /> Yangi loyiha yaratish</button>
              <button type="button" onClick={() => {
                const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                Object.assign(document.createElement('a'), { href: url, download: `${project.id}.json` }).click();
                setTimeout(() => URL.revokeObjectURL(url), 1000);
              }}>JSON Eksport</button>
            </div>
            <div className="studio-panel-stack">
              {projectsList.map(p => (
                <div key={p.id} className={`char-card ${p.id === project.id ? 'is-selected' : ''}`} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <div>
                    <strong>{p.name}</strong>
                    <small style={{ display: 'block', color: '#9ab2cb' }}>{p.subject} · {p.slides?.length || 0} ta slayd</small>
                  </div>
                  <div className="inline-btns">
                    <button type="button" onClick={() => { setProject(p); setIndex(0); activeIndexRef.current = 0; setShowProjectsModal(false); }}>Ochish</button>
                    {!p.isTemplate && (
                      <button type="button" onClick={async () => { await deleteProject(p.id); listProjects().then(setProjectsList); }}>O‘chirish</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {map && (
        <div className="modal-backdrop" onClick={() => setMap(false)}>
          <aside className="map-panel" onClick={e => e.stopPropagation()}>
            <div className="modal-head"><div><small>NAVIGATION / {slides.length} SCENES</small><h3>Mundarija</h3></div><button aria-label="Yopish" onClick={() => setMap(false)}><X /></button></div>
            <div className="map-groups">{Object.entries(grouped).map(([chapter, items]) => <div key={chapter}><h4>{chapter}</h4>{items.map(item => <button key={item.i} className={index === item.i ? 'current' : ''} onClick={() => { go(item.i); setMap(false); }}><span>{String(item.i + 1).padStart(2, '0')}</span>{item.title}</button>)}</div>)}</div>
          </aside>
        </div>
      )}
      {notes && <div className="notes-panel"><div><b>MA’RUZACHI ESLATMALARI</b><button onClick={() => setNotes(false)} aria-label="Eslatmalarni yopish"><X size={16} /></button></div><p>{s.note || teacher.narrationScript}</p><small>{s.refs?.map(sourceLink)}</small></div>}
      <div className="print-deck">{slides.map((item, i) => <article className="print-page studio-velvet" data-velvet={theme.velvet} data-font={theme.font} key={i}>{!item.freeLayout && <div className="print-content"><small>{project.name} · {String(i + 1).padStart(2, '0')} / {slides.length}</small><h2>{item.title}</h2><p>{item.lead}</p><ul>{(item.facts?.length ? item.facts : [item.note]).filter(Boolean).map(f => <li key={f}>{f}</li>)}</ul><footer>{item.refs?.slice(0, 3).map(id => sources[id]?.label).join(' · ')}</footer></div>}<SlideLayers layers={item.layers} /></article>)}</div>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
