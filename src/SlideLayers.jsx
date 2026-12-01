import { useRef, useState } from 'react';

const kinds = { text:'Matn', rectangle:'To‘rtburchak', circle:'Doira', star:'Yulduz', image:'Rasm' };
const maxLayers = 24;
const colorPattern = /^#[\da-f]{6}$/i;
const imagePattern = /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/;
const number = (value, min, max, fallback) => typeof value === 'number' && Number.isFinite(value)
  ? Math.min(max, Math.max(min,value)) : fallback;

export function cleanLayers(layers) {
  if (!Array.isArray(layers)) return [];
  return layers.filter(layer => layer && Object.hasOwn(kinds,layer.kind) &&
    (layer.kind !== 'image' || (typeof layer.image === 'string' && layer.image.length <= 280000 && imagePattern.test(layer.image))))
    .slice(0,maxLayers).map((layer,index) => {
      const width = number(layer.width,5,100,25);
      const height = number(layer.height,5,100,15);
      return {
        id:'layer-'+index, kind:layer.kind,
        x:number(layer.x,0,100-width,10), y:number(layer.y,0,100-height,35), width,height,
        color:colorPattern.test(layer.color) ? layer.color : '#ffd88e',
        size:number(layer.size,1.5,12,4),
        text:typeof layer.text === 'string' ? layer.text.slice(0,300) : '',
        ...(layer.kind === 'image' ? { image:layer.image, crop:Array.from({length:4},(_,i)=>number(layer.crop?.[i],0,40,0)) } : {}),
      };
    });
}

export function SlideLayers({layers,selected,onPointer,onSelect}) {
  if (!layers?.length) return null;
  return <div className={'slide-layers'+(onPointer?' slide-layers--editable':'')}>
    {layers.map(layer=>{
      const style = { left:layer.x+'%',top:layer.y+'%',width:layer.width+'%',height:layer.height+'%',color:layer.color,
        '--layer-size':layer.size+'cqw' };
      const props = {style,className:'slide-layer layer-'+layer.kind+(selected===layer.id?' layer-selected':'')};
      const content = layer.kind==='text' ? layer.text : layer.kind==='star' ? '★'
        : layer.kind==='image' ? <img draggable={false} src={layer.image} alt="" style={{clipPath:'inset('+layer.crop.map(x=>x+'%').join(' ')+')'}}/>
        : <span className="layer-shape"/>;
      return onPointer
        ? <button {...props} key={layer.id} type="button" aria-label={kinds[layer.kind]+(layer.text?' · '+layer.text:'')} aria-pressed={selected===layer.id}
            onClick={()=>onSelect(layer.id)} onPointerDown={event=>onPointer(event,layer)}>{content}</button>
        : <div {...props} key={layer.id}>{content}</div>;
    })}
  </div>;
}

async function prepareImage(file) {
  if (!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size > 12_000_000) {
    throw new Error('12 MB gacha bo‘lgan PNG, JPEG yoki WebP rasm tanlang.');
  }
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1,720/Math.max(bitmap.width,bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1,Math.round(bitmap.width*scale));
    canvas.height = Math.max(1,Math.round(bitmap.height*scale));
    canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
    const image = canvas.toDataURL('image/webp',.78);
    if (image.length > 280000) throw new Error('Bu rasm juda katta. Kichikroq rasm tanlang.');
    return {image,aspect:canvas.width/canvas.height};
  } finally { bitmap.close(); }
}

export default function SlideLayerEditor({slide,onChange,theme,clipboard,onClipboard}) {
  const [selected,setSelected] = useState(null);
  const [error,setError] = useState('');
  const preview = useRef(null);
  const drag = useRef(null);
  const input = useRef(null);
  const layers = slide.layers ?? [];
  const item = layers.find(layer=>layer.id===selected);
  const room = layers.length < maxLayers;
  function add(kind, fields = {}) {
    if (!room) return;
    const id = crypto.randomUUID();
    const offset = layers.length % 7 * 3;
    onChange({layers:[...layers,{kind,x:10+offset,y:42+offset,width:kind==='text'?34:19,height:kind==='text'?14:22,
      size:4,color:'#ffd88e',text:kind==='text'?'Yangi matn':'',crop:[0,0,0,0], ...fields,id}]});
    setSelected(id);
  }
  function update(id, fields) {
    onChange({layers:layers.map(layer=>{
      if (layer.id!==id) return layer;
      const next={...layer,...fields};
      return {...next,x:number(next.x,0,100-next.width,0),y:number(next.y,0,100-next.height,0)};
    })});
  }
  function remove() {
    onChange({layers:layers.filter(layer=>layer.id!==selected)});
    setSelected(null);
  }
  function move(event) {
    if (drag.current?.pointer!==event.pointerId) return;
    const {left,top,px,py,width,height,id} = drag.current;
    update(id,{x:left+(event.clientX-px)*100/width,y:top+(event.clientY-py)*100/height});
  }
  function grab(event,layer) {
    if (event.button!==0) return;
    setSelected(layer.id);
    const {width,height}=preview.current.getBoundingClientRect();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current={pointer:event.pointerId,id:layer.id,left:layer.x,top:layer.y,px:event.clientX,py:event.clientY,width,height};
  }
  async function imageSelected(event) {
    const file = event.target.files?.[0];
    event.target.value='';
    if (!file) return;
    try {
      const {image,aspect} = await prepareImage(file);
      const width = aspect >= 1 ? 28 : Math.max(7,28*aspect);
      const height = Math.min(45,width*16/9/aspect);
      add('image',{image,width,height});
      setError('');
    } catch (e) { setError(e.message); }
  }
  function front() {
    onChange({layers:[...layers.filter(layer=>layer.id!==selected),item]});
  }
  const controls = item ? [
    ['X',item.x,0,100-item.width,value=>update(item.id,{x:value})],
    ['Y',item.y,0,100-item.height,value=>update(item.id,{y:value})],
    ['Eni',item.width,5,100,value=>update(item.id,{width:value})],
    ['Bo‘yi',item.height,5,100,value=>update(item.id,{height:value})],
    ...(item.kind==='text'?[['Shrift o‘lchami',item.size,1.5,12,value=>update(item.id,{size:value})]]:[]),
    ...(item.kind==='image'?['Tepadan','O‘ngdan','Pastdan','Chapdan'].map((label,i)=>['Qirqish · '+label,item.crop[i],0,40,
      value=>update(item.id,{crop:item.crop.map((part,index)=>index===i?value:part)})]):[]),
  ] : [];
  return <section className="layer-editor" aria-label="Slayd sahnasini tahrirlash">
    <div className="layer-tools">
      {Object.entries(kinds).map(([kind,label])=><button key={kind} type="button" disabled={!room}
        onClick={()=>kind==='image'?input.current.click():add(kind)}>+ {label}</button>)}
      <button type="button" disabled={!room||!clipboard} onClick={()=>add(clipboard.kind,clipboard)}>Joylash</button>
      <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={imageSelected}/>
    </div>
    <label className="layer-free"><input type="checkbox" checked={Boolean(slide.freeLayout)} onChange={e=>onChange({freeLayout:e.target.checked})}/> Erkin joylashuv</label>
    <div ref={preview} className="layer-preview studio-velvet" data-font={theme.font} data-velvet={theme.velvet}
      onPointerMove={move} onLostPointerCapture={()=>{drag.current=null;}} onPointerDown={e=>{if(e.target===e.currentTarget)setSelected(null);}}>
      {!slide.freeLayout&&<div className="layer-preview-copy"><strong>{slide.title||'Slayd sarlavhasi'}</strong><p>{slide.lead}</p>
        {slide.facts.filter(Boolean).slice(0,6).map((fact,i)=><span key={i}>{fact}</span>)}</div>}
      <SlideLayers layers={layers} selected={selected} onPointer={grab} onSelect={setSelected}/>
    </div>
    {item&&<div className="layer-inspector">
      {item.kind==='text'&&<label>Matn <textarea value={item.text} maxLength={300} rows={2} onChange={e=>update(item.id,{text:e.target.value})}/></label>}
      {item.kind!=='image'&&<label>Rang <input type="color" value={item.color} onChange={e=>update(item.id,{color:e.target.value})}/></label>}
      <div className="layer-sliders">{controls.map(([label,value,min,max,apply])=><label key={label}>{label} <output>{Math.round(value)}%</output>
        <input type="range" min={min} max={max} step=".5" value={value} onChange={e=>apply(Number(e.target.value))}/>
      </label>)}</div>
      <div className="layer-tools">
        <button type="button" onClick={front}>Oldinga chiqarish</button>
        <button type="button" onClick={()=>{onClipboard(item);remove();}}>Kesib olish</button>
        <button type="button" onClick={remove}>Elementni o‘chirish</button>
      </div>
    </div>}
    {error&&<p role="alert">{error}</p>}
  </section>;
}
