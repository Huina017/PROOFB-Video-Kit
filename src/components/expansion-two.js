import {html} from '../core/dom.js';
import {invalid} from '../core/instance.js';
import {string,number,choice,arrayOf,object,timing} from '../core/schema.js';

const ns='http://www.w3.org/2000/svg';
const S=(tag,attrs={},text)=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text!==undefined)e.textContent=text;return e;};
const ink='var(--vdk-text)',accent='var(--vdk-accent)',secondary='var(--vdk-secondary)';
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
function stage(id){const element=html('section',`vdk-stage vdk-expansion vdk-${id.toLowerCase()}`),art=S('svg',{viewBox:'0 0 960 540',preserveAspectRatio:'xMidYMid meet',role:'img'});element.append(art);return {element,art};}
function text(parent,x,y,value,size=26){parent.append(S('text',{x,y,fill:ink,'font-size':size,'font-weight':600,'text-anchor':'middle','dominant-baseline':'middle'},value));}
const part=object({label:string(true)});

const C056={schema:{parts:arrayOf(part,{required:true,minLength:2,maxLength:5}),...timing},defaults:{parts:[{label:'외장'},{label:'중심'},{label:'받침'}]},build(p){
  const {element,art}=stage('C056');const groups=p.parts.map((entry,i)=>{const g=S('g'),w=160,h=58,x=400,y=160+i*75;g.append(S('rect',{x,y,width:w,height:h,rx:12,fill:i%2?secondary:accent,opacity:.85}));text(g,480,y+h/2,entry.label,22);art.append(g);return g;});
  return {element,render:(_,t)=>groups.forEach((g,i)=>{const q=ease(t*1.6-i*.14);g.style.transform=`translate(${(1-q)*(i%2?-235:235)}px,${(1-q)*(i-1)*65}px)`;g.style.opacity=String(.2+.8*q);})};
}};
const C058={schema:{condition:choice('rain','snow','sun'),...timing},defaults:{condition:'rain'},build(p){
  const {element,art}=stage('C058');art.append(S('rect',{x:0,y:390,width:960,height:150,fill:secondary,opacity:.45}));art.append(S('path',{d:'M 0 390 H 960',stroke:accent,'stroke-width':4}));const cloud=S('g');cloud.append(S('ellipse',{cx:480,cy:155,rx:165,ry:62,fill:secondary}));art.append(cloud);const drops=Array.from({length:17},(_,i)=>{const x=170+(i%9)*76,y=260+Math.floor(i/9)*70;const e=p.condition==='snow'?S('circle',{cx:x,cy:y,r:8,fill:ink}):S('path',{d:`M ${x} ${y} l -13 31`,stroke:accent,'stroke-width':5,'stroke-linecap':'round'});art.append(e);return e;});
  if(p.condition==='sun'){cloud.style.opacity='.2';art.append(S('circle',{cx:480,cy:190,r:78,fill:accent}));}
  return {element,render:(_,t)=>drops.forEach((e,i)=>{const q=ease(t*2-i*.055);e.style.opacity=p.condition==='sun'?'0':String(q);e.style.transform=`translateY(${(1-q)*-65}px)`;})};
}};
const C059={
  schema:{frontLabel:string(),backLabel:string(),frontImage:string(),backImage:string(),width:number(120,880),height:number(120,500),shape:choice('rectangle','circle','star'),radius:number(0,100),...timing},
  defaults:{frontLabel:'앞면',backLabel:'뒷면',frontImage:'',backImage:'',width:400,height:300,shape:'rectangle',radius:30},
  build(p,_theme,{scope}){
    const {element,art}=stage('C059');
    const panel=S('g');
    const bounds={x:(960-p.width)/2,y:(540-p.height)/2,width:p.width,height:p.height};
    const circleRadius=Math.min(p.width,p.height)/2;
    const starPath=()=>Array.from({length:10},(_,i)=>{
      const radius=(i%2?0.43:1),angle=-Math.PI/2+i*Math.PI/5;
      return `${i?'L':'M'} ${480+Math.cos(angle)*p.width/2*radius} ${270+Math.sin(angle)*p.height/2*radius}`;
    }).join(' ')+' Z';
    const shapeNode=(fill='#fff')=>p.shape==='circle'?S('circle',{cx:480,cy:270,r:circleRadius,fill}):p.shape==='star'?S('path',{d:starPath(),fill}):S('rect',{...bounds,rx:p.radius,fill});
    const cropId='turntable-photo';
    panel.style.transformOrigin='480px 270px';
    panel.append(shapeNode(accent));
    if(p.frontImage || p.backImage){
      const clip=S('clipPath',{id:scope.idFor(cropId)});
      clip.append(shapeNode());
      const defs=S('defs');
      defs.append(clip);
      art.append(defs);
    }
    function face(title,photo,labelKey){
      if(!photo && !title.trim()) throw invalid(labelKey,'A face needs a label or a photo');
      const content=S('g');
      if(photo) content.append(S('image',{href:photo,...bounds,preserveAspectRatio:'xMidYMid slice',
        'clip-path':scope.urlFor(cropId)}));
      if(title.trim()){
        const contrast=photo?{fill:'#fff',stroke:'#111','stroke-width':3,'stroke-linejoin':'round','paint-order':'stroke'}
          : {fill:'var(--vdk-background)'};
        content.append(S('text',{x:480,y:photo?bounds.y+bounds.height*.82:270,...contrast,
          'font-size':photo?28:44,'font-weight':700,'text-anchor':'middle','dominant-baseline':'middle'},title));
      }
      panel.append(content);
      return content;
    }
    const front=face(p.frontLabel,p.frontImage,'frontLabel');
    const back=face(p.backLabel,p.backImage,'backLabel');
    art.append(panel);
    return {element,render:(_,t)=>{
      const turn=Math.cos(t*Math.PI*2);
      const width=Math.abs(turn);
      panel.style.transform='scaleX('+width+')';
      front.style.visibility=turn<0?'hidden':'visible';
      back.style.visibility=turn<0?'visible':'hidden';
    }};
  }
};
export const expansionTwo={C056,C058,C059};
