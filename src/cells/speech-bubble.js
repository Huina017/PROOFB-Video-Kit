import {html,svg,place} from '../core/dom.js';
import {choice,number,string,timing} from '../core/schema.js';
import {easings,progress,segmentText} from '../animations/index.js';

const bool={type:'boolean'};
const int=(min,max)=>({...number(min,max),integer:true});
const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));
const sides=[
  ['top',(u,v)=>[u,-v]],
  ['right',(u,v)=>[100+v,u]],
  ['bottom',(u,v)=>[100-u,100+v]],
  ['left',(u,v)=>[-v,100-u]]
];
const pair=point=>point.join(' ');

function outline(p) {
  const rounded=p.variant==='rounded', messenger=p.variant==='messenger';
  const radius=p.variant==='basic'?0:rounded?p.borderRadius:messenger?16:p.variant==='thought'?20:10;
  let d='M'+radius+' 0';
  let tip=null;
  const dots=[];
  for(const [side,xy] of sides) {
    const reverse=side==='bottom'||side==='left';
    const width=Math.min(p.tailWidth,100-2*radius);
    const position=reverse?1-p.tailPosition:p.tailPosition;
    const start=radius+(100-2*radius-width)*position;
    const end=start+width;
    const center=(start+end)/2;
    const skew=(reverse?-1:1)*(p.tailSkew*p.tailLength+Math.tan(p.tailAngle*Math.PI/180)*p.tailLength);
    const tail=p.tailDirection===side;
    const startPt=xy(start,0),endPt=xy(end,0);
    const finish=xy(100-radius,0);
    function edge(a,b){
      if(b<=a)return;
      const extent=b-a;
      if(p.variant==='thought'){
        const count=Math.max(1,Math.round(extent/23));
        for(let i=0;i<count;i++){
          const u=a+extent*i/count,v=a+extent*(i+1)/count;
          d+=' Q'+pair(xy((u+v)/2, p.cloudBulge*1.5))+' '+pair(xy(v,0));
        }
      } else if(p.variant==='shout'||p.variant==='handDrawn'){
        const shout=p.variant==='shout';
        const count=Math.max(1,Math.round((shout?p.spikeCount:18)*extent/400));
        for(let i=0;i<count;i++){
          const u=a+extent*i/count,v=a+extent*(i+1)/count;
          const mid=u+(v-u)*(.43+(i%3)*.06);
          d+=(shout?' L':' Q')+pair(xy(mid,(shout?p.spikeStrength:p.roughness*3)*(i%2?.8:1)))+' '+(shout?'L':'')+pair(xy(v,0));
        }
      }else d+=' L'+pair(xy(b,0));
    }
    if(tail&&p.variant==='thought'){
      edge(radius,100-radius);
      for(let i=0;i<p.thoughtDots;i++){
        const f=(i+1)/p.thoughtDots;
        dots.push({point:xy(center+skew*f,p.tailLength*f+4),radius:Math.max(1.5,width*.24*(1-.68*f))});
      }
      tip=dots.at(-1).point;
    }else if(tail){
      edge(radius,start);
      const length=messenger?p.tailLength*.78:p.tailLength;
      tip=xy(center+skew,length);
      if(messenger||rounded||p.variant==='handDrawn'){
        const bend=messenger?p.tailCurvature:rounded?.44:.28+p.roughness*.2;
        d+=' Q'+pair(xy(start+width*.28,length*bend))+' '+pair(tip);
        d+=' Q'+pair(xy(end-width*.15,length*bend*.5))+' '+pair(endPt);
      }else{
        d+=' L'+pair(startPt)+' L'+pair(tip)+' L'+pair(endPt);
      }
      edge(end,100-radius);
    }else edge(radius,100-radius);
    const corner=xy(100,0);
    const next=xy(100,-radius);
    if(radius)d+=' Q'+pair(corner)+' '+pair(next);
    else d+=' L'+pair(finish);
  }
  return {d:d+'Z',tip,dots};
}

function entranceLength(p, text) {
  const duration=p.durationMs??600;
  return p.animation==='typing'&&text
    ? Math.max(duration,duration*.25+segmentText(text,'grapheme').length*1000/(p.typingSpeed??24))
    : duration;
}

export function speechBubbleLength(p) {
  const cycle=entranceLength(p,p.text?.trim()??'')+Number(p.holdDurationMs??0)+(p.exit?Number(p.exitDurationMs??240):0);
  return Math.max(1,(Number(p.delayMs??0)+cycle*(Number(p.repeat??0)+1))/Number(p.speed??1));
}

export const speechBubble={
  transparentSurface:true,
  schema:{
    variant:choice('basic','rounded','messenger','thought','shout','handDrawn'),text:string(),
    fillColor:string(),fillOpacity:number(0,1),showBorder:bool,borderColor:string(),borderWidth:number(0,16),borderOpacity:number(0,1),
    borderRadius:number(0,32),showShadow:bool,shadowColor:string(),shadowStrength:number(0,1),
    width:number(.05,1),height:number(.03,1),x:number(0,1),y:number(0,1),rotation:number(-180,180),
    anchor:choice('center','left','right','top','bottom'),paddingX:number(0,100),paddingY:number(0,100),autoSize:bool,minWidth:number(.05,1),maxWidth:number(.05,1),
    tailDirection:choice('top','bottom','left','right','none'),tailPosition:number(0,1),tailWidth:number(2,48),
    tailLength:number(1,50),tailSkew:number(-1,1),tailAngle:number(-65,65),tailCurvature:number(0,1),
    cloudBulge:number(2,20),thoughtDots:int(1,5),spikeCount:int(8,40),spikeStrength:number(3,24),roughness:number(0,1),lineTexture:number(0,1),
    fontFamily:string(),fontSize:number(8,160),fontWeight:int(100,900),textColor:string(),textOpacity:number(0,1),
    letterSpacing:number(-8,20),lineHeight:number(.8,3),textAlign:choice('left','center','right'),
    verticalAlign:choice('top','center','bottom'),wrap:bool,
    animation:choice('pop','fade','typing','bounce','tailExpand','none'),typingSpeed:number(1,120),
    exit:bool,exitDurationMs:number(0,10000),...timing
  },
  defaults:{
    variant:'rounded',text:'',fillColor:'var(--vdk-primary)',fillOpacity:1,showBorder:true,borderColor:'var(--vdk-text)',
    borderWidth:2,borderOpacity:1,borderRadius:14,showShadow:false,shadowColor:'#000000',shadowStrength:.28,
    width:.48,height:.27,x:.5,y:.5,rotation:0,anchor:'center',paddingX:20,paddingY:14,autoSize:false,minWidth:.25,maxWidth:.78,
    tailDirection:'bottom',tailPosition:.25,tailWidth:18,tailLength:22,tailSkew:-.25,tailAngle:0,tailCurvature:.78,
    cloudBulge:10,thoughtDots:3,spikeCount:24,spikeStrength:12,roughness:.65,lineTexture:.25,
    fontFamily:'var(--vdk-font-family)',fontSize:32,fontWeight:600,textColor:'var(--vdk-background)',textOpacity:1,
    letterSpacing:0,lineHeight:1.3,textAlign:'center',verticalAlign:'center',wrap:true,
    animation:'pop',typingSpeed:24,exit:false,exitDurationMs:240,durationMs:600,delayMs:0,holdDurationMs:0,repeat:0,easing:'easeOut'
  },
  build(p,theme){
    if(p.minWidth>p.maxWidth)throw new RangeError('minWidth must be less than or equal to maxWidth');
    const element=html('div','vdk-speech-bubble');
    element.dataset.componentId='C021';
    const box=place(html('div','vdk-speech-box'),[p.x,p.y]);
    const anchor={center:[50,50],left:[0,50],right:[100,50],top:[50,0],bottom:[50,100]}[p.anchor];
    Object.assign(box.style,{translate:-anchor[0]+'% '+-anchor[1]+'%',rotate:p.rotation+'deg',
      transformOrigin:anchor.join('% ')+'%',width:p.width*100+'%',height:p.height*100+'%'});
    const content=html('div','vdk-speech-content');
    const text=p.text.trim()?p.text:'';
    if(text&&p.autoSize)Object.assign(box.style,{width:'fit-content',height:'auto',minWidth:p.minWidth*100+'%',maxWidth:p.maxWidth*100+'%'});
    const {d,tip,dots}=outline(p);
    const drawing=svg('svg',{viewBox:'0 0 100 100',preserveAspectRatio:'none','aria-hidden':'true'});
    drawing.classList.add('vdk-speech-shape');
    const ink={fill:p.fillColor,'fill-opacity':p.fillOpacity,stroke:p.showBorder?p.borderColor:'none',
      'stroke-width':p.borderWidth,'stroke-opacity':p.borderOpacity,'vector-effect':'non-scaling-stroke','stroke-linejoin':'round'};
    drawing.append(svg('path',{d,...ink}));
    if(p.variant==='handDrawn'&&p.showBorder&&p.lineTexture>0){
      drawing.append(svg('path',{d,fill:'none',stroke:p.borderColor,'stroke-width':p.borderWidth*.6,
        'stroke-opacity':p.lineTexture*p.borderOpacity*.4,'stroke-dasharray':'5 14','vector-effect':'non-scaling-stroke',transform:'translate(.4 -.4)'}));
    }
    const beads=dots.map(({point:[cx,cy],radius})=>{
      const bead=svg('ellipse',{cx,cy,rx:radius,ry:radius,...ink});
      drawing.append(bead);
      return {bead,radius};
    });
    if(p.showShadow)drawing.style.filter='drop-shadow(0 3px '+(4+p.shadowStrength*8)+'px color-mix(in srgb, '+p.shadowColor+' '+p.shadowStrength*100+'%, transparent))';
    content.append(drawing);
    const copy=text?html('div','vdk-speech-copy'):null;
    const visible=text?html('span','vdk-speech-visible',text):null;
    const measure=text?html('span','vdk-speech-measure',text):null;
    if(copy){
      const inset=['shout','thought'].includes(p.variant)?8:0;
      Object.assign(copy.style,{padding:(p.paddingY+inset)+'px '+(p.paddingX+inset)+'px',
        fontFamily:p.fontFamily,fontSize:p.fontSize+'px',fontWeight:p.fontWeight,color:p.textColor,opacity:p.textOpacity,
        letterSpacing:p.letterSpacing+'px',lineHeight:p.lineHeight,textAlign:p.textAlign,
        alignContent:{top:'start',center:'center',bottom:'end'}[p.verticalAlign],whiteSpace:p.wrap?'pre-wrap':'pre'});
      measure.setAttribute('aria-hidden','true');copy.append(measure,visible);content.append(copy);
    }
    content.style.transformOrigin=p.animation==='tailExpand'&&tip?tip.join('% ')+'%':'50% 50%';
    box.append(content);element.append(box);
    const graphemes=segmentText(text,'grapheme');
    const entrance=p.durationMs??600;
    const enterMs=entranceLength(p,text);
    const hold=p.holdDurationMs??0,leave=p.exit?p.exitDurationMs:0;
    const cycle=enterMs+hold+leave;
    const ease=easings[p.easing??theme.animationEasing]??easings.easeOut;
    const observer=(copy||beads.length)&&typeof ResizeObserver!=='undefined'?new ResizeObserver(()=>{
      if(copy) content.dataset.overflow=String(copy.scrollHeight>copy.clientHeight+1||copy.scrollWidth>copy.clientWidth+1);
      const ratio=box.clientWidth ? box.clientHeight/box.clientWidth : 1;
      beads.forEach(({bead,radius})=>bead.setAttribute('rx',radius*ratio));
    }):null;
    observer?.observe(box);
    if(copy){observer?.observe(copy);observer?.observe(measure);}
    return {element,destroy(){observer?.disconnect();},render(ms){
      const t=progress(ms,{...p,durationMs:cycle,holdDurationMs:0,easing:'linear'},theme)*cycle;
      const waiting=ms*(p.speed??1)<(p.delayMs??0);
      const q=enterMs?clamp(t/enterMs):1;
      const k=ease(q);
      const out=leave?1-ease(clamp((t-enterMs-hold)/leave)):1;
      let scale=1;
      let opacity=1;
      switch(p.animation){
        case 'pop':scale=.76+.24*k+Math.sin(Math.PI*q)*.08;opacity=clamp(q*5);break;
        case 'fade':opacity=k;break;
        case 'typing':opacity=clamp(t/Math.max(1,entrance*.25));break;
        case 'bounce':scale=.82+.18*k+Math.sin(q*2*Math.PI)*.08*(1-q);opacity=clamp(q*5);break;
        case 'tailExpand':scale=.05+.95*k;opacity=clamp(q*5);break;
      }
      content.style.scale=scale;
      content.style.opacity=waiting?0:opacity*out;
      if(visible&&p.animation==='typing'){
        const count=clamp(Math.floor((t-entrance*.25)*p.typingSpeed/1000),0,graphemes.length);
        visible.textContent=graphemes.slice(0,q>=1?graphemes.length:count).join('');
      }
    }};
  }
};
