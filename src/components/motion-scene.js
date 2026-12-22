import {html} from '../core/dom.js';
import {timing} from '../core/schema.js';

export const clamp=x=>Math.min(1,Math.max(0,x));
function draw(parent,tag,attrs){
  const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [key,value] of Object.entries(attrs)) el.setAttribute(key,value);
  parent.append(el);
  return el;
}
export const move=(el,value)=>el.setAttribute('transform',value);
export function scene(schema,defaults,build){
  return {schema:{...schema,...timing},defaults:{...defaults,durationMs:2200,easing:'linear'},build(p){
    const element=html('section','vdk-stage vdk-expansion');
    const svg=draw(element,'svg',{viewBox:'0 0 960 540','stroke-linecap':'round','stroke-linejoin':'round'});
    const group=(parent=svg)=>draw(parent,'g',{});
    const circle=(cx,cy,r,fill,parent=svg)=>draw(parent,'circle',{cx,cy,r,fill});
    const box=(x,y,width,height,rx,fill,parent=svg)=>draw(parent,'rect',{x,y,width,height,rx,fill});
    const line=(d,stroke,width,parent=svg,fill='none')=>draw(parent,'path',{d,stroke,'stroke-width':width,fill});
    const frame=build(p,{group,circle,box,line});
    return {element,render:(_,t)=>frame(clamp(t))};
  }};
}
