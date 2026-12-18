import {html,svg,place} from '../core/dom.js';
import {choice,direction,number,string,timing} from '../core/schema.js';

const brushEdge='M0 39L16 22 3 16 54 13 22 8 110 7 132 11 213 5 346 7 429 4 562 8 688 4 840 7 935 5 911 12 996 17 973 24 1000 35 976 42 992 53 975 61 1000 72 959 78 987 84 927 91 941 96 807 92 684 97 530 93 398 99 264 95 135 99 47 94 67 88 8 85 29 76 0 68 17 61 3 54Z';
const streaks=['M25 18Q240 8 465 13T971 19','M10 34Q174 23 405 29T982 35','M42 58Q190 51 310 56T978 59','M23 77Q269 69 435 76T967 79','M54 90Q260 86 550 88T939 89'];

export const highlighter={
  transparentSurface:true,
  schema:{
    variant:choice('basic','slanted','handDrawn','rounded','brush'),color:string(),
    opacity:number(0,1),width:number(.01,1),height:number(.005,1),x:number(0,1),y:number(0,1),
    rotation:number(-180,180),anchor:choice('center','left','right','top','bottom'),
    textureIntensity:number(0,1),roundness:number(0,1),slant:number(-1,1),irregularity:number(0,1),
    direction,...timing
  },
  defaults:{variant:'basic',color:'var(--vdk-accent)',opacity:.65,width:.62,height:.09,x:.5,y:.5,
    rotation:0,anchor:'center',textureIntensity:.35,roundness:1,slant:.6,irregularity:.65,
    direction:'right',durationMs:800,delayMs:0,holdDurationMs:0,repeat:0,easing:'easeOut'},
  build(p,theme,{scope,viewport}) {
    const element=html('div','vdk-highlighter');
    const anchor={center:[50,50],left:[0,50],right:[100,50],top:[50,0],bottom:[50,100]}[p.anchor];
    const mark=place(html('div','vdk-highlighter-mark'),[p.x,p.y]);
    Object.assign(mark.style,{width:p.width*100+'%',height:p.height*100+'%',
      translate:-anchor[0]+'% '+-anchor[1]+'%',rotate:p.rotation+'deg',transformOrigin:anchor.join('% ')+'%'});
    const canvas=svg('svg',{viewBox:'0 0 1000 100',preserveAspectRatio:'none','aria-hidden':'true'});
    const ink=svg('g',{opacity:p.opacity});
    const radius=Math.min(500,p.roundness*500*p.height/p.width*(viewport?.height??540)/(viewport?.width??960));
    if(p.variant==='basic'||p.variant==='rounded') {
      ink.append(svg('rect',{width:1000,height:100,rx:p.variant==='rounded'?radius:0,ry:p.variant==='rounded'?p.roundness*50:0,fill:p.color}));
    } else if(p.variant==='slanted') {
      const cut=Math.abs(p.slant)*55;
      const points=p.slant>=0?[[cut,0],[1000,0],[1000-cut,100],[0,100]]:[[0,0],[1000-cut,0],[1000,100],[cut,100]];
      ink.append(svg('polygon',{points:points.map(point=>point.join(',')).join(' '),fill:p.color}));
    } else {
      const jitter=8*p.irregularity;
      const handEdge='M0 '+jitter+' Q70 0 145 '+jitter+' T290 '+jitter+' T500 '+jitter/2+' T720 '+jitter+' T1000 0 L1000 '+(100-jitter)+' Q890 100 780 '+(100-jitter)+' T570 '+(100-jitter/2)+' T350 '+(100-jitter)+' T140 '+(100-jitter/2)+' L0 100Z';
      const path=svg('path',{d:p.variant==='brush'?brushEdge:handEdge,fill:p.color});
      if(p.variant==='brush'&&p.textureIntensity>0) {
        const id=scope.idFor('grain');
        const mask=svg('mask',{id,maskUnits:'userSpaceOnUse',x:0,y:0,width:1000,height:100,'mask-type':'luminance'});
        mask.append(svg('rect',{width:1000,height:100,fill:'white'}));
        streaks.forEach((d,index)=>mask.append(svg('path',{d,fill:'none',stroke:'black',
          'stroke-width':index%2?2:4,opacity:p.textureIntensity*(index%2?.55:.85)})));
        const defs=svg('defs');defs.append(mask);canvas.append(defs);
        path.setAttribute('mask','url(#'+id+')');
      }
      ink.append(path);
    }
    canvas.append(ink);mark.append(canvas);element.append(mark);
    return {element,render(_,t){
      const rest=(1-t)*100+'%';
      canvas.style.clipPath='inset('+({right:'0 '+rest+' 0 0',left:'0 0 0 '+rest,down:'0 0 '+rest+' 0',up:rest+' 0 0 0'})[p.direction]+')';
    }};
  }
};
