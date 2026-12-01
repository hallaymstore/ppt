import { studioTheme } from './studioTheme';
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowLeft, ArrowRight, AudioLines, BookOpen, Check, ChevronDown, Clock3, Crosshair, ExternalLink, FileDown, Gauge, Maximize, Menu, Pause, Play, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { budgetSeries, debtSeries, questions, slides as fiscalSlides, sources } from './data';
import './style.css';
import './hub.css';
import './game.css';
import './typography.css';
import './layers.css';
import './studio.css';
import CurtainTransition from './CurtainTransition';
import CartoonShow, { StageControls } from './CartoonShow';
import { SlideLayers } from './SlideLayers';
import './slideLayers.css';
import DeckTemplate, { readDeck } from './DeckTemplate';

const fmt = (n, digits=1) => Number(n).toLocaleString('uz-UZ', { maximumFractionDigits:digits, minimumFractionDigits:digits }).replace(/\u00a0/g, ' ');
const foregroundAsset = i => `/assets/foreground-${['vault','ledger','services','tax','debt','policy','crystals','trophy'][i]}.webp`;
const sourceLink = id => <a key={id} className="source-link" href={sources[id]?.url} target="_blank" rel="noreferrer">{sources[id]?.label}<ExternalLink size={13}/></a>;
const ease = [0.22, 1, 0.36, 1];

function Particles({ performance }) {
  const canvas=useRef(null);
  useEffect(()=>{
    if(performance || !canvas.current)return;
    const node=canvas.current,ctx=node.getContext('2d');let raf;
    const points=Array.from({length:34},(_,i)=>({x:(i*139.7)%1000/1000,y:(i*71.9)%1000/1000,s:(i%4+1)*.4,v:.000013*(i%3+1)}));
    const sparkle=['rgba(255,222,128,.69)','rgba(255,144,209,.56)','rgba(151,235,255,.55)'];
    const draw=(t)=>{let w=node.clientWidth,h=node.clientHeight;if(node.width!==w||node.height!==h){node.width=w;node.height=h};ctx.clearRect(0,0,w,h);points.forEach((p,i)=>{let y=((p.y+t*p.v)%1)*h;ctx.fillStyle=sparkle[i%3];ctx.beginPath();ctx.arc(p.x*w,y,p.s,0,Math.PI*2);ctx.fill()});raf=requestAnimationFrame(draw)};raf=requestAnimationFrame(draw);return()=>cancelAnimationFrame(raf);
  },[performance]);
  return <canvas ref={canvas} className="particles" aria-hidden="true"/>;
}

function AnimatedNumber({value}){const n=Number(String(value).replace(',','.')),digits=(String(value).split(',')[1]||'').length,[display,setDisplay]=useState('0');useEffect(()=>{if(!Number.isFinite(n)){setDisplay(value);return}let start,raf;const draw=t=>{start??=t;const k=Math.min(1,(t-start)/850),e=1-Math.pow(1-k,3);setDisplay(fmt(n*e,digits));if(k<1)raf=requestAnimationFrame(draw)};raf=requestAnimationFrame(draw);return()=>cancelAnimationFrame(raf)},[value]);return display}
function Stat({ label,value,detail,accent=false }) { return <div className={`stat-card ${accent?'accent':''}`}><span className="stat-label">{label}</span><b><AnimatedNumber value={value}/></b>{detail&&<small>{detail}</small>}</div> }
function GlassCard({ title,children,icon,subtle=false }) { return <div className={`glass-card ${subtle?'subtle':''}`}><div className="glass-card__head"><span className="micro-icon">{icon||'✦'}</span><h3>{title}</h3></div><div className="glass-card__body">{children}</div></div> }
function FactTiles({ items }) { return <div className="fact-tiles">{items.map((f,i)=><div className="fact-tile reveal" key={f}><span className="tile-index">0{i+1}</span><span>{f}</span><i/></div>)}</div> }
function Range({ label, value, min, max, step=1, onChange, suffix='' }) {return <label className="range-field"><span><b>{label}</b><strong>{fmt(value,step<1?1:0)}{suffix}</strong></span><input aria-label={label} type="range" min={min} max={max} step={step} value={value} onChange={e=>onChange(Number(e.target.value))}/></label>}
function Chip({children,variant=''}) {return <span className={`chip ${variant}`}>{children}</span>}

function BudgetSimulator(){
  const total=402.7;
  const [values,setValues]=useState([100.3,49,18.5,200]);
  const labels=['Ta’lim','Sog‘liqni saqlash','Infratuzilma','Boshqa yo‘nalishlar'];
  const colors=['#ffce62','#ff769c','#69dcda','#b07af8'];
  const used=values.reduce((a,b)=>a+b,0),remaining=total-used;
  const update=(idx,n)=>setValues(prev=>prev.map((v,i)=>i===idx?Math.min(n,Math.max(0,total-prev.reduce((sum,x,j)=>j===idx?sum:sum+x,0))):v));
  return <div className="sim-layout"><div className="sim-panel"><div className="sim-caption"><Chip variant="gold">SHARTLI TAQSIMOT</Chip><span>Jami limit: {fmt(total)} trln so‘m</span></div>{values.map((v,i)=><Range key={labels[i]} label={labels[i]} value={v} min={0} max={250} step={.1} onChange={n=>update(i,n)} suffix=" trln"/>)}<button className="text-button" onClick={()=>setValues([100.3,49,18.5,200])}><RotateCcw size={15}/> Boshlang‘ich holat</button></div><div className="sim-result"><span className="result-eyebrow">SIZNING BUDJETINGIZ</span><strong className="huge-metric">{fmt(used)}<em> trln</em></strong><div className="stack-bar" role="img" aria-label="Budjetning taqsimoti">{values.map((v,i)=><span key={i} style={{width:`${v/total*100}%`,background:colors[i]}}/>)}</div><div className="legend-grid">{labels.map((l,i)=><span key={l}><i style={{background:colors[i]}}/>{l}<b>{fmt(values[i])}</b></span>)}</div><div className="remaining"><span>Taqsimlanmagan</span><b>{fmt(Math.max(remaining,0))} trln</b></div><p className="disclaimer">Harakatlar o‘quv tajribasi; “boshqa” summasi rasmiy xarajat satri sifatida berilmaydi.</p></div></div>
}

function TaxSimulator(){
  const [rates,setRates]=useState([12,15,12]),[collection,setCollection]=useState(85);
  const bases=[80,45,55],labels=['QQS','Foyda solig‘i','Daromad solig‘i'];
  const total=rates.reduce((a,v,i)=>a+bases[i]*v/100*collection/100,0);
  const baseline=[12,15,12].reduce((a,v,i)=>a+bases[i]*v/100*.85,0);
  return <div className="sim-layout"><div className="sim-panel"><div className="sim-caption"><Chip variant="gold">O‘QUV MODELI</Chip><span>Bazalar: 80 / 45 / 55 trln</span></div>{rates.map((r,i)=><Range key={i} label={labels[i]} value={r} min={0} max={30} onChange={n=>setRates(v=>v.map((x,j)=>j===i?n:x))} suffix="%"/>)}<Range label="Yig‘ilish koeffitsiyenti" value={collection} min={50} max={100} onChange={setCollection} suffix="%"/><button className="text-button" onClick={()=>{setRates([12,15,12]);setCollection(85)}}><RotateCcw size={15}/> Qayta boshlash</button></div><div className="sim-result"><span className="result-eyebrow">SHARTLI SOLIQ TUSHUMI</span><strong className="huge-metric">{fmt(total)}<em> trln</em></strong><div className="spark-rule"/><div className="result-comparison"><span>Asosiy holat</span><b>{fmt(baseline)} trln</b></div><div className="result-comparison"><span>Farq</span><b className={total>=baseline?'positive':'negative'}>{total>=baseline?'+':''}{fmt(total-baseline)} trln</b></div><p className="disclaimer">Har bir soliq uchun alohida taxminiy baza ishlatilgan. Bu O‘zbekiston budjeti prognozi emas.</p></div></div>
}

function DebtSimulator(){
  const [debt,setDebt]=useState(48.3),[rate,setRate]=useState(5),[gdp,setGdp]=useState(180);
  const interest=debt*rate/100,ratio=debt/gdp*100;
  return <div className="sim-layout"><div className="sim-panel"><div className="sim-caption"><Chip variant="gold">SHARTLI MODEL</Chip><span>Birlik: mlrd AQSH dollari</span></div><Range label="Qarz qoldig‘i" value={debt} min={10} max={110} step={.1} onChange={setDebt} suffix=" mlrd"/><Range label="Yillik o‘rtacha foiz" value={rate} min={0} max={15} step={.1} onChange={setRate} suffix="%"/><Range label="Taxminiy YAIM" value={gdp} min={80} max={400} onChange={setGdp} suffix=" mlrd"/><button className="text-button" onClick={()=>{setDebt(48.3);setRate(5);setGdp(180)}}><RotateCcw size={15}/> Qayta boshlash</button></div><div className="sim-result"><span className="result-eyebrow">QARZ / YAIM · MODEL</span><strong className="huge-metric">{fmt(ratio)}<em>%</em></strong><div className="result-comparison"><span>Shartli yillik foiz</span><b>{fmt(interest,2)} mlrd $</b></div><div className="result-comparison"><span>Qarz qoldig‘i</span><b>{fmt(debt)} mlrd $</b></div><div className="spark-rule"/><p className="disclaimer">Rasmiy fakt alohida: 2026-yil II chorakda qarz 48,315 mlrd $, YAIMga nisbati dastlabki prognoz bo‘yicha 27,0%.</p></div></div>
}

const scenarios=[
  {title:'Iqtisodiy inqiroz', icon:'shield', revenue:-8,expense:9,activity:-5,explain:'Soliq bazasi qisqaradi; himoya xarajatlariga ehtiyoj ortadi.'},
  {title:'Inflyatsiya bosimi',icon:'ruby',revenue:5,expense:8,activity:-2,explain:'Nominal tushum o‘sishi mumkin, real xarajat qiymati ham oshadi.'},
  {title:'Soliq imtiyozi',icon:'emerald',revenue:-6,expense:0,activity:3,explain:'Qisqa davrda tushum kamayishi, faollik oshishi mumkin.'},
  {title:'Maqsadli xarajat',icon:'coin',revenue:0,expense:10,activity:4,explain:'Davlat xarajati ortadi; samara loyiha sifatiga bog‘liq.'},
];
function ScenarioSimulator(){const [active,setActive]=useState(0),s=scenarios[active];return <div className="scenario-wrap"><div className="scenario-picks">{scenarios.map((c,i)=><button key={i} onClick={()=>setActive(i)} className={`scenario-option ${active===i?'active':''}`}><img src={`/assets/badge-${c.icon}.webp`} alt=""/><b>{c.title}</b></button>)}</div><div className="scenario-view"><Chip variant="gold">YO‘NALISHLI TAXMIN</Chip><h3>{s.title}</h3><p>{s.explain}</p><div className="scenario-metrics">{[['Daromad',s.revenue],['Xarajat',s.expense],['Faollik',s.activity]].map(([l,v])=><div key={l}><small>{l}</small><b className={v>=0?'positive':'negative'}>{v>=0?'+':''}{v}%</b></div>)}</div><p className="disclaimer">Boshlang‘ich qiymat 100 deb olingan. Foizlar taxminiy va rasmiy prognoz emas.</p></div></div>}

const tickStyle={fill:'#fff0cb',fontSize:13,fontWeight:800};
function BudgetChart({mini=false,performance=false}){return <ResponsiveContainer width="100%" height="100%"><BarChart data={budgetSeries} margin={{top:20,right:10,bottom:5,left:0}} barGap={8}><CartesianGrid stroke="#ffe5ac36" vertical={false}/><XAxis dataKey="year" tick={tickStyle} axisLine={false} tickLine={false}/><YAxis tick={tickStyle} axisLine={false} tickLine={false} width={42}/><Tooltip contentStyle={{background:'#351759',border:'2px solid #ffdb88',borderRadius:9,color:'#fff'}} formatter={(v,n)=>[`${fmt(v)} trln so‘m`,n==='revenue'?'Daromad':'Xarajat']}/><Legend formatter={n=>n==='revenue'?'Daromad':'Xarajat'} wrapperStyle={{fontSize:13,color:'#fff1dc'}}/><Bar dataKey="revenue" fill="#ffd067" stroke="#fff1ad" strokeWidth={1} radius={[5,5,0,0]} isAnimationActive={!performance}/><Bar dataKey="expenses" fill="#f981ad" stroke="#ffd0dc" strokeWidth={1} radius={[5,5,0,0]} isAnimationActive={!performance}/></BarChart></ResponsiveContainer>}
function DebtChart({performance=false}){return <ResponsiveContainer width="100%" height="100%"><AreaChart data={debtSeries} margin={{top:20,right:18,bottom:5,left:0}}><defs><linearGradient id="debtGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ffcf65" stopOpacity=".58"/><stop offset="95%" stopColor="#fa7cad" stopOpacity="0"/></linearGradient></defs><CartesianGrid stroke="#ffe5ac36" vertical={false}/><XAxis dataKey="year" tick={tickStyle} axisLine={false} tickLine={false}/><YAxis domain={[35,52]} tick={tickStyle} axisLine={false} tickLine={false} width={42}/><Tooltip contentStyle={{background:'#351759',border:'2px solid #ffdb88',borderRadius:9,color:'#fff'}} formatter={v=>`${fmt(v,3)} mlrd $`}/><Area dataKey="amount" type="monotone" stroke="#ffe288" strokeWidth={4} fill="url(#debtGrad)" isAnimationActive={!performance}/></AreaChart></ResponsiveContainer>}

function Dashboard({performance}){const [mode,setMode]=useState('budget');return <div className="dashboard-wrap"><div className="tab-row"><button className={mode==='budget'?'selected':''} onClick={()=>setMode('budget')}>Budjet · trln so‘m</button><button className={mode==='debt'?'selected':''} onClick={()=>setMode('debt')}>Qarz · mlrd $</button></div><div className="dashboard-main"><div className="chart-panel">{mode==='budget'?<BudgetChart performance={performance}/>:<DebtChart performance={performance}/>}</div><div className="dashboard-side">{mode==='budget'?<><Stat label="2024 · IJRO" value="274,4" detail="Daromad, trln so‘m"/><Stat label="2025 · IJRO" value="359,8" detail="Daromad, trln so‘m" accent/><Stat label="2026 · REJA" value="368,9" detail="Daromad, trln so‘m"/></>:<><Stat label="2024 · YIL OXIRI" value="40,199" detail="mlrd AQSH dollari"/><Stat label="2025 · YIL OXIRI" value="46,851" detail="mlrd AQSH dollari" accent/><Stat label="2026 · II CHORAK" value="48,315" detail="mlrd AQSH dollari"/></>}</div></div><p className="dashboard-note">{mode==='budget'?'2024–2025 — ijro; 2026 — tasdiqlangan reja. Birlik: trln so‘m.':'2024–2025 yil oxiri; 2026 II chorak holati. Birlik: mlrd AQSH dollari.'}</p></div>}

function Quiz(){const [current,setCurrent]=useState(0),[chosen,setChosen]=useState(null),[score,setScore]=useState(0),[done,setDone]=useState(false);const q=questions[current];const restart=()=>{setCurrent(0);setChosen(null);setScore(0);setDone(false)};return <div className="quiz-wrap">{done?<div className="quiz-finish"><img className="badge-art" src={`/assets/badge-${score>=13?'crown':score>=9?'star':'emerald'}.webp`} alt=""/><Chip variant="gold">ACHIEVEMENT UNLOCKED</Chip><h3>{score>=13?'Fiskal strateg':score>=9?'Bilimdon tahlilchi':'Izlanuvchi'}</h3><strong>{score} / 15</strong><p>{score>=13?'Ajoyib! Siz asosiy tushunchalarni puxta egallagansiz.':'Ma’lumotlarni qayta ko‘rib, natijangizni yaxshilang.'}</p><button className="action-button" onClick={restart}><RotateCcw size={16}/> Qayta ishlash</button></div>:<><div className="quiz-top"><Chip variant="gold">{current+1} / 15 · SAVOL</Chip><span>Ball: {score}</span></div><div className="quiz-progress"><i style={{width:`${(current+1)/15*100}%`}}/></div><h3>{q.q}</h3><div className="quiz-options">{q.a.map((opt,i)=><button key={i} disabled={chosen!==null} className={chosen!==null?(i===q.c?'correct':chosen===i?'wrong':''):''} onClick={()=>{setChosen(i);if(i===q.c)setScore(s=>s+1)}}><span>{String.fromCharCode(65+i)}</span>{opt}{chosen!==null&&i===q.c&&<Check size={18}/>}</button>)}</div><div className="quiz-bottom">{chosen!==null?<><p>{chosen===q.c?'To‘g‘ri!':'To‘g‘ri javob: '+q.a[q.c]}</p><button className="action-button" onClick={()=>{if(current===14)setDone(true);else{setCurrent(v=>v+1);setChosen(null)}}}>{current===14?'Natijani ko‘rish':'Keyingi savol'}<ArrowRight size={16}/></button></>:<span>Javobni tanlang</span>}</div></>}</div>}

function FlowScene({facts}) {return <div className="flow-scene"><div className="flow-thread"/>{facts.map((f,i)=><div className="flow-node reveal" key={i}><span className="flow-orb">{['◈','◆','✦','◇'][i%4]}</span><b>{f}</b><small>0{i+1} / BOSQICH</small></div>)}</div>}
function Allocation(){return <div className="allocation-wrap"><div className="allocation-radial"><div className="allocation-ring"><div><small>JAMI XARAJAT</small><b>402,7</b><span>TRILN SO‘M · REJA</span></div></div></div><div className="allocation-lines"><div><span>IJTIMOIY SOHA</span><b>220,1 trln</b><i style={{width:'55%'}}/></div><div><span>TA’LIM <em>ijtimoiy soha ichida</em></span><b>100,3 trln</b><i style={{width:'25%'}}/></div><div><span>SOG‘LIQ <em>ijtimoiy soha ichida</em></span><b>49,0 trln</b><i style={{width:'12%'}}/></div><div><span>INFRATUZILMA DASTURI</span><b>18,5 trln</b><i style={{width:'5%'}}/></div></div></div>}

function HubTabs({tabs}){const [active,setActive]=useState(0);return <div className="hub-layout"><div className="hub-tabs" role="tablist">{tabs.map(([label],i)=><button key={i} role="tab" aria-selected={active===i} className={active===i?'selected':''} onClick={()=>setActive(i)}>{label}</button>)}</div><div className="hub-panel" role="tabpanel" key={active}>{tabs[active][1]}</div></div>}
function QuickCheck({question,options,answer,explain}){const [choice,setChoice]=useState(null);return <div className="quick-check"><div className="quick-mark"><img className="quick-gem" src="/assets/badge-ruby.webp" alt=""/> <span>MINI CHALLENGE</span></div><h3>{question}</h3><div className="quick-answers">{options.map((o,i)=><button key={i} disabled={choice!==null} className={choice!==null?(i===answer?'correct':choice===i?'wrong':''):''} onClick={()=>setChoice(i)}><strong>{String.fromCharCode(65+i)}</strong>{o}</button>)}</div>{choice!==null&&<div className="quick-feedback"><b>{choice===answer?'TO‘G‘RI JAVOB':'YANA BIR BOR O‘YLAB KO‘RING'}</b><p>{explain}</p><button onClick={()=>setChoice(null)}><RotateCcw size={14}/> Qayta urinish</button></div>}</div>}
function BudgetHub({s}){return <HubTabs tabs={[
 ['Mohiyati va vazifalari',<div className="hub-two"><div className="explain-box"><Chip variant="gold">BUDJET TIZIMI</Chip><h3>Davlat uchun moliyaviy xarita</h3><p>Budjet jamiyat ehtiyojlari uchun yig‘ilgan resurslarni taqsimlaydi. Uning asosiy rollari: qayta taqsimlash, jamoat xizmatlarini moliyalash va iqtisodiy barqarorlikni qo‘llash.</p><div className="inline-flow"><span>Soliq</span><i>→</i><span>Budjet</span><i>→</i><span>Xizmat</span></div></div><div className="compact-facts">{s.facts.slice(0,3).map((f,i)=><p key={f}><b>0{i+1}</b>{f}</p>)}</div></div>],
 ['Balans va tuzilma',<div className="hub-two"><div className="explain-box"><Chip variant="gold">ASOSIY FORMULA</Chip><div className="compact-formula">DAROMAD <b>−</b> XARAJAT <b>=</b> BALANS</div><p>Musbat balans — profitsit; manfiy balans — taqchillik. Masalan, 100 − 110 = −10 trln so‘m (shartli misol). Qarz bu farqni moliyalash vositalaridan biridir.</p></div><div className="compact-facts"><p><b>01</b>Respublika budjeti: umumdavlat vazifalari.</p><p><b>02</b>Mahalliy budjetlar: hududiy ehtiyojlar.</p><p><b>03</b>Maqsadli jamg‘armalar: belgilangan yo‘nalishlar.</p></div></div>],
 ['Mini test',<QuickCheck question="Daromad 100, xarajat 110 trln bo‘lsa nima yuz beradi?" options={['10 trln profitsit','10 trln taqchillik','Qarz avtomatik nol bo‘ladi']} answer={1} explain="100 − 110 = −10 trln. Manfiy balans taqchillikni bildiradi."/>]
]}/>}
function FinanceHub({s,performance}){return <HubTabs tabs={[
 ['Ijro va reja',<div className="hub-two finance-table"><div className="hub-chart"><BudgetChart performance={performance}/></div><div className="finance-side"><div className="mini-table"><div><b>YIL / STATUS</b><b>DAROMAD</b><b>XARAJAT</b></div>{budgetSeries.map(v=><div key={v.year}><span>{v.year} <small>{v.type}</small></span><strong>{fmt(v.revenue)}</strong><strong>{fmt(v.expenses)}</strong></div>)}</div><p>Birlik: trln so‘m. 2024–2025 — ijro, 2026 — tasdiqlangan reja.</p></div></div>],
 ['Xarajatlar tarkibi',<div className="hub-two"><div className="explain-box"><Chip variant="gold">2025 · YILLIK IJRO</Chip><h3>180,4 trln so‘m</h3><p>Ijtimoiy xarajatlar jami xarajatning 47% ini tashkil etdi. Shundan ta’limga 84,2 trln, sog‘liqni saqlashga 43,3 trln so‘m yo‘naltirildi.</p></div><div className="explain-box"><Chip>2026 · TASDIQLANGAN REJA</Chip><h3>402,7 trln so‘m</h3><p>Jami xarajat. Ijtimoiy soha 220,1 trln; uning ichida ta’lim 100,3 va tibbiyot 49,0 trln. Infratuzilma dasturi 18,5 trln so‘m.</p></div></div>],
 ['Budget Simulator',<BudgetSimulator/>],
 ['Mini test',<QuickCheck question="2026-yil 402,7 trln so‘m qaysi ko‘rsatkich?" options={['Yillik ijro','Tasdiqlangan xarajat rejasi','2025-yil qarzi']} answer={1} explain="2026-yil yakuniy ijrosi emas, davlat budjeti xarajatlarining tasdiqlangan rejasi."/>]
]}/>}
function TaxHub({s}){return <HubTabs tabs={[
 ['Mohiyat va turlar',<div className="hub-two"><div className="explain-box"><Chip variant="gold">SOLIQ KODEKSI</Chip><h3>Baza × stavka</h3><p>Soliq davlat budjeti yoki maqsadli jamg‘armaga to‘lanadigan majburiy beg‘araz to‘lov. Fiskal, tartibga soluvchi va qayta taqsimlovchi vazifalarni bajaradi.</p></div><div className="compact-facts"><p><b>01</b>To‘g‘ri: jismoniy daromad, korxona foydasi.</p><p><b>02</b>Egri: QQS, aksiz; narxga ta’sir qilishi mumkin.</p><p><b>03</b>Resurs: yer, mol-mulk, suvga oid soliqlar.</p></div></div>],
 ['2026 stavkalari',<div className="hub-rates"><div><b>12%</b><span>QQS</span></div><div><b>15%</b><span>Foyda solig‘i</span></div><div><b>12%</b><span>Daromad solig‘i</span></div><div><b>4%</b><span>Aylanmadan soliq</span></div><p>Umumiy bazaviy stavkalar; imtiyozlar va maxsus rejimlar mavjud. Har bir foiz o‘z soliq bazasiga tatbiq etiladi.</p></div>],
 ['Tax Calculator',<TaxSimulator/>],
 ['Mini test',<QuickCheck question="Qo‘shilgan qiymat solig‘i qaysi turga kiradi?" options={['To‘g‘ri soliq','Egri soliq','Davlat qarzi']} answer={1} explain="QQS egri soliq; 2026-yil umumiy bazaviy stavkasi 12%."/>]
]}/>}
function DebtHub({s,performance}){return <HubTabs tabs={[
 ['Tahlil va xatarlar',<div className="hub-two finance-table"><div className="hub-chart"><DebtChart performance={performance}/></div><div className="compact-facts"><p><b>24</b>2024 oxiri: 40,199 mlrd $ · YAIMning 33,1%.</p><p><b>25</b>2025 oxiri: 46,851 mlrd $ · 31,9%.</p><p><b>26</b>2026 II chorak: 48,315 mlrd $ · 27,0%*.</p><small>* Dastlabki prognoz YAIM asosida.</small></div></div>],
 ['Turlari va oqibatlari',<div className="hub-two"><div className="explain-box"><Chip variant="gold">QARZ TARKIBI</Chip><h3>Ichki / tashqi</h3><p>Qarz ichki yoki tashqi manbadan olinadi. Muddat, valyuta va qat’iy yoki o‘zgaruvchan foiz to‘lov xatarini belgilaydi.</p></div><div className="compact-facts"><p><b>01</b>Sabablar: taqchillik, investitsiya, qayta moliyalash.</p><p><b>02</b>Oqibat: foiz to‘lovi kelajak budjet maydonini qisqartiradi.</p><p><b>03</b>Samarali loyiha o‘sish va qaytarish salohiyatini oshiradi.</p></div></div>],
 ['Debt Simulator',<DebtSimulator/>],
 ['Mini test',<QuickCheck question="2026-yil II chorakdagi davlat qarzi qoldig‘i qancha?" options={['48,315 mlrd $','402,7 trln so‘m','33,1 mlrd $']} answer={0} explain="IMV jadvalida 2026-yil II chorak holati: 48,315 mlrd AQSH dollari."/>]
]}/>}
function PolicyHub({s}){return <HubTabs tabs={[
 ['Maqsad va vositalar',<div className="hub-two"><div className="explain-box"><Chip variant="gold">FISKAL BOSHQARUV</Chip><h3>O‘sish va barqarorlik</h3><p>Davlat soliqlar va xarajatlarni muvofiqlashtirib bandlik, ijtimoiy himoya va iqtisodiy faollikka ta’sir etadi. 2026-yil konsolidatsiyalashgan budjet taqchilligi limiti YAIMning 3%.</p></div><div className="compact-facts"><p><b>↗</b>Pasayishda: maqsadli xarajat va vaqtinchalik yengillik.</p><p><b>↘</b>Qizishda: taqchillik va ortiqcha talabni cheklash.</p><p><b>◈</b>Strategiya: natijadorlik, birlamchi balans va qarz barqarorligi.</p></div></div>],
 ['Economic Scenarios',<ScenarioSimulator/>],
 ['Mini test',<QuickCheck question="Iqtisodiy pasayishda qaysi fiskal chorani ko‘rib chiqish mumkin?" options={['Maqsadli xarajat va vaqtinchalik yordam','Barcha xarajatni darhol nolga tushirish','Qarzni YAIMga qo‘shib yuborish']} answer={0} explain="Rag‘batlantiruvchi siyosat pasayishda bandlik va talabni maqsadli qo‘llashi mumkin."/>]
]}/>}
function DashboardHub({s,performance}){return <HubTabs tabs={[
 ['Fiscal Dashboard',<Dashboard performance={performance}/>],
 ['Xalqaro qiyos',<div className="hub-two"><div className="explain-box"><Chip variant="gold">O‘ZBEKISTON / 2026</Chip><h3>3% limit</h3><p>Konsolidatsiyalashgan budjet taqchilligining YAIMga nisbatan cheklangan miqdori.</p></div><div className="explain-box"><Chip>YEVROPA ITTIFOQI</Chip><h3>3% mezon</h3><p>Umumiy hukumat taqchilligi uchun. Qamrov va hisoblash tartibi farq qiladi; raqamlar to‘g‘ridan-to‘g‘ri tenglashtirilmaydi.</p></div></div>],
 ['Amaliy takliflar',<div className="compact-facts proposals">{s.facts.slice(2).concat(['Ta’lim va sog‘liq uchun o‘lchanadigan natija indikatorlari.','Qarz loyihalari uchun valyuta va foiz riskini ochiq baholash.']).map((f,i)=><p key={i}><b>0{i+1}</b>{f}</p>)}</div>],
 ['Mini test',<QuickCheck question="O‘zbekiston va YI uchun ko‘rsatilgan 3% raqamlarini bevosita tenglashtirish mumkinmi?" options={['Ha, qamrovi bir xil','Yo‘q, ko‘rsatkich qamrovi farq qiladi','Bu qarz foizi']} answer={1} explain="O‘zbekistonda konsolidatsiyalashgan budjet limiti, YIda umumiy hukumat mezoni haqida gap ketmoqda."/>]
]}/>}
function FinishHub({s}){return <HubTabs tabs={[
 ['Xulosa',<div className="hub-two"><div className="explain-box"><Chip variant="gold">FISCAL STRATEGY / YAKUN</Chip><h3>Har bir so‘m — tanlov</h3><p>Shaffof daromad, natijador xarajat va boshqariladigan qarz birgalikda uzoq muddatli barqarorlikni ta’minlaydi.</p><small>Abdurahmon Qoryogdiyev · Makroiqtisodiyot</small></div><div className="compact-facts">{s.facts.map((f,i)=><p key={f}><b>0{i+1}</b>{f}</p>)}</div></div>],
 ['15 savol',<Quiz/>],
 ['Manbalar',<div className="sources-grid compact-sources">{Object.keys(sources).map(id=>sourceLink(id))}</div>]
]}/>}

function Content({slide:s,index,performance}){
 switch(s.kind){
  case 'custom-hub':return <div className="custom-facts" data-count={s.facts.length}>{s.facts.map((fact,i)=><p className="explain-box reveal" key={i}>{fact}</p>)}</div>;
  case 'budget-hub':return <BudgetHub s={s}/>;
  case 'finance-hub':return <FinanceHub s={s} performance={performance}/>;
  case 'tax-hub':return <TaxHub s={s}/>;
  case 'debt-hub':return <DebtHub s={s} performance={performance}/>;
  case 'policy-hub':return <PolicyHub s={s}/>;
  case 'dashboard-hub':return <DashboardHub s={s} performance={performance}/>;
  case 'finish-hub':return <FinishHub s={s}/>;
  case 'hero':return <div className="hero-layout"><div className="hero-copy"><div className="hero-eyebrow reveal">FISCAL / STRATEGY <span>2026</span></div><h1 className="reveal">DAVLAT<br/><em>MOLIYASI</em></h1><p className="hero-sub reveal">{s.lead}</p><div className="hero-by reveal"><span>MAKROIQTISODIYOT</span><b>Tayyorladi: Abdurahmon Qoryogdiyev</b></div></div><img className="hero-game-medal" src="/assets/badge-star.webp" alt=""/><img className="hero-coin-cutout" src="/assets/coins.webp" alt=""/><div className="hero-coordinate">UZBEKISTAN / FISCAL SYSTEM</div></div>;
  case 'agenda':return <div className="agenda-grid">{s.facts.map((f,i)=><div className="agenda-item reveal" key={i}><strong>0{i+1}</strong><span>{f}</span><i/></div>)}</div>;
  case 'flow':return <FlowScene facts={s.facts}/>;
  case 'bars':return <div className="chart-layout"><div className="large-chart"><BudgetChart performance={performance}/></div><div className="chart-copy"><Stat label="2024 · IJRO" value="274,4" detail="Daromad · trln so‘m"/><Stat label="2025 · IJRO" value="359,8" detail="Daromad · trln so‘m" accent/><Stat label="2026 · REJA" value="368,9" detail="Daromad · trln so‘m"/></div></div>;
  case 'split':return <div className="split-layout"><div className="big-number reveal"><small>IJTIMOIY XARAJATLAR</small><strong>180,4</strong><em>trln so‘m · 2025 ijro</em><div className="mini-meter"><i/></div><span>Jami xarajatning 47 foizi</span></div><FactTiles items={s.facts}/></div>;
  case 'allocation':return <Allocation/>;
  case 'budget-sim':return <BudgetSimulator/>;
  case 'tax-sim':return <TaxSimulator/>;
  case 'debt-sim':return <DebtSimulator/>;
  case 'scenario':return <ScenarioSimulator/>;
  case 'dashboard':return <Dashboard performance={performance}/>;
  case 'debt-chart':return <div className="chart-layout"><div className="large-chart"><DebtChart performance={performance}/></div><div className="chart-copy"><Stat label="2024 OXIRI" value="40,199" detail="mlrd AQSH dollari"/><Stat label="2025 OXIRI" value="46,851" detail="mlrd AQSH dollari" accent/><Stat label="2026 II CHORAK" value="48,315" detail="mlrd AQSH dollari"/></div></div>;
  case 'formula':return <div className="formula-layout"><div className="formula-main reveal"><span>DAROMAD</span><b>−</b><span>XARAJAT</span><b>=</b><strong>BALANS</strong></div><div className="formula-bottom"><GlassCard title="PROFITSIT" icon="+">Daromad xarajatdan katta</GlassCard><GlassCard title="TAQCHILLIK" icon="−">Xarajat daromaddan katta</GlassCard></div></div>;
  case 'taxonomy':return <div className="taxonomy-grid">{s.facts.map((f,i)=><GlassCard key={i} title={f.split(':')[0]} icon={['◇','◈','✳','⬡'][i]}>{f.includes(':')?f.split(':').slice(1).join(':').trim():f}</GlassCard>)}</div>;
  case 'rates':return <div className="rates-grid">{s.facts.map((f,i)=><div className="rate-card reveal" key={f}><span>{f.split(' — ')[0]}</span><strong>{f.split(' — ')[1]}</strong><small>2026 · BAZAVIY STAVKA</small></div>)}</div>;
  case 'duality':return <div className="duality-grid"><GlassCard title="RAG‘BATLANTIRISH" icon="↗">{s.facts[0]}<small>Talab pasaygan davrda</small></GlassCard><GlassCard title="TIYIB TURISH" icon="↘">{s.facts[1]}<small>Inflyatsiya bosimi kuchayganda</small></GlassCard><div className="duality-bottom">{s.facts[2]}</div></div>;
  case 'comparison':return <div className="comparison-grid"><div><Chip variant="gold">O‘ZBEKISTON / 2026</Chip><strong>3%</strong><span>Konsolidatsiyalashgan budjet taqchilligi uchun limit</span></div><div className="comparison-divider">≠</div><div><Chip>YEVROPA ITTIFOQI</Chip><strong>3%</strong><span>Umumiy hukumat taqchilligi uchun mezon</span></div><p>Ko‘rsatkich qamrovi va hisoblash usuli farq qiladi.</p></div>;
  case 'glossary':return <div className="glossary-grid">{s.facts.map((f,i)=><div key={i}><span>0{i+1}</span><b>{f.split(':')[0]}</b><p>{f.split(':').slice(1).join(':')}</p></div>)}</div>;
  case 'quiz':return <Quiz/>;
  case 'closing':return <div className="closing-layout"><div className="closing-orbit">✦</div><h3>Rahmat!</h3><p>{s.lead}</p><FactTiles items={s.facts}/><small>Abdurahmon Qoryogdiyev · Makroiqtisodiyot</small></div>;
  case 'sources':return <div className="sources-grid">{Object.keys(sources).map(id=>sourceLink(id))}</div>;
  case 'statement':return <div className="statement-layout"><div className="statement-art"><div className="art-core">{index<13?'◈':index<17?'%':index<22?'◇':'✦'}</div><div className="art-orbit o1"/><div className="art-orbit o2"/></div><FactTiles items={s.facts}/></div>;
  default:return <FactTiles items={s.facts}/>;
 }
}

function App(){
 const [savedDeck,setSavedDeck]=useState(readDeck),[customDeck,setCustomDeck]=useState(()=>localStorage.getItem("fiscal-use-custom")==="true"?readDeck():null),[editDeck,setEditDeck]=useState(false);
 const slides=useMemo(()=>customDeck?customDeck.slides.map(item=>({...item,kind:'custom-hub',chapter:customDeck.title,eyebrow:'',refs:[],note:item.lead})):fiscalSlides,[customDeck]);
 const [index,setIndex]=useState(0),[map,setMap]=useState(false),[notes,setNotes]=useState(false),[laser,setLaser]=useState(false),[sound,setSound]=useState(false),[performance,setPerformance]=useState(()=>localStorage.getItem('fiscal-performance')==='true'),[elapsed,setElapsed]=useState(0),[paused,setPaused]=useState(false),[presentationMode,setPresentationMode]=useState(false),[curtain,setCurtain]=useState(null);
 const [pointer,setPointer]=useState({x:0,y:0});const touch=useRef(null),audio=useRef(null),stage=useRef(null),scene=useRef(null),frame=useRef(null),activeIndexRef=useRef(0),curtainBusy=useRef(false);
 const [showDuration,setShowDuration]=useState(0),[showPaused,setShowPaused]=useState(false);
 const [showVoice,setShowVoice]=useState(true);
 const [cartoon,setCartoon]=useState(null),[showSeconds,setShowSeconds]=useState(0);
 const [variation,setVariation]=useState(0);
 const lastAudienceBeat=useRef(0);
 const loadTemplate = deck => {
   if(curtainBusy.current) return;
   if(deck) setSavedDeck(deck);
   setCustomDeck(deck);
   setSceneChoice(null);
   localStorage.setItem("fiscal-use-custom",String(Boolean(deck)));
   activeIndexRef.current=0;
   setIndex(0);
   setCartoon(null);
   setShowSeconds(0);
   lastAudienceBeat.current=0;
   setEditDeck(false);
 };
 const s=slides[index];
 const [sceneChoice,setSceneChoice]=useState(null);
 const theme=studioTheme({...customDeck?.theme,...sceneChoice});
 const changeScene = choice => setSceneChoice(previous => ({...previous,...choice}));
 const clickSound=()=>{if(!sound)return;try{const ctx=audio.current?.ctx;if(!ctx)return;const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type='sine';osc.frequency.setValueAtTime(520,ctx.currentTime);osc.frequency.exponentialRampToValueAtTime(850,ctx.currentTime+.06);gain.gain.setValueAtTime(.025,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.09);osc.connect(gain).connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+.09)}catch{}};
 const go = (next, keepScene = false) => {
   const from = activeIndexRef.current;
   const to = Math.min(slides.length - 1, Math.max(0, typeof next === 'function' ? next(from) : next));
   if (to === from || curtainBusy.current) return;
   curtainBusy.current = true;
   if(!keepScene) setCartoon(null);
   clickSound();
   setCurtain({ to, performance, withReturn:keepScene });
 };
 const showNextScene = () => {
   activeIndexRef.current = curtain.to;
   setIndex(curtain.to);
 };
 const finishCurtain = () => {
   curtainBusy.current = false;
   setCurtain(null);
   setShowSeconds(0);
   lastAudienceBeat.current=0;
   setCartoon(curtain.withReturn ? 'return' : null);
 };
 const changeShowDuration = duration => {
   setShowDuration(duration);
   setShowSeconds(0);
   lastAudienceBeat.current=0;
   setShowPaused(false);
   setCartoon(null);
 };
 const finishCartoon = () => {
   if(cartoon==='entrance') {
     setVariation(v=>v+1);
     go(v=>v+1,true);
   } else setCartoon(null);
 };
 const startCartoon = () => {
   if(curtainBusy.current||activeIndexRef.current===slides.length-1) return;
   setCartoon(current=>current==='entrance'||current==='return'?current:'entrance');
 };
 useEffect(()=>{
   if(!showDuration||showPaused||editDeck||(cartoon&&cartoon!=='audience')||curtain||index===slides.length-1) return;
   const timer=setInterval(()=>{if(!document.hidden)setShowSeconds(v=>v+1)},1000);
   return ()=>clearInterval(timer);
 },[showDuration,showPaused,editDeck,cartoon,curtain,index]);
 useEffect(()=>{
   if(!showDuration||showPaused||editDeck||cartoon||curtain||index===slides.length-1||!showSeconds) return;
   if(showSeconds>=showDuration) startCartoon();
   else if(Math.floor(showSeconds/30)>lastAudienceBeat.current){
     lastAudienceBeat.current=Math.floor(showSeconds/30);
     setVariation(v=>v+1);
     setCartoon('audience');
   }
 },[showDuration,showPaused,editDeck,cartoon,curtain,index,showSeconds]);
 const toggleSound=()=>{if(sound){audio.current?.osc.stop();audio.current?.ctx.close();audio.current=null;setSound(false);return}try{const ctx=new (window.AudioContext||window.webkitAudioContext)(),osc=ctx.createOscillator(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();osc.type='sine';osc.frequency.value=82;filter.type='lowpass';filter.frequency.value=190;gain.gain.value=.012;osc.connect(filter).connect(gain).connect(ctx.destination);osc.start();audio.current={ctx,osc};setSound(true)}catch{setSound(false)}};
 useEffect(()=>()=>{try{audio.current?.osc.stop();audio.current?.ctx.close()}catch{}},[]);
 useEffect(()=>{if(paused)return;const id=setInterval(()=>setElapsed(v=>v+1),1000);return()=>clearInterval(id)},[paused]);
 useEffect(()=>{localStorage.setItem('fiscal-performance',String(performance))},[performance]);
 useEffect(()=>{const handler=e=>{if(editDeck){if(e.key==='Escape')setEditDeck(false);return}const tag=e.target?.tagName?.toLowerCase();if(['input','textarea','select','button'].includes(tag))return;if(e.key==='Escape'){setMap(false);setNotes(false);setLaser(false);setPresentationMode(false);if(document.fullscreenElement)document.exitFullscreen?.();return}if(e.key==='ArrowRight'||e.key===' '||e.key==='PageDown'){e.preventDefault();startCartoon()}if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();go(v=>v-1)}if(e.key==='Home')go(0);if(e.key==='End')go(slides.length-1);if(e.key.toLowerCase()==='f')toggleFullscreen();if(e.key.toLowerCase()==='l')setLaser(v=>!v);if(e.key.toLowerCase()==='n')setNotes(v=>!v);if(e.key.toLowerCase()==='p')setPerformance(v=>!v)};window.addEventListener('keydown',handler);return()=>window.removeEventListener('keydown',handler)},[sound,performance,slides.length,editDeck]);
 useLayoutEffect(()=>{if(!scene.current||performance)return;const ctx=gsap.context(()=>{gsap.fromTo('.reveal',{opacity:0,y:24,filter:'blur(7px)'},{opacity:1,y:0,filter:'blur(0px)',stagger:.075,duration:.7,ease:'power3.out',clearProps:'filter'})},scene);return()=>ctx.revert()},[index,performance]);
 const toggleFullscreen=()=>{setPresentationMode(v=>!v);if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.().catch(()=>{})};
 useEffect(()=>{const sync=()=>{if(!document.fullscreenElement)setPresentationMode(false)};document.addEventListener('fullscreenchange',sync);return()=>document.removeEventListener('fullscreenchange',sync)},[]);
 const onTouchStart=e=>{touch.current={x:e.changedTouches[0].screenX,y:e.changedTouches[0].screenY}};
 const onTouchEnd=e=>{if(!touch.current)return;let dx=e.changedTouches[0].screenX-touch.current.x,dy=e.changedTouches[0].screenY-touch.current.y;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.3){if(dx<0)startCartoon();else go(v=>v-1);}touch.current=null};
 const handlePointer=e=>{if(!laser||!stage.current)return;const box=stage.current.getBoundingClientRect();if(frame.current)cancelAnimationFrame(frame.current);frame.current=requestAnimationFrame(()=>setPointer({x:e.clientX-box.left,y:e.clientY-box.top}))};
 const time=`${String(Math.floor(elapsed/60)).padStart(2,'0')}:${String(elapsed%60).padStart(2,'0')}`;
 const grouped=useMemo(()=>slides.reduce((acc,item,i)=>{(acc[item.chapter]??=[]).push({...item,i});return acc},Object.create(null)),[slides]);
 return <div className={`app ${performance?'performance-mode':''} ${presentationMode?'presentation-mode':''}`}><header className="topbar"><div className="brand"><span className="studio-mark" aria-hidden="true">H</span><div><b>Hallaym <em>Studio</em></b><small>TAQDIMOT MUHARRIRI</small></div></div><div className="top-center"><span className="status-line"/><span>{s.chapter.toUpperCase()}</span><i/> <span>{String(index+1).padStart(2,'0')} / {slides.length}</span></div><div className="toolbar"><button type="button" className="template-toggle" onClick={()=>setEditDeck(true)}>Taqdimot yaratish</button><button title="Mundarija" aria-label="Mundarija" onClick={()=>setMap(true)}><Menu/></button><button title="Ma’ruzachi eslatmalari (N)" aria-label="Eslatmalar" className={notes?'is-active':''} onClick={()=>setNotes(v=>!v)}><BookOpen/></button><button title="Lazer ko‘rsatkichi (L)" aria-label="Lazer" className={laser?'is-active':''} onClick={()=>setLaser(v=>!v)}><Crosshair/></button><button title="Fon musiqasi va tugma ovozi" aria-label="Ovoz" className={sound?'is-active':''} onClick={toggleSound}>{sound?<Volume2/>:<VolumeX/>}</button><button title="Performance Mode (P)" aria-label="Performance Mode" className={performance?'is-active':''} onClick={()=>setPerformance(v=>!v)}><Gauge/></button><button title="PDF eksport" aria-label="PDF eksport" onClick={()=>window.print()}><FileDown/></button><button title="To‘liq ekran (F)" aria-label="To‘liq ekran" onClick={toggleFullscreen}><Maximize/></button></div></header>
 <main className="presentation-shell"><div className="side-rail"><div className="rail-text">MACROECONOMICS <span>·</span> 2026</div><div className="rail-bars">{Array.from({length:5},(_,i)=><i key={i} className={['Kirish','Budjet','Daromad va xarajat','Soliqlar','Qarz','Siyosat','Yakun'].indexOf(s.chapter)>=i?'active':''}/>)}</div><small>01 — {String(slides.length).padStart(2,'0')}</small></div><div className="stage-frame" ref={stage} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} onPointerMove={handlePointer}><AnimatePresence mode="sync" initial={false}><motion.section key={index} ref={scene} data-velvet={theme.velvet} data-font={theme.font} style={customDeck?{"--template-accent":["#e4a7ff","#88e7d1","#ffd38f","#8fbbff"][index%4]}:undefined} className={`stage stage--${s.kind}`} initial={performance?{opacity:0}:{opacity:0,scale:1.025,x:24}} animate={{opacity:1,scale:1,x:0}} exit={performance?{opacity:0}:{opacity:0,scale:.985,x:-28}} transition={{duration:performance?.10:.29,ease}}><div className="stage-bg studio-velvet" aria-hidden="true"/><div className="stage-ornate" aria-hidden="true">{['ruby','emerald','coin','star'].map((gem,i)=><img key={gem} className={`ornate-${['tl','tr','bl','br'][i]}`} src={`/assets/badge-${gem}.webp`} alt=""/>)}</div><Particles performance={performance}/>{!customDeck&&<div className={`scene-relic-wrap relic-${index+1}`} aria-hidden="true"><motion.img src={foregroundAsset(index)} alt="" initial={performance?{opacity:1}:{opacity:0,scale:.74,rotate:-6}} animate={{opacity:1,scale:1,rotate:0}} transition={{duration:performance?.1:.9,ease}}/></div>}<img className="stage-emblem" src={`/assets/badge-${['star','crown','coin','emerald','shield','graph','chest','star'][index%8]}.webp`} alt=""/><div className="stage-noise"/><div className="stage-topline"><span>F/S <i>·</i> {s.eyebrow}</span><span>UZ / 2026</span></div>{!s.freeLayout&&<div className="stage-content">{s.kind!=='hero'&&<div className="slide-intro"><span className="eyebrow reveal">{s.eyebrow}</span><h2 className="reveal">{s.title}</h2><p className="reveal">{s.lead}</p></div>}<Content slide={s} index={index} performance={performance}/></div>}<SlideLayers layers={s.layers}/><div className="stage-footer"><span>{s.refs?.slice(0,2).map(sourceLink)}</span><div>{String(index+1).padStart(2,'0')}<i/> {String(slides.length).padStart(2,'0')}</div></div></motion.section></AnimatePresence>{(cartoon||curtain)&&<CartoonShow key={cartoon||'switch'}
    mode={cartoon||'switch'} theme={theme} variation={variation} sound={showVoice} paused={showPaused}
    slide={s} transitioning={Boolean(curtain)} onComplete={finishCartoon} onSkip={finishCartoon}>
   <CurtainTransition character={theme.character} active={Boolean(curtain)} performance={curtain?.performance??performance} onCovered={showNextScene} onFinished={finishCurtain}/>
 </CartoonShow>}
 <StageControls theme={theme} onTheme={changeScene} voice={showVoice} onVoice={()=>setShowVoice(v=>!v)} duration={showDuration} seconds={showSeconds} onDuration={changeShowDuration} paused={showPaused} onPause={()=>setShowPaused(v=>!v)} onPreview={index<slides.length-1&&!cartoon&&!curtain?startCartoon:null}/>
 {laser&&<div className="laser-dot" style={{left:pointer.x,top:pointer.y}}/>}{presentationMode&&<div className="fullscreen-controls"><button aria-label="Oldingi slayd" disabled={index===0} onClick={()=>go(v=>v-1)}><ArrowLeft size={19}/></button><span>{index+1} / {slides.length}</span><button aria-label="Keyingi slayd" disabled={index===slides.length-1} onClick={startCartoon}><ArrowRight size={19}/></button><button aria-label="Taqdimot rejimidan chiqish" onClick={toggleFullscreen}><X size={19}/></button></div>}</div><div className="right-rail"><span>FISCAL / DATA</span><i/><span>UZBEKISTAN</span></div></main>
 <footer className="controlbar"><div className="progress-track"><i style={{width:`${(index+1)/slides.length*100}%`}}/></div><div className="control-row"><div className="control-left"><button onClick={()=>setMap(true)}><Menu size={16}/> MUNDARIJA</button><span className="keyboard-hint">← → / SPACE / F / N / P</span></div><div className="control-mid"><button className="nav-button" disabled={index===0} onClick={()=>go(v=>v-1)} aria-label="Oldingi slayd"><ArrowLeft size={19}/></button><span>{String(index+1).padStart(2,'0')} <i>/</i> {String(slides.length).padStart(2,'0')}</span><button className="nav-button next" disabled={index===slides.length-1} onClick={startCartoon} aria-label="Keyingi slayd"><ArrowRight size={19}/></button></div><div className="control-right"><button onClick={()=>setPaused(v=>!v)} title="Taymerni to‘xtatish yoki davom ettirish">{paused?<Play size={15}/>:<Pause size={15}/>} <Clock3 size={15}/> {time}</button><span>{performance?'PERFORMANCE MODE':'CINEMATIC MODE'}</span></div></div></footer>
 {editDeck&&<DeckTemplate initial={savedDeck} onSave={loadTemplate} onDemo={()=>loadTemplate(null)} onClose={()=>setEditDeck(false)}/>}
 {map&&<div className="modal-backdrop" onClick={()=>setMap(false)}><aside className="map-panel" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><small>NAVIGATION / {slides.length} SCENES</small><h3>Mundarija</h3></div><button aria-label="Yopish" onClick={()=>setMap(false)}><X/></button></div><div className="map-groups">{Object.entries(grouped).map(([chapter,items])=><div key={chapter}><h4>{chapter}</h4>{items.map(item=><button key={item.i} className={index===item.i?'current':''} onClick={()=>{go(item.i);setMap(false)}}><span>{String(item.i+1).padStart(2,'0')}</span>{item.title}</button>)}</div>)}</div></aside></div>}
 {notes&&<div className="notes-panel"><div><b>MA’RUZACHI ESLATMALARI</b><button onClick={()=>setNotes(false)} aria-label="Eslatmalarni yopish"><X size={16}/></button></div><p>{s.note}</p><small>{s.refs?.map(sourceLink)}</small></div>}
 <div className="print-deck">{slides.map((item,i)=><article className="print-page studio-velvet" data-velvet={theme.velvet} data-font={theme.font} key={i}>{!item.freeLayout&&<div className="print-content"><small>{customDeck?.title??'FISCAL STRATEGY'} · {String(i+1).padStart(2,'0')} / {slides.length}</small><h2>{item.title}</h2><p>{item.lead}</p><ul>{(item.facts.length?item.facts:[item.note]).map(f=><li key={f}>{f}</li>)}</ul><footer>{item.refs?.slice(0,3).map(id=>sources[id]?.label).join(' · ')}</footer></div>}<SlideLayers layers={item.layers}/></article>)}</div>
 </div>
}

createRoot(document.getElementById('root')).render(<App/>);
