import {html} from '../core/dom.js';
import {choice,number,string,timing,arrayOf} from '../core/schema.js';
import {randomAt} from '../core/random.js';
import {easings} from '../animations/index.js';

const clamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,v));
const integer=(min,max)=>({...number(min,max),integer:true});
const phase=number(0,12000);
const vector={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
const masks=new Map();
const patterns=new WeakMap();

function brushColor(value,theme) {
  const token=/^var\(--vdk-([\w-]+)\)$/.exec(value)?.[1].replace(/-([a-z])/g,(_,c)=>c.toUpperCase());
  return theme[token]??value;
}

export function particleLength(p) {
  const travel=Number(p.particleLifetimeMs??780);
  const separate=Number(p.dissolveDurationMs??p.durationMs??1150)+travel;
  const join=Number(p.assembleDurationMs??1100)+travel;
  const motion=p.mode==='assemble'?join:Number(p.initialHoldMs??650)+separate+
    (p.mode==='dissolveAssemble'?Number(p.scatterHoldMs??220)+join:0);
  return Math.max(1,(Number(p.delayMs??0)+(motion+Number(p.holdDurationMs??500))*(Number(p.repeat??0)+1))/Number(p.speed??1));
}

async function sourceMask(p,theme,w,h) {
  const resolve=value=>brushColor(value,theme);
  const family=resolve(p.fontFamily);
  const ink=resolve(p.textColor);
  const key=JSON.stringify([p.sourceType,p.sourceType==='text'?[p.text,family,p.fontSize,p.fontWeight,p.letterSpacing,p.lineHeight,ink]:p.image,w,h,p.x,p.y,p.width,p.height]);
  if(masks.has(key))return masks.get(key);
  const job=(async()=>{
    const canvas=html('canvas');canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});
    const maxW=w*p.width,maxH=h*p.height,x=w*p.x,y=h*p.y;
    if(p.sourceType==='image'){
      if(!p.image)return {canvas,empty:true};
      const img=new Image();
      if(/^https?:/i.test(p.image)&&new URL(p.image).origin!==location.origin)img.crossOrigin='anonymous';
      img.src=p.image;await img.decode();
      const scale=Math.min(maxW/img.naturalWidth,maxH/img.naturalHeight);
      const dw=img.naturalWidth*scale,dh=img.naturalHeight*scale;
      ctx.drawImage(img,x-dw/2,y-dh/2,dw,dh);
    }else{
      const initial=p.fontWeight+' '+p.fontSize+'px '+family;
      await document.fonts.load(initial,p.text||'A');
      ctx.font=initial;
      ctx.letterSpacing=p.letterSpacing+'px';
      const lines=p.text.split(/\r?\n/);
      const size=p.fontSize*Math.min(1,maxW/Math.max(1,...lines.map(line=>ctx.measureText(line).width)),maxH/(Math.max(1,lines.length)*p.fontSize*p.lineHeight));
      ctx.font=p.fontWeight+' '+size+'px '+family;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=ink;
      lines.forEach((line,i)=>ctx.fillText(line,x,y+(i-(lines.length-1)/2)*size*p.lineHeight));
    }
    const pixels=ctx.getImageData(0,0,w,h).data;
    let left=w,right=0,top=h,bottom=0;
    for(let i=0;i<w*h;i++)if(pixels[i*4+3]>0){
      const x=i%w,y=Math.floor(i/w);left=Math.min(left,x);right=Math.max(right,x+1);top=Math.min(top,y);bottom=Math.max(bottom,y+1);
    }
    return {canvas,pixels,left,right,top,bottom,empty:right<=left||bottom<=top};
  })();
  masks.set(key,job);
  if(masks.size>8)masks.delete(masks.keys().next().value);
  job.catch(()=>{if(masks.get(key)===job)masks.delete(key);});
  return job;
}

function particlesFor(mask,w,p,theme) {
  if(mask.empty)return [];
  const {pixels,left,right,top,bottom}=mask;
  const width=right-left,height=bottom-top;
  const nx=Math.max(1,Math.ceil(Math.sqrt(p.particleCount*width/height)*1.45));
  const ny=Math.max(1,Math.ceil(p.particleCount*2.1/nx));
  const cells=[];
  const rankAt=(u,v,noise)=>{
    const radial=Math.min(1,Math.hypot(u-.5,v-.5)*Math.SQRT2);
    const rank=({right:u,left:1-u,down:v,up:1-v,outward:radial,inward:1-radial,random:noise,simultaneous:0})[p.dissolveDirection];
    return p.dissolveDirection==='simultaneous'||p.dissolveDirection==='random' ? rank : clamp(rank+(noise-.5)*.3);
  };
  for(let row=0;row<ny;row++)for(let col=0;col<nx;col++){
    const x0=left+Math.floor(col*width/nx),x1=left+Math.floor((col+1)*width/nx);
    const y0=top+Math.floor(row*height/ny),y1=top+Math.floor((row+1)*height/ny);
    const sample=[];
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
      const i=(y*w+x)*4;if(pixels[i+3]){sample.push([x,y,i]);}
    }
    if(sample.length)cells.push({sample,rect:[x0,y0,x1-x0,y1-y0],rank:rankAt((col+.5)/nx,(row+.5)/ny,randomAt(p.seed,row*nx+col))});
  }
  const count=Math.min(p.particleCount,cells.length);
  const out=[];
  for(let i=0;i<count;i++){
    const first=Math.floor(i*cells.length/count),last=Math.floor((i+1)*cells.length/count);
    const group=cells.slice(first,last);
    const rng=n=>randomAt(p.seed,i*17+n);
    const cell=group[Math.floor(rng(0)*group.length)];
    const [x,y,pixel]=cell.sample[Math.floor(rng(1)*cell.sample.length)];
    const u=(x-left)/width,v=(y-top)/height;
    const rank=cell.rank;
    const heading=({outward:Math.atan2(v-.5,u-.5),inward:Math.atan2(.5-v,.5-u),random:rng(3)*Math.PI*2,custom:p.movementAngle*Math.PI/180})[p.movementDirection];
    const [dx,dy]=vector[p.movementDirection]??[Math.cos(heading),Math.sin(heading)];
    const drift=p.spread*p.particleSpeed*(.35+.65*rng(4));
    const original='rgba('+pixels.slice(pixel,pixel+3).join(',')+','+pixels[pixel+3]/255+')';
    const palette=p.palette.length?p.palette:[p.color];
    const color=brushColor(p.colorMode==='original'?original:p.colorMode==='palette'?palette[Math.floor(rng(5)*palette.length)]:p.colorMode==='theme'?theme.accent:p.color,theme);
    out.push({x,y,rank,tiles:group.map(({rect,rank})=>({rect,rank})),color,
      dx:(dx+(rng(6)-.5)*p.scatter)*drift,dy:(dy+(rng(7)-.5)*p.scatter)*drift,
      size:p.minParticleSize+(p.maxParticleSize-p.minParticleSize)*rng(8),angle:rng(9)*Math.PI*2,seed:rng(10)});
  }
  return out;
}

function cachedParticles(mask,w,p,theme) {
  const settings=['particleCount','minParticleSize','maxParticleSize','seed','dissolveDirection','movementDirection',
    'movementAngle','spread','particleSpeed','scatter','colorMode','color','palette'];
  const key=JSON.stringify([settings.map(name=>p[name]),brushColor(p.color,theme),p.palette.map(value=>brushColor(value,theme)),theme.accent]);
  let stored=patterns.get(mask);
  if(!stored){stored=new Map();patterns.set(mask,stored);}
  if(!stored.has(key)){
    stored.set(key,particlesFor(mask,w,p,theme));
    if(stored.size>6)stored.delete(stored.keys().next().value);
  }
  return stored.get(key);
}

function shape(ctx,p,bit){
  const s=bit.size*(p.particleStyle==='dust'?.62:p.particleStyle==='ash'?.8:1);
  ctx.beginPath();
  if(p.particleStyle==='square'){ctx.rect(-s/2,-s/2,s,s);}
  else if(p.particleStyle==='sparkle'){
    for(let i=0;i<8;i++){const a=i*Math.PI/4,r=s*(i%2?.16:.76);ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);}
  }else if(p.particleStyle==='fragment'){
    ctx.moveTo(-s*.7,-s*.2);ctx.lineTo(s*.25,-s*.6);ctx.lineTo(s*.62,s*.15);ctx.lineTo(-s*.2,s*.55);
  }else ctx.ellipse(0,0,s/2,p.particleStyle==='ash'?s*.22:s/2,0,0,Math.PI*2);
  ctx.closePath();ctx.fill();
}

export const particleDissolution={
  transparentSurface:true,
  schema:{sourceType:choice('text','image'),text:string(),image:string(),fontFamily:string(),fontSize:number(10,180),fontWeight:integer(100,900),
    textColor:string(),letterSpacing:number(-6,24),lineHeight:number(.8,3),x:number(0,1),y:number(0,1),width:number(.1,1),height:number(.1,1),
    mode:choice('dissolve','assemble','dissolveAssemble'),particleStyle:choice('dust','circle','square','sparkle','fragment','ash'),
    particleCount:integer(4,1200),size:number(1,24),minParticleSize:number(.5,24),maxParticleSize:number(.5,36),
    spread:number(0,480),particleSpeed:number(.1,3),opacity:number(0,1),rotate:{type:'boolean'},rotationSpeed:number(-720,720),
    scatter:number(0,2),gravity:number(-300,300),wind:number(-300,300),seed:string(),
    dissolveDirection:choice('left','right','up','down','outward','inward','random','simultaneous'),
    movementDirection:choice('left','right','up','down','outward','inward','random','custom'),movementAngle:number(-180,180),
    colorMode:choice('original','single','palette','theme'),color:string(),palette:arrayOf(string(),{maxLength:12}),
    initialHoldMs:phase,dissolveDurationMs:phase,particleLifetimeMs:number(16,12000),scatterHoldMs:phase,assembleDurationMs:phase,...timing},
  defaults:{sourceType:'text',text:'DISSOLVE',image:'',fontFamily:'var(--vdk-font-family)',fontSize:112,fontWeight:800,textColor:'var(--vdk-text)',
    letterSpacing:1,lineHeight:1.2,x:.5,y:.5,width:.76,height:.56,mode:'dissolve',particleStyle:'dust',particleCount:640,
    minParticleSize:1,maxParticleSize:5,spread:108,particleSpeed:1,opacity:1,rotate:true,rotationSpeed:95,scatter:.5,gravity:28,wind:12,
    seed:'dissolve',dissolveDirection:'right',movementDirection:'custom',movementAngle:-30,colorMode:'original',color:'#F2D57C',
    palette:['#F2D57C','#F6A974','#F9F3DE'],initialHoldMs:650,particleLifetimeMs:780,scatterHoldMs:220,assembleDurationMs:1100,
    durationMs:1150,delayMs:0,holdDurationMs:500,repeat:0,easing:'easeOut'},
  build(p,theme,{viewport}){
    if(p.minParticleSize>p.maxParticleSize)throw Object.assign(new RangeError('Invalid particle size range'),{code:'INVALID_INPUT',propertyPath:'maxParticleSize',min:p.minParticleSize,max:36,actual:p.maxParticleSize});
    const preset=p.size===undefined?p:{...p,minParticleSize:p.size*.55,maxParticleSize:p.size*1.35};
    const w=Math.max(1,Math.round(viewport.width??960)),h=Math.max(1,Math.round(viewport.height??540));
    const margin=Math.ceil(p.spread*p.particleSpeed*(1+p.scatter/2)+Math.max(Math.abs(p.gravity),Math.abs(p.wind))+p.maxParticleSize*2)+2;
    const canvas=html('canvas','vdk-particle-canvas');
    canvas.width=w+margin*2;canvas.height=h+margin*2;
    Object.assign(canvas.style,{width:canvas.width/w*100+'%',height:canvas.height/h*100+'%',left:-margin/w*100+'%',top:-margin/h*100+'%'});
    const element=html('div','vdk-particle-surface');element.dataset.componentId='C023';element.append(canvas);
    const ctx=canvas.getContext('2d');
    const movement=p.particleLifetimeMs;
    const split=p.dissolveDurationMs??p.durationMs??1150;
    const join=p.assembleDurationMs;
    const motion=(p.mode==='assemble'?join+movement:p.initialHoldMs+split+movement+(p.mode==='dissolveAssemble'?p.scatterHoldMs+join+movement:0));
    const cycle=motion+(p.holdDurationMs??0);
    const ease=easings[p.easing]??easings.easeOut;
    let mask,bits=[],time=0,disposed=false;
    function render(ms){
      time=ms;if(disposed||!mask)return;
      const elapsed=ms*(p.speed??1)-(p.delayMs??0);
      const t=elapsed>=cycle*((p.repeat??0)+1)?cycle:Math.max(0,elapsed)%Math.max(1,cycle);
      let forward=true,cursor=t-p.initialHoldMs,window=split;
      if(p.mode==='assemble'){forward=false;cursor=join+movement-t;window=join;}
      else if(p.mode==='dissolveAssemble'&&cursor>=split+movement+p.scatterHoldMs){
        forward=false;window=join;cursor=join+movement-(cursor-split-movement-p.scatterHoldMs);
      }
      ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.setTransform(1,0,0,1,margin,margin);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
      if(elapsed<0 || mask.empty)return;
      const active=[];
      const eraseFade=Math.min(60,movement);
      const onsetWindow=Math.max(0,window-eraseFade);
      if(!forward || cursor<window+movement){
        ctx.drawImage(mask.canvas,0,0);
        if(cursor>0){
          ctx.globalCompositeOperation='destination-out';
          const direction=p.dissolveDirection;
          if(['right','left','down','up'].includes(direction)){
            const horizontal=direction==='left'||direction==='right';
            const reversed=direction==='left'||direction==='up';
            const low=horizontal?mask.left:mask.top,high=horizontal?mask.right:mask.bottom;
            const start=reversed?high:low,end=reversed?low:high;
            const progress=window>0?clamp(cursor/window):1;
            const edge=start+(end-start)*progress;
            // Clear the completed sweep independently of particle sampling.
            const cleared=reversed?Math.ceil(edge):Math.floor(edge);
            const from=reversed?cleared:low,to=reversed?high:cleared;
            if(horizontal)ctx.clearRect(from,mask.top,to-from,mask.bottom-mask.top);
            else ctx.clearRect(mask.left,from,mask.right-mask.left,to-from);
            const feather=edge+Math.sign(end-start)*Math.min(30,(high-low)*.12);
            if(edge!==feather){
              const gradient=horizontal?ctx.createLinearGradient(edge,0,feather,0):ctx.createLinearGradient(0,edge,0,feather);
              gradient.addColorStop(0,'rgba(0,0,0,'+clamp(cursor/70)+')');
              gradient.addColorStop(1,'rgba(0,0,0,0)');
              ctx.fillStyle=gradient;
              ctx.fillRect(mask.left,mask.top,mask.right-mask.left,mask.bottom-mask.top);
            }
          }
          ctx.fillStyle='#000';
          for(const bit of bits){
            for(const {rect,rank} of bit.tiles){
              const age=cursor-rank*onsetWindow;
              if(age<=0)continue;
              ctx.globalAlpha=clamp(age/eraseFade);
              ctx.fillRect(...rect);
            }
            const age=cursor-bit.rank*onsetWindow;
            if(age>0&&(!forward||age<movement))active.push([bit,clamp(age/movement)]);
          }
          ctx.globalAlpha=1;
        }
      }
      ctx.globalCompositeOperation='source-over';
      for(const [bit,q] of active){
        const k=ease(q);
        ctx.save();
        ctx.translate(bit.x+bit.dx*k+p.wind*q*q,bit.y+bit.dy*k+p.gravity*q*q+(p.particleStyle==='ash'?Math.sin(q*4+bit.angle)*9*q:0));
        if(p.rotate)ctx.rotate(bit.angle+p.rotationSpeed*Math.PI/180*q);
        const scattered = forward ? (1-q)**.8 : .32+.68*(1-q)**.65;
        const recovery = !forward&&p.mode==='dissolveAssemble' ? clamp((window+movement-cursor)/120) : 1;
        ctx.globalAlpha=p.opacity*scattered*recovery*(p.particleStyle==='sparkle'?.7+.3*Math.sin(q*7+bit.angle)**2:1);
        ctx.fillStyle=bit.color;shape(ctx,p,bit);ctx.restore();
      }
    }
    element.ready=sourceMask(p,theme,w,h).then(result=>{if(!disposed){mask=result;bits=cachedParticles(mask,w,preset,theme);element.dataset.particleCount=String(bits.length);render(time);}}).catch(()=>{if(!disposed)element.dataset.assetState='error';});
    return {element,render,destroy(){disposed=true;bits=[];mask=undefined;canvas.width=0;canvas.height=0;}};
  }
};
