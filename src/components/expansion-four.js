import {number,choice,string} from '../core/schema.js';
import {svg} from '../core/dom.js';
import {createIdScope} from '../core/identity.js';
import {scene,move,clamp} from './motion-scene.js';

const ink='var(--vdk-text)', muted='var(--vdk-secondary)', base='var(--vdk-background)';
const C066=scene({turns:number(.25,6),recordPhoto:string()},{turns:2,recordPhoto:""},(p,{group,box,circle,line})=>{
  box(185,68,590,404,32,muted);
  box(197,80,566,380,24,ink);
  const disc=group();
  circle(400,270,177,base,disc);
  for(let r=82;r<171;r+=9)
    line('M '+(400-r)+' 270 a '+r+' '+r+' 0 1 1 '+2*r+' 0 a '+r+' '+r+' 0 1 1 '+(-2*r)+' 0',muted,1,disc);
  line('M 337 122 L 366 193 M 434 347 L 463 418',ink,31,disc).setAttribute('opacity',.23);
  const labelRadius=69;
  circle(400,270,labelRadius,'#ff7352',disc);
  if(p.recordPhoto){
    const scope=createIdScope('vinyl');
    const cropId='label-photo';
    const clip=svg('clipPath',{id:scope.idFor(cropId)});
    clip.append(svg('circle',{cx:400,cy:270,r:labelRadius}));
    const defs=svg('defs');
    defs.append(clip);
    disc.append(defs,svg('image',{href:p.recordPhoto,x:400-labelRadius,y:270-labelRadius,
      width:labelRadius*2,height:labelRadius*2,preserveAspectRatio:'xMidYMid slice','clip-path':scope.urlFor(cropId)}));
  } else {
    circle(400,227,10,base,disc);
  }
  circle(400,270,9,ink,disc);
  circle(673,148,40,base);
  const arm=group();
  line('M673 148 V297 L539 350',muted,18,arm);
  line('M673 148 V297 L539 350',base,9,arm);
  line('M557 343 L526 355','#ff7352',24,arm);
  circle(673,148,18,muted);
  circle(683,404,20,base);
  const contactAt=.25;
  return t=>{
    const approach=clamp(t/contactAt);
    const playback=clamp((t-contactAt)/(1-contactAt));
    move(arm,'rotate('+(-35*(1-approach))+' 673 148)');
    move(disc,'rotate('+360*p.turns*playback+' 400 270)');
  };
});

const C067=scene({action:choice('unlock','lock'),lockColor:string()},{action:'unlock',lockColor:'#ffbc49'},(p,{group,box,circle,line})=>{
  const shackle=group();

  line('M381 270 V213 A99 99 0 0 1 579 213 V315',ink,42,shackle);
  line('M375 226 V214 Q375 141 443 117',muted,7,shackle);
  box(302,227,356,222,35,p.lockColor);
  box(320,245,320,12,6,'color-mix(in srgb,'+p.lockColor+',white 40%)');
  circle(480,341,61,'#402e27');
  const key=group();
  circle(480,326,20,p.lockColor,key);
  line('M480 338 V369',p.lockColor,17,key);
  return t=>{
    const q=p.action==='unlock'?t:1-t;
    move(key,'rotate('+90*clamp(q*3)+' 480 341)');
    move(shackle,'translate(0 '+(-42*clamp((q-.3)*3))+') rotate('+18*clamp((q-.63)/.37)+' 579 240)');
  };
});

const C068=scene({landscape:choice('day','night'),instantPhoto:string()},{landscape:'day',instantPhoto:''},(p,{group,box,circle,line})=>{
  const slotY=246;
  const scope=createIdScope('instant-camera');
  const exit=group();
  const exitClip=svg('clipPath',{id:scope.idFor('photo-exit')});
  exitClip.append(svg('rect',{x:337,y:slotY+6,width:286,height:540-slotY-6}));
  const defs=svg('defs');
  defs.append(exitClip);
  exit.append(defs);
  const feed=group(exit);
  feed.setAttribute('clip-path',scope.urlFor('photo-exit'));
  const photo=group(feed);
  box(351,188,258,302,6,'#fff8eb',photo);
  const print=group(photo);
  if(p.instantPhoto){
    print.append(svg('image',{href:p.instantPhoto,x:365,y:202,width:230,height:230,preserveAspectRatio:'xMidYMid slice'}));
  } else {
    box(365,202,230,230,0,p.landscape==='day'?'#ffa578':'#26315c',print);
    circle(520,267,35,'#fff1bc',print);
    line('M365 350 L440 262 L595 404 V432 H365 Z','none',0,print,'#396d76');
    line('M365 400 L536 314 L595 365 V432 H365 Z','none',0,print,'#143f4a');
  }
  box(252,49,456,224,34,'#efdfc9');
  box(252,132,456,113,0,'#34333b');
  box(301,75,76,34,7,'#34333b');
  const flash=box(308,81,62,22,4,'white');
  circle(635,95,17,'#f15a42');
  for(const [r,c] of [[82,'#f9eedf'],[71,'#171923'],[54,'#485361'],[43,'#161928']]) circle(480,146,r,c);
  circle(464,129,12,'#8bb3c1');
  box(337,slotY,286,12,6,'#191820');
  return t=>{
    photo.setAttribute('opacity',clamp((t-.28)*20));
    move(photo,'translate(0 '+(-218*(1-clamp((t-.1)/.65)))+')');
    flash.setAttribute('opacity',.35+.65*Math.sin(Math.PI*clamp(t*6)));
    print.setAttribute('opacity',clamp((t-.45)/.55));
  };
});

const C069=scene({growth:number(0,1)},{growth:1},(p,{line,group,box})=>{
  const stem=line('M480 356 Q448 250 496 104','#72bd83',13);
  stem.setAttribute('pathLength',1);
  stem.setAttribute('stroke-dasharray','1 1');
  const leaves=[[470,285,-1],[474,229,1],[484,147,-1],[496,104,1]].map(([x,y,side],i)=>{
    const leaf=group();
    line('M0 0 Q-4 -118 153 -96 Q133 20 0 0Z','none',0,leaf,i%2?'#9ed969':'#37ae87');
    line('M0 0 Q49 -52 109 -72','#246755',5,leaf);
    return (q)=>move(leaf,'translate('+x+' '+y+') scale('+side*clamp(q)*(.95-i*.07)+' '+clamp(q)*(.95-i*.07)+')');
  });
  line('M355 356 H605 L575 485 H385 Z','none',0,undefined,'#ce654a');
  box(336,329,288,46,12,'#ff9464');
  return t=>{
    const q=p.growth*t;
    stem.setAttribute('stroke-dashoffset',1-clamp(q/.72));
    leaves.forEach((leaf,i)=>leaf((q-[.21,.38,.62,.72][i])/.28));
  };
});

const C070=scene(
  {pulses:{...number(1,5),integer:true},waveColor:string()},
  {pulses:2,waveColor:'#ff815c'},
  (p,{line,circle,box})=>{
    const left={x:248,y:135}, center={x:379,y:325}, right={x:596,y:377};
    const feed={x:516,y:141};
    const rimPoint=t=>{
      const s=1-t;
      return {
        x:s*s*left.x+2*s*t*center.x+t*t*right.x,
        y:s*s*left.y+2*s*t*center.y+t*t*right.y
      };
    };
    line('M350 444 L406 302 L462 444 Z',muted,12,undefined,muted);
    box(286,434,240,26,13,ink);
    line('M248 135 Q179 427 596 377 Z',ink,7,undefined,ink);
    const anchorA=rimPoint(.28), anchorB=rimPoint(.73);
    line('M'+anchorA.x+' '+anchorA.y+' L'+feed.x+' '+feed.y+' L'+anchorB.x+' '+anchorB.y,muted,8);
    line('M248 135 Q379 325 596 377',muted,10);
    circle(feed.x,feed.y,24,p.waveColor);
    const waves=Array.from({length:3},()=>line('M0 -72 A72 72 0 0 1 72 0',p.waveColor,7));
    return t=>waves.forEach((wave,i)=>{
      const phase=(t*p.pulses*.9+i/3)%1;
      move(wave,'translate('+feed.x+' '+feed.y+') scale('+(.45+phase*1.2)+')');
      wave.setAttribute('opacity',Math.sin(phase*Math.PI));
    });
  }
);
export const expansionFour={C066,C067,C068,C069,C070};
