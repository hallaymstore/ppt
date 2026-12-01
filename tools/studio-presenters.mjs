// Creates original Hallaym Studio artboards using the OpenRive writer.
// Build runner imports the OpenRive factory, document, and ops modules and
// passes those APIs to buildPresenters. Artwork is entirely vector geometry.
import { mouthForTime } from '../src/cartoonSpeech.js';

const cast = [
  { name:'Laylo', skin:'F2AA88', shade:'C57564', hair:'382337', shine:'63405A', jacket:'C74E83', light:'F9A5BD', trousers:'4F488E', shoes:'E37FA8', style:'tails' },
  { name:'Zebo', skin:'DA946A', shade:'AC5D4F', hair:'292139', shine:'504065', jacket:'329E83', light:'9DE5BB', trousers:'315A76', shoes:'E3AE58', style:'bob' },
  { name:'Aziz', skin:'DC9874', shade:'B67054', hair:'2A2338', shine:'51405D', jacket:'4A76BE', light:'A2C8F5', trousers:'343D69', shoes:'5D9BDB', style:'swept' },
  { name:'Jasur', skin:'BC7857', shade:'94543D', hair:'2B2331', shine:'53384A', jacket:'BA713E', light:'F5C789', trousers:'405355', shoes:'E7A658', style:'curls' },
];

export function buildPresenters(factory, documentApi, ops) {
  const { newDoc, newArtboard, newNode, newParametricShape, newPenShape, newAnimation } = factory;
  const { exportRiv } = documentApi;
  const { upsertKeyframe } = ops;
  const doc = newDoc();
  doc.artboards = [];
  const tint = color => Number.parseInt(color.length === 6 ? 'FF' + color : color, 16) >>> 0;
  for (const person of cast) {
    const ab = newArtboard(person.name, 0, 0, 300, 370);
    ab.objects = [];
    ab.animations = [];
    ab.stateMachines = [];
    doc.artboards.push(ab);
    const root = ab.artboard;
    const node = (parent, name, x, y) => {
      const n = newNode(parent.id, name, x, y);
      ab.objects.push(n);
      return n;
    };
    function oval(parent, x, y, width, height, color, rotation = 0) {
      const list = newParametricShape('ellipse', parent.id, x, y, width, height, tint(color));
      if (rotation) list[0].props.rotation = rotation;
      ab.objects.push(...list);
      return list[0];
    }
    function path(parent, color, points) {
      const shape = newPenShape(parent.id, 0, 0, points.map(([x,y,inX,inY,outX,outY])=>({x,y,inX,inY,outX,outY})), true);
      shape.at(-1).props.colorValue = tint(color);
      ab.objects.push(...shape);
      return shape[0];
    }
    const { skin, shade, hair, shine, jacket, light, trousers, shoes, style } = person;
    oval(root,150,350,126,14,'303A214A');
    const body = node(root, 'Body', 150, 193);
    const thighs = [];
    const shins = [];
    const arms = [];
    const forearms = [];
    for (const side of [-1,1]) {
      const thigh = node(body, side < 0 ? 'Left hip' : 'Right hip', side*24, 54);
      oval(thigh,0,23,37,57,trousers);
      oval(thigh,side*6,20,8,38,'20FFFFFF');
      const shin = node(thigh, 'Knee', 0, 42);
      oval(shin,0,18,31,47,trousers);
      oval(shin,side*4,26,24,9,'A01D2446');
      oval(shin,side*5,39,47,20,shoes);
      oval(shin,side*6,43,47,7,'FFF1DB');
      oval(shin,side*12,35,20,4,'70FFFFFF');
      thighs.push(thigh);
      shins.push(shin);
    }
    oval(body,0,46,94,39,trousers);
    path(body,jacket,[[-43,13,0,-20,0,17],[-37,67,-6,-4,13,8],[38,67,-16,8,7,-4],[45,11,0,21,0,-17],[20,-7,18,0,-17,0],[-22,-7,15,0,-18,0]]);
    oval(body,-23,25,14,45,'30FFFFFF',.18);
    oval(body,0,-4,45,19,'FFF1DF');
    oval(body,0,5,24,10,light);
    for (const y of [22,37,52]) {
      oval(body,0,y,9,9,'FFE091');
      oval(body,-1,y-1,3,3,'FFF6D8');
    }
    if(style==='bob'||style==='curls') {
      oval(body,27,28,18,16,light);
      oval(body,27,28,7,7,'FFF0AF');
    } else {
      oval(body,-27,42,20,12,light);
    }
    for (const side of [-1,1]) {
      const upper = node(body, side < 0 ? 'Left shoulder' : 'Right shoulder', side*43, 8);
      oval(upper,0,14,30,44,jacket);
      oval(upper,side*5,9,9,25,'27FFFFFF');
      const lower = node(upper,'Elbow',0,33);
      oval(lower,0,9,24,34,jacket);
      oval(lower,0,21,25,8,light);
      oval(lower,0,29,25,22,skin);
      oval(lower,-side*10,25,9,12,skin);
      arms.push(upper);
      forearms.push(lower);
    }

    const head = node(body,'Head',0,-48);
    oval(head,0,47,34,27,shade);
    if (style==='tails') {
      for(const side of [-1,1]){
        oval(head,side*58,-26,40,55,hair,side*.35);
        oval(head,side*58,-38,27,15,shine,side*.35);
        oval(head,side*43,-23,14,11,light);
      }
    } else if(style==='bob') {
      oval(head,0,5,129,108,hair);
      oval(head,-46,13,38,73,hair,.15);
      oval(head,46,13,38,73,hair,-.15);
    }
    oval(head,-54,12,25,34,skin);
    oval(head,54,12,25,34,skin);
    oval(head,-56,13,10,15,shade);
    oval(head,56,13,10,15,shade);
    oval(head,0,0,117,112,skin);
    oval(head,-31,24,28,15,'87EA7B7F');
    oval(head,31,24,28,15,'87EA7B7F');
    oval(head,0,12,13,8,'A5B86358');
    oval(head,-2,10,7,3,'92FFE8C9');
    if(style==='curls') {
      for(const [x,y,w] of [[-47,-31,30],[-30,-47,38],[-5,-50,42],[20,-48,36],[43,-39,33],[54,-25,26]]) {
        oval(head,x,y,w,w,hair);
        oval(head,x-3,y-5,w*.46,w*.29,shine,-.25);
      }
    } else {
      path(head,hair,[[-57,-5,0,-20,16,-10],[-28,-22,-13,5,18,-9],[16,-38,-15,11,10,16],[55,-9,-15,-5,13,-17],[38,-49,11,10,-11,-15],[-21,-56,20,2,-30,0]]);
      path(head,shine,[[-49,-20,-1,-7,17,-6],[-9,-46,-13,5,17,-5],[27,-48,-13,0,-6,8],[-12,-33,16,-6,-13,2]]);
      if(style==='bob') for(const side of [-1,1]) oval(head,side*52,-5,19,48,hair,side*.12);
    }
    const eyes = [];
    const pupils = [];
    const brows = [];
    for(const side of [-1,1]) {
      const eye = node(head,side<0?'Left eyelid':'Right eyelid',side*24,1);
      oval(eye,0,0,37,42,'533449');
      oval(eye,0,1,34,38,'FFF3E5');
      const pupil = node(eye,'Gaze',1,2);
      oval(pupil,0,0,24,28,style==='bob'?'469D86':'579BBE');
      oval(pupil,0,1,16,22,'231F39');
      oval(pupil,-5,-7,9,8,'FFFFFF');
      oval(pupil,5,7,4,4,'CAECFF');
      const brow = node(head,'Brow',side*23,-23);
      oval(brow,0,0,26,6,hair,side*.12);
      eyes.push(eye);
      pupils.push(pupil);
      brows.push(brow);
    }
    const mouth = node(head,'Mouth',0,34);
    oval(mouth,0,0,29,18,'743B54');
    oval(mouth,0,4,15,5,'D7798B');
    oval(mouth,0,-4,19,4,'FFF4E3');
    mouth.props.scaleY=.36;

    const clips = {
      Idle: { length:120, bob:1.6, lean:.025, arm:.06 },
      Walk: { length:38, bob:4.2, lean:.10, leg:.49, knee:.28, arm:.35 },
      Climb: { length:45, bob:6.5, lean:.16, leg:.55, knee:.53, arm:.48 },
      Descend: { length:44, bob:4.5, lean:-.08, leg:.41, knee:.48, arm:.39, elbows:.65 },
      Rise: { length:40, bob:2, crouch:27, lean:.15, knee:.4, arm:.22 },
      Sit: { length:53, bob:1.3, seat:26, lean:-.06, knee:.58, arm:.14 },
      Talk: { length:234, bob:1.8, lean:.035, arm:.18, talk:true, elbows:.7 },
      Pull: { length:46, bob:3.4, lean:-.19, leg:.25, knee:.22, arm:.24, pull:true, elbows:.82 },
    };
    for(const [name, clip] of Object.entries(clips)) {
      const animation = newAnimation(name,60,clip.length);
      if(name==='Rise') animation.props.loopValue=0;
      ab.animations.push(animation);
      for(const fraction of [0,.125,.25,.375,.5,.625,.75,.875,1]) {
        const phase = Math.PI*2*fraction;
        const swing = Math.sin(phase);
        const frame = Math.round(fraction*clip.length);
        const set = (target,prop,value)=>upsertKeyframe(animation,target,prop,value,frame);
        set(body,'y',193+(clip.seat??0)+(clip.crouch??0)*(1-fraction)-Math.abs(swing)*clip.bob);
        set(body,'rotation',clip.lean+.055*swing);
        set(head,'rotation',-(clip.lean*.6)-.07*swing);
        if(!clip.talk) {
          set(mouth,'scaleY',.36);
          set(mouth,'scaleX',clip.pull?.75:1);
        }
        for(let i=0;i<2;i++){
          const sign=i===0?-1:1;
          const gait=swing*sign;
          set(thighs[i],'rotation',gait*(clip.leg??0)+sign*(clip.seat?.25:.04));
          set(shins[i],'rotation',(Math.max(0,-gait)+.2)*(clip.knee??0)*sign);
          set(arms[i],'rotation',clip.pull?1.00+sign*.23+.27*swing:sign*.12-gait*clip.arm);
          set(forearms[i],'rotation',clip.pull?.88+sign*.17:(clip.elbows??.12)*sign+Math.max(0,gait)*.21);
          set(eyes[i],'scaleY',fraction===.75?.13:1);
          set(pupils[i],'x',clip.pull?-3:(clip.leg?2:1)+swing);
          set(brows[i],'rotation',sign*(clip.pull?-.22:.08)+.045*swing);
        }
      }
      if (clip.talk) for (let frame=0;frame<=clip.length;frame+=3) {
        const pose=mouthForTime(frame/60);
        upsertKeyframe(animation,mouth,'scaleY',[.25,1,.85,.42,.29,.24,.62,.74][pose],frame);
        upsertKeyframe(animation,mouth,'scaleX',[1,1.09,.55,1.05,1,1.13,.82,.65][pose],frame);
      }
    }
    // The runtime paints earlier siblings on top. The drawing helpers above
    // describe the illustration from back to front, so invert that order.
    const children = new Map();
    for (const component of ab.objects) {
      const parent = component.props.parentId;
      if (!children.has(parent)) children.set(parent,[]);
      children.get(parent).push(component);
    }
    function paintOrder(parent) {
      const layer = children.get(parent.id) ?? [];
      const ordered = parent.type==='Node'||parent.type==='Artboard' ? [...layer].reverse() : layer;
      return ordered.flatMap(item=>[item,...paintOrder(item)]);
    }
    ab.objects=paintOrder(root);
  }
  return exportRiv(doc);
}
