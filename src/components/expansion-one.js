import {html} from '../core/dom.js';
import {iconShape} from '../cells/index.js';
import {isSvgIcon} from '../core/svg-icon.js';
import {string,number,choice,arrayOf,object,timing} from '../core/schema.js';
import {invalid} from '../core/instance.js';

const ns='http://www.w3.org/2000/svg';
const svg=(tag,attrs={},value)=>{const node=document.createElementNS(ns,tag);for(const [key,v] of Object.entries(attrs))node.setAttribute(key,v);if(value!==undefined)node.textContent=value;return node;};
const clamp=n=>Math.max(0,Math.min(1,n));
const ink='var(--vdk-text)',accent='var(--vdk-accent)',secondary='var(--vdk-secondary)';
function surface(id){const root=html('section',`vdk-stage vdk-expansion vdk-${id.toLowerCase()}`);const art=svg('svg',{viewBox:'0 0 960 540',preserveAspectRatio:'xMidYMid meet',role:'img'});root.append(art);return {root,art};}
const label=(parent,x,y,value,size=24,fill=ink)=>parent.append(svg('text',{x,y,fill,'font-size':size,'font-weight':'600','text-anchor':'middle','dominant-baseline':'middle'},value));
const path=(parent,d,stroke=secondary,width=5)=>{const el=svg('path',{d,fill:'none',stroke,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round'});parent.append(el);return el;};
const item=object({label:string(true),value:number(0,100),color:string()});

const C051={schema:{streams:arrayOf(item,{required:true,minLength:2,maxLength:5}),...timing},defaults:{streams:[{label:'유입 A',value:70},{label:'유입 B',value:45},{label:'유입 C',value:30}]},build(p){
  const {root,art}=surface('C051');const total=p.streams.reduce((sum,v)=>sum+v.value,0)||1;
  const lines=p.streams.map((entry,i)=>{const y=100+i*340/(p.streams.length-1);const dy=(i-(p.streams.length-1)/2)*22;const el=path(art,`M 190 ${y} C 390 ${y}, 540 ${270+dy}, 742 270`,entry.color||accent,Math.max(6,entry.value/total*90));label(art,110,y,entry.label,22);return el;});
  art.append(svg('circle',{cx:760,cy:270,r:72,fill:accent}));label(art,760,270,String(p.streams.reduce((s,v)=>s+v.value,0)),32,'var(--vdk-background)');
  return {element:root,render:(_,t)=>lines.forEach((el,i)=>{el.style.opacity=t>i/lines.length?.85:.12;el.style.strokeDasharray='1000';el.style.strokeDashoffset=String(1000*(1-clamp(t*1.25-i*.12)));})};
}};
const cyclePhase = {
  ...object({
    label:string(),
    icon:string(),
    iconSize:{...number(8,112),defaultValue:32}
  }),
  check(phase,path) {
    if (phase.icon && !isSvgIcon(phase.icon)) throw invalid(path+'.icon','Expected an SVG icon');
    if (!phase.icon && !phase.label?.trim()) throw invalid(path+'.label','A phase needs a label or an SVG icon');
  }
};
const C053={
  schema:{phases:arrayOf(cyclePhase,{required:true,minLength:3,maxLength:6}),phaseDesign:choice('circle','none'),...timing},
  defaults:{phases:[{label:'수집'},{label:'처리'},{label:'활용'}],phaseDesign:'circle'},
  build(p,_theme,{scope}){
  const {root,art}=surface('C053');
  const phaseRadius=56;
  const phaseStroke=4;
  const maskId='cycle-ring-mask';
  const mask=svg('mask',{id:scope.idFor(maskId),maskUnits:'userSpaceOnUse',x:0,y:0,width:960,height:540});
  mask.append(svg('rect',{x:0,y:0,width:960,height:540,fill:'white'}));
  const defs=svg('defs');
  defs.append(mask);
  art.append(defs);
  const nodes=p.phases.map((entry,i)=>{
    const angle=-Math.PI/2+i*2*Math.PI/p.phases.length;
    const x=480+180*Math.cos(angle);
    const y=270+180*Math.sin(angle);
    mask.append(svg('circle',{cx:x,cy:y,r:phaseRadius+phaseStroke/2,fill:'black'}));
    const group=svg('g');
    if (p.phaseDesign === 'circle') {
      group.append(svg('circle',{cx:x,cy:y,r:phaseRadius,fill:secondary,stroke:accent,'stroke-width':phaseStroke}));
    }
    if (isSvgIcon(entry.icon)) {
      const icon=iconShape(entry.icon);
      const size=entry.iconSize ?? cyclePhase.properties.iconSize.defaultValue;
      const iconViewport=24;
      const placement=svg('g',{transform:'translate('+(x-size/2)+' '+(y-size/2)+') scale('+size/iconViewport+')'});
      placement.append(...icon.children);
      group.append(placement);
      if (entry.label?.trim()) label(group,x,y+size/2+12,entry.label,19);
    } else {
      label(group,x,y,entry.label,21);
    }
    art.append(group);
    return group;
  });
  const ring=path(art,'M 480 90 A 180 180 0 1 1 479 90',accent,5);
  ring.setAttribute('mask',scope.urlFor(maskId));
  ring.style.transformOrigin='480px 270px';
  return {element:root,render:(_,t)=>{ring.style.strokeDasharray='1200';ring.style.strokeDashoffset=String(1200*(1-t));nodes.forEach((group,i)=>group.style.opacity=String(clamp(t*p.phases.length-i)));}};
}};
const C055={schema:{layers:arrayOf(object({label:string(true),color:string()}),{required:true,minLength:2,maxLength:6}),stackDirection:choice('top-down','bottom-up'),...timing},defaults:{layers:[{label:'표면'},{label:'중간층'},{label:'기반'}],stackDirection:'top-down'},build(p){
  const {root,art}=surface('C055');const bands=p.layers.map((entry,i)=>{const stackIndex=p.stackDirection==='bottom-up'?p.layers.length-1-i:i;const y=100+stackIndex*340/p.layers.length,h=340/p.layers.length-8;const g=svg('g');g.append(svg('rect',{x:180,y,width:600,height:h,rx:12,fill:entry.color || (i%2?secondary:accent),opacity:i%2?'.45':'.8'}));label(g,480,y+h/2,entry.label,26);art.append(g);return g;});
  const travel=p.stackDirection==='bottom-up'?22:-22;
  return {element:root,render:(_,t)=>bands.forEach((g,i)=>{const v=clamp(t*p.layers.length-i);g.style.opacity=String(v);g.style.transform=`translateY(${(1-v)*travel}px)`;})};
}};
export const expansionOne={C051,C053,C055};
