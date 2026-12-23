import {html} from '../core/dom.js';
import {string,timing,number,choice,object,arrayOf} from '../core/schema.js';

const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};

const safeMarkupTags=new Set('a article aside b blockquote br button circle code defs div em ellipse figcaption figure g h1 h2 h3 hr i image img li lineargradient line ol p path polygon polyline rect section small span stop strong svg text tspan ul'.split(' '));
const safeMarkupAttrs=new Set('alt aria-label class cx cy d fill height href points preserveAspectRatio r rx ry role stroke stroke-linecap stroke-linejoin stroke-width text-anchor title transform viewBox width x x1 x2 y y1 y2'.split(' '));
function appendSafeMarkup(parent,source){
  const parsed=new DOMParser().parseFromString(source,'text/html');
  function copy(node,target){
    if(node.nodeType===Node.TEXT_NODE){target.append(document.createTextNode(node.textContent??''));return;}
    if(node.nodeType!==Node.ELEMENT_NODE)return;
    const tag=node.localName.toLowerCase();
    if(!safeMarkupTags.has(tag)){for(const child of node.childNodes)copy(child,target);return;}
    const svg=tag==='svg'||target.namespaceURI==='http://www.w3.org/2000/svg';
    const made=svg?document.createElementNS('http://www.w3.org/2000/svg',tag):document.createElement(tag);
    for(const attr of node.attributes){
      if(!safeMarkupAttrs.has(attr.name)||attr.name.startsWith('on'))continue;
      if(['href','src'].includes(attr.name)&&!(/^(data:image\/(?:png|jpeg|gif|webp|svg\+xml);|\/assets\/|\/design-kit\/)/i.test(attr.value)))continue;
      made.setAttribute(attr.name,attr.value);
    }
    target.append(made);
    for(const child of node.childNodes)copy(child,made);
  }
  for(const child of parsed.body.childNodes)copy(child,parent);
}

const C064={
  schema:{
    leftPage:string(),leftPhoto:string(),rightPage:string(),rightPhoto:string(),
    nextLeftPage:string(),nextLeftPhoto:string(),nextRightPage:string(),nextRightPhoto:string(),frontHtml:{...string(),maxLength:12000},backHtml:{...string(),maxLength:12000},
    width:number(80,1920),height:number(80,1920),appearance:choice('book','plain'),radius:number(0,240),backgroundColor:string(),backgroundOpacity:number(0,1),
    borderColor:string(),borderWidth:number(0,32),shadow:number(0,80),turnDirection:choice('left','right'),turnOrigin:choice('left','right'),progress:number(0,1),
    children:arrayOf(object({id:string(true),props:{type:'object'},theme:{type:'object'},face:choice('front','back','under'),
      x:{...number(0,1),required:true},y:{...number(0,1),required:true},width:{...number(.01,1),required:true},height:{...number(.01,1),required:true},startMs:number(0),endMs:number(0)}),{maxLength:32}),...timing
  },
  defaults:{
    leftPage:'처음',leftPhoto:'',rightPage:'다음',rightPhoto:'',
    nextLeftPage:'',nextLeftPhoto:'',nextRightPage:'',nextRightPhoto:'',frontHtml:'',backHtml:'',
    width:1920,height:1080,appearance:'book',radius:14,backgroundColor:'#f4f0e8',backgroundOpacity:1,
    borderColor:'#252525',borderWidth:1,shadow:22,turnDirection:'right',turnOrigin:'left',children:[]
  },
  build(p,_theme,{spawnChild}){
    const element=html('section','vdk-page-turn');
    Object.assign(element.style,{width:p.width+'px',height:p.height+'px',borderRadius:p.radius+'px',
      background:`color-mix(in srgb, ${p.backgroundColor} ${p.backgroundOpacity*100}%, transparent)`,
      border:`${p.borderWidth}px solid ${p.borderColor}`,boxShadow:p.shadow?`0 ${p.shadow/3}px ${p.shadow}px #0005`:''});
    element.style.setProperty('--vdk-turn-radius',p.radius+'px');
    const leftBefore=html('div','vdk-page-turn-left vdk-page-turn-face');
    const leftAfter=html('div','vdk-page-turn-left vdk-page-turn-face');
    const underneath=html('div','vdk-page-turn-under');
    const moving=html('div','vdk-page-turn-moving');
    const front=html('div','vdk-page-turn-face vdk-page-turn-front');
    const back=html('div','vdk-page-turn-face vdk-page-turn-back');
    element.classList.toggle('vdk-page-turn-book',p.appearance==='book');
    element.append(leftBefore,leftAfter,underneath,moving);moving.append(front,back);
    const setFace=(node,label,photo)=>{
      if(photo){const image=html('img','');image.src=photo;image.alt=label;image.draggable=false;node.append(image);}
      else node.textContent=label;
    };
    setFace(underneath,p.nextRightPage||p.rightPage,p.nextRightPhoto||p.rightPhoto);
    if(p.frontHtml)appendSafeMarkup(front,p.frontHtml);else setFace(front,p.rightPage,p.rightPhoto);
    if(p.backHtml)appendSafeMarkup(back,p.backHtml);else setFace(back,p.nextLeftPage||p.leftPage,p.nextLeftPhoto||p.leftPhoto);
    setFace(leftBefore,p.leftPage,p.leftPhoto);setFace(leftAfter,p.nextLeftPage||p.leftPage,p.nextLeftPhoto||p.leftPhoto);
    const childViews=[];
    for(const [index,child] of p.children.entries()){
      const view=spawnChild(child,{width:p.width*child.width,height:p.height*child.height},index);
      const slot=html('div','vdk-page-turn-child');
      Object.assign(slot.style,{left:child.x*100+'%',top:child.y*100+'%',width:child.width*100+'%',height:child.height*100+'%'});
      slot.append(view.element);
      const face=child.face??'front';
      (face==='back'?back:face==='under'?underneath:front).append(slot);
      childViews.push({view,child});
    }
    const dir=p.turnDirection==='right'?1:-1;
    return {element,render:(time,t)=>{
      const value=p.progress===undefined?t:p.progress;
      leftBefore.style.visibility=p.appearance==='book'&&value<1?'visible':'hidden';
      leftAfter.style.visibility=p.appearance==='book'&&value>=1?'visible':'hidden';
      const angle=180*ease(value)*dir;
      moving.style.transformOrigin=(p.turnOrigin==='left'?'left':'right')+' center';
      moving.style.transform=`perspective(${Math.max(p.width,p.height)*2}px) rotateY(${angle}deg) rotateZ(${Math.sin(value*Math.PI)*dir*1.5}deg)`;
      moving.style.filter=`brightness(${1-.16*Math.sin(value*Math.PI)})`;
      front.style.visibility=Math.abs(angle)<90?'visible':'hidden';back.style.visibility=Math.abs(angle)>=90?'visible':'hidden';
      for(const {view,child} of childViews){
        const start=child.startMs??0,active=time>=start&&time<=(child.endMs??Number.MAX_SAFE_INTEGER);
        view.element.style.visibility=active?'visible':'hidden';if(active)view.renderAt(Math.max(0,time-start));
      }
    },destroy(){for(const {view} of childViews)view.destroy();}};
  }
};
export const expansionThree={C064};
