import {isSvgIcon,svgIconSource,svgIconTint} from '../core/svg-icon.js';
import {createIdScope} from '../core/identity.js';
import {highlighter} from './highlighter.js';
import {html,svg,picture} from '../core/dom.js';
import {effects,segmentText} from '../animations/index.js';
import {string,number,choice,anchor,direction,timing,color,accent} from '../core/schema.js';
import {subtitle} from './subtitle.js';

const iconPaths={star:'M12 2l3 6 7 1-5 5 1 8-6-4-6 4 1-8-5-5 7-1z',lightning:'M13 1L4 14h7l-1 9 10-14h-7z',alert:'M12 3v12m0 4v2',cross:'M5 5l14 14M19 5L5 19',sleep:'M3 5h12L3 19h12m3-7h4l-4 5h4',wave:'M2 12q5-8 10 0t10 0',circle:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',diamond:'M12 2l10 10-10 10L2 12z',triangle:'M12 3l10 18H2z',square:'M4 4h16v16H4z',check:'M4 12l5 5L20 6',arrow:'M3 12h17m-6-6 6 6-6 6'};
export function iconShape(name,color='currentColor') {
  const key=({'★':'star','✦':'star','⚡':'lightning','!':'alert','×':'cross','•':'circle','□':'square','◐':'circle','≈':'wave','●':'circle','◆':'diamond','▲':'triangle','■':'square','✓':'check','➤':'arrow'})[name]??name;
  const shape=svg('svg',{viewBox:'0 0 24 24',width:'1em',height:'1em','aria-hidden':'true'});
  shape.classList.add('vdk-icon');
  if(isSvgIcon(name)){
    const image=svg('image',{href:svgIconSource(name),x:0,y:0,width:24,height:24,preserveAspectRatio:'xMidYMid meet'});
    const tint=svgIconTint(name);
    if(tint){
      const scope=createIdScope('vdk-icon');
      const filter=svg('filter',{id:scope.idFor('tint'),'color-interpolation-filters':'sRGB'});
      filter.append(svg('feFlood',{'flood-color':tint,result:'tint'}),svg('feComposite',{in:'tint',in2:'SourceGraphic',operator:'in'}));
      const defs=svg('defs');
      defs.append(filter);
      shape.append(defs);
      image.setAttribute('filter',scope.urlFor('tint'));
    }
    shape.append(image);
    return shape;
  }
  shape.style.color=color;
  const outline=['check','arrow','alert','cross','wave','sleep'].includes(key);
  shape.append(svg('path',{d:iconPaths[key]??iconPaths.diamond,fill:outline?'none':'currentColor',stroke:outline?'currentColor':'none','stroke-width':2,'stroke-linecap':'round','stroke-linejoin':'round'}));
  return shape;
}
function textView(p,tag='span',className='') {
  const element=html(tag,className,p.text);
  element.style.color=p.color ?? '';
  return {element};
}

export const cells = {
  highlighter,
  subtitle,
  text:{schema:{text:string(true),color:string()},defaults:{},build:p=>textView(p)},
  image:{schema:{src:string(true),alt:string(),fit:choice('contain','cover','fill')},defaults:{alt:'',fit:'cover'},
    build:p=>({element:picture(p.src,p.alt,p.fit)})},
  icon:{schema:{text:string(true),color:string()},defaults:{color},build:p=>({element:iconShape(p.text,p.color)})},
  shape:{schema:{shape:choice('circle','square'),color:string()},defaults:{shape:'circle',color},build(p) {
    const element=html('span','vdk-shape');
    element.style.background=p.color;
    element.style.borderRadius=p.shape==='circle'?'50%':'var(--vdk-border-radius)';
    return {element};
  }},
  line:{schema:{from:anchor,to:anchor,color:string(),weight:number(0),route:choice('straight','curve','elbow')},
    defaults:{from:[.15,.75],to:[.85,.25],color,weight:4,route:'straight'},build:p=>connection(p)},
  arrow:{schema:{from:anchor,to:anchor,waypoints:{type:'array',items:anchor},orientation:choice('horizontal','vertical'),color:string(),weight:number(0),route:choice('straight','curve','elbow'),
      heads:choice('both','end','none'),drawMode:choice('center','forward','reverse'),...timing},
    defaults:{waypoints:[],orientation:'horizontal',color,weight:4,route:'straight',heads:'end',drawMode:'forward'},build:p=>{
      const vertical=p.orientation==='vertical';
      return connection({...p,from:p.from??(vertical?[.5,.15]:[.15,.5]),to:p.to??(vertical?[.5,.85]:[.85,.5])},true);
    }},
  marker:{schema:{color:string()},defaults:{color},build(p) {return cells.shape.build({...p,shape:'circle'});}},
  underline:{schema:{text:string(true),color:string(),direction:choice('left','right'),...timing},defaults:{color:accent,direction:'right'},build(p) {
    const element=html('span','vdk-underlined',p.text);
    const mark=svg('svg',{viewBox:'0 0 200 16',preserveAspectRatio:'none','aria-hidden':'true'});
    mark.append(svg('rect',{x:0,y:6,width:200,height:4,fill:p.color}));
    element.append(mark);
    return {element,render:(_,t)=>effects.maskReveal(mark,t,p)};
  }},
  highlight:{schema:{text:string(true),color:string(),direction,...timing},defaults:{color:accent,direction:'right'},build(p) {
    const element=html('span','vdk-highlight',p.text);
    const ink='color-mix(in srgb, '+p.color+' 28%, transparent)';
    element.style.backgroundImage='linear-gradient('+ink+', '+ink+')';
    element.style.backgroundPosition=({left:'right',right:'left',up:'bottom',down:'top'})[p.direction];
    return {element,render:(_,t)=>{
      const size=t*100+'%';
      element.style.backgroundSize=['up','down'].includes(p.direction)?'100% '+size:size+' 100%';
    }};
  }},
  number:{schema:{from:number(),to:{...number(),required:true},precision:{...number(0,10),integer:true},
      prefix:string(),suffix:string(),...timing},defaults:{from:0,precision:0,prefix:'',suffix:''},build(p) {
    const element=html('span','vdk-number');
    return {element,render:(_,t)=>effects.numberCounter(element,t,p)};
  }},
  label:{schema:{text:string(true),color:string()},defaults:{},build:p=>textView(p,'span','vdk-label')}
};

export function revealText(p) {
  const element = html('span','vdk-reveal');
  element.setAttribute('aria-label',p.text);
  for (const [index,part] of segmentText(p.text,p.granularity).entries()) {
    const span=html('span','',p.granularity==='line'&&index?'\n'+part:part);
    span.setAttribute('aria-hidden','true');
    element.append(span);
  }
  return {element,render:(_,t)=>effects.textReveal(element,t,p)};
}

export function connection(p,animated=false) {
  const element=svg('svg',{viewBox:'0 0 100 100',preserveAspectRatio:'none','aria-hidden':'true'});
  element.classList.add('vdk-connection');
  const [x,y]=p.from.map(n=>n*100);
  const [a,b]=p.to.map(n=>n*100);
  const stops=[[x,y],...(p.waypoints??[]).map(point=>point.map(n=>n*100)),[a,b]];
  let d='M'+x+' '+y;
  const boundaries=[0];
  for(let i=1;i<stops.length;i++) {
    const [px,py]=stops[i-1],[nx,ny]=stops[i],vertical=p.orientation==='vertical';
    const mx=(px+nx)/2,my=(py+ny)/2;
    const segment=p.route==='curve'?(vertical?' C'+px+' '+my+' '+nx+' '+my+' '+nx+' '+ny:' C'+mx+' '+py+' '+mx+' '+ny+' '+nx+' '+ny)
      :p.route==='elbow'?(vertical?' V'+my+' H'+nx+' V'+ny:' H'+mx+' V'+ny+' H'+nx):' L'+nx+' '+ny;
    const measure=svg('path',{d:'M'+px+' '+py+segment});
    boundaries.push(boundaries.at(-1)+measure.getTotalLength());
    d+=segment;
  }
  const path=svg('path',{d,fill:'none',stroke:p.color,'stroke-width':p.weight,'vector-effect':'non-scaling-stroke'});
  const geometry=svg('path',{d});
  element.append(path);
  const tips=[];
  const ends=p.heads==='both'?[0,1]:p.heads==='end'?[1]:[];
  for(const side of ends) {
    const head=svg('path',{d:'M-4 -3 L0 0 L-4 3',fill:'none',stroke:p.color, 'stroke-width':p.weight,'vector-effect':'non-scaling-stroke'});
    element.append(head);
    tips.push([head,side]);
  }
  return {element,render:(_,t)=>{
    const length=geometry.getTotalLength();
    const mode=p.drawMode??'forward';
    const start=mode==='center'?(1-t)/2:mode==='reverse'?1-t:0;
    const end=mode==='center'?(1+t)/2:mode==='reverse'?1:t;
    if(animated) {
      // Trim geometry instead of normalized dashes: non-scaling strokes otherwise
      // produce broken lines in Chromium at landscape/portrait aspect ratios.
      const low=length*start,high=length*end;
      const offsets=[...Array.from({length:65},(_,i)=>low+(high-low)*i/64),...boundaries.filter(n=>n>low&&n<high)].sort((a,b)=>a-b);
      const points=offsets.map(offset=>geometry.getPointAtLength(offset));
      path.setAttribute('d',start===0&&end===1?d:points.map((point,i)=>(i?'L':'M')+point.x+' '+point.y).join(' '));
      path.style.visibility=t>0?'visible':'hidden';
    }
    for(const [head,side] of tips) {
      const offset=length*(side?end:start);
      const at=geometry.getPointAtLength(offset);
      const back=geometry.getPointAtLength(side?Math.max(0,offset-.2):Math.min(length,offset+.2));
      const angle=Math.atan2(at.y-back.y,at.x-back.x)*180/Math.PI;
      head.setAttribute('transform','translate('+at.x+' '+at.y+') rotate('+angle+')');
      head.style.opacity=t>0?1:0;
    }
  }};
}
