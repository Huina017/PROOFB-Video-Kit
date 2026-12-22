import {html,svg} from '../core/dom.js';
import {invalid} from '../core/instance.js';
import {choice,number,string,object,arrayOf,timing} from '../core/schema.js';
import {progress,easings} from '../animations/index.js';

const motion=choice('none','click','doubleClick','drag');
const coordinate=()=>({...number(0,1),required:true});
const point=object({x:coordinate(),y:coordinate(),holdMs:number(0,60000),action:motion},{required:true});
const click=object({x:coordinate(),y:coordinate(),timeMs:{...number(0,3600000),required:true},
  action:choice('click','doubleClick','drag')});
const clamp=v=>Math.min(1,Math.max(0,v));
const mix=(a,b,t)=>a+(b-a)*t;
const paths={
  arrow:'M3 2 L25 20 L15 21 L20 32 L14 35 L9 24 L3 31 Z',
  hand:'M11 18 V6 C11 2 17 2 17 6 V16 C19 13 23 15 23 18 C26 16 30 19 30 22 C33 21 35 24 34 27 L32 33 Q31 36 27 36 H16 Q13 35 10 30 L5 23 Q3 19 7 18 Q9 17 11 20 Z',
  text:'M5 5 H21 M13 5 V32 M5 32 H21'
};
function resolvePath(points,at,route,ease){
  const segment=points.findIndex(point=>at<point.departure);
  if(segment<0)return points.at(-1);
  const next=points[segment],prev=points[segment-1];
  if(!prev||at>=next.arrival)return next;
  const t=ease(clamp((at-prev.departure)/(next.arrival-prev.departure)));
  const x=mix(prev.x,next.x,t),y=mix(prev.y,next.y,t);
  const lift=route==='curve'?Math.sin(t*Math.PI)*.17:0;
  return {x:clamp(x-(next.y-prev.y)*lift),y:clamp(y+(next.x-prev.x)*lift),action:prev.action};
}
export const mouseCursor={
 transparentSurface:true,
 schema:{cursorType:choice('arrow','hand','text'),coordinateSpace:choice('stage','screen'),start:point,end:point,
   waypoints:arrayOf(point,{maxLength:18}),clicks:arrayOf(click,{maxLength:18}),cursorPath:choice('straight','curve'),
   clickEffect:choice('none','ripple','highlight'),cursorSize:number(12,120),cursorColor:string(),outlineColor:string(),...timing},
 defaults:{cursorType:'arrow',coordinateSpace:'stage',start:{x:.17,y:.25},
   end:{x:.72,y:.68,holdMs:420,action:'click'},waypoints:[],clicks:[],cursorPath:'curve',clickEffect:'ripple',
   cursorSize:42,cursorColor:'#fbfbfb',outlineColor:'#171717',durationMs:2600,easing:'easeInOut'},
 build(p,theme,{viewport}){
  const width=viewport.width??960,height=viewport.height??540;
  const duration=p.durationMs;
  const route=[p.start,...p.waypoints,p.end];
  const totalHold=route.reduce((sum,point)=>sum+(point.holdMs??0),0);
  if(totalHold>duration)throw invalid('waypoints','Point holds exceed the animation duration');
  const distances=route.slice(1).map((point,i)=>Math.hypot((point.x-route[i].x)*width,(point.y-route[i].y)*height));
  const length=distances.reduce((sum,d)=>sum+d,0);
  let time=0;
  const points=route.map((point,i)=>{
    if(i)time+=(duration-totalHold)*(length?distances[i-1]/length:1/distances.length);
    const arrival=time;
    time+=point.holdMs??0;
    return {...point,arrival,departure:time};
  });
  for(const [i,click] of p.clicks.entries()){
    if(click.timeMs>duration)throw invalid('clicks['+i+'].timeMs','Click occurs after the end');
  }
  const clicks=[
    ...points.filter(point=>point.action&&point.action!=='none').map(point=>({...point,timeMs:point.arrival})),
    ...p.clicks.map(point=>({...point,action:point.action??'click',explicit:true}))
  ].sort((a,b)=>a.timeMs-b.timeMs);
  const element=html('div','vdk-cursor-stage');
  const drawing=svg('svg',{viewBox:'0 0 '+width+' '+height,'aria-hidden':'true'});
  const halo=svg('circle',{fill:'none',stroke:p.cursorColor,'stroke-width':2});
  const icon=svg('g',{'data-cursor-icon':''});
  const hotspot=p.cursorType==='arrow'?[3,2]:p.cursorType==='hand'?[14,3]:[13,18];
  const text=p.cursorType==='text';
  const look={d:paths[p.cursorType],fill:text?'none':p.cursorColor,stroke:p.outlineColor,'stroke-width':text?6:2,
    'stroke-linejoin':'round','stroke-linecap':'round'};
  icon.append(svg('path',look));
  if(text)icon.append(svg('path',{...look,stroke:p.cursorColor,'stroke-width':2}));
  drawing.append(halo,icon);
  element.append(drawing);
  const ease=easings[p.easing]??easings.easeInOut;
  const linear={...p,easing:'linear'};
  return {element,render(ms){
    const local=progress(ms,linear,theme)*duration;
    const active=clicks.findLast(event=>event.timeMs<=local);
    const jump=clicks.find(event=>event.explicit&&local>=event.timeMs-120&&local<=event.timeMs+540);
    let current=resolvePath(points,local,p.cursorPath,ease);
    if(jump){
      const offset=local-jump.timeMs;
      const amount=offset<0?1-easings.easeInOut(clamp(-offset/120)):1-easings.easeInOut(clamp((offset-380)/160));
      current={...current,x:mix(current.x,jump.x,amount),y:mix(current.y,jump.y,amount)};
    }
    const x=current.x*width,y=current.y*height;
    const elapsed=active?local-active.timeMs:Infinity;
    const pulse=active?.action==='doubleClick'&&elapsed>=170?elapsed-170:elapsed;
    const drag=current.action==='drag'||(active?.action==='drag'&&elapsed<360);
    const scale=p.cursorSize/36*(drag||pulse<85?.87:1);
    icon.setAttribute('transform','translate('+x+' '+y+') scale('+scale+') translate('+(-hotspot[0])+' '+(-hotspot[1])+')');
    const show=p.clickEffect!=='none'&&pulse<300;
    halo.setAttribute('visibility',show?'visible':'hidden');
    if(show){
      const q=clamp(pulse/300);
      halo.setAttribute('cx',active.x*width);
      halo.setAttribute('cy',active.y*height);
      halo.setAttribute('r',p.cursorSize*(p.clickEffect==='ripple'?.22+q*.68:.43));
      halo.setAttribute('opacity',1-q);
      halo.setAttribute('fill',p.clickEffect==='highlight'?p.cursorColor:'none');
      halo.setAttribute('fill-opacity',.18);
    }
  }};
 }
};
