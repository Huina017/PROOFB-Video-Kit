import {effects} from '../animations/index.js';
import {html,picture} from './dom.js';
import {revealText,cells} from '../cells/index.js';
import {string,number,choice,direction,timing,accent} from './schema.js';

const reveal={text:string(true),granularity:choice('grapheme','word','line'),direction:choice('left','right'),stagger:number(0,.99),...timing};
const revealDefaults={granularity:'word',direction:'right',stagger:.55};
const spotlight={src:string(true),alt:string(),x:number(0,1),y:number(0,1),radius:number(0,100),
  softness:number(0,100),opacity:number(0,1),color:string(),...timing};

export const specials={
  spotlight:{schema:spotlight,defaults:{alt:'',x:.5,y:.5,radius:19,softness:12,opacity:.85,color:'var(--vdk-background)'},build(p) {
    const element=html('section','vdk-stage');
    const overlay=html('div','vdk-overlay');
    element.append(picture(p.src,p.alt),overlay);
    return {element,render:(_,t)=>effects.spotlight(overlay,t,p)};
  }},
  textReveal:{schema:reveal,defaults:revealDefaults,build:revealText}
};

const configurations={
  slide:{direction,distance:number()},fade:{from:number(0,1),to:number(0,1)},
  scale:{from:number(0),to:number(0),origin:string()},rotation:{angleDeg:number(),origin:string()},
  maskReveal:{direction},stagger:{direction:choice('right','left'),stagger:number(0,.99)},
  pathDrawing:{},numberCounter:cells.number.schema,barGrowth:{origin:string()},
  circleFill:{ratio:number(0,1),direction:choice('right','left')}
};
configurations.zoom=configurations.scale;

export const effectPreviews=Object.fromEntries(Object.entries(configurations).map(([effect,schema])=>[
  'effect-'+effect,{schema:{...schema,...timing},defaults:effect==='numberCounter'?{to:100,precision:0}:{},build(p) {
    if(effect==='numberCounter') return cells.number.build(p);
    const element=html('div','vdk-panel vdk-effect');
    if(effect==='pathDrawing') return cells.arrow.build({...cells.line.defaults,heads:'none',drawMode:'forward'});
    if(effect==='circleFill') {
      const ns='http://www.w3.org/2000/svg';
      const svg=document.createElementNS(ns,'svg');
      svg.setAttribute('viewBox','0 0 100 100');
      const ring=document.createElementNS(ns,'circle');
      for(const [key,value] of Object.entries({cx:50,cy:50,r:36,fill:'none',stroke:'var(--vdk-primary)','stroke-width':12})) ring.setAttribute(key,value);
      svg.append(ring);
      element.append(svg);
      return {element,render:(_,t)=>effects.circleFill(ring,t,p)};
    }
    const pieces=Array.from({length:effect==='stagger'?4:1},()=>cells.shape.build({shape:'square',color:'var(--vdk-primary)'}).element);
    element.append(...pieces);
    return {element,render:(_,t)=>effects[effect](effect==='stagger'?pieces:pieces[0],t,p)};
  }}
]));
