import {number} from '../core/schema.js';
import {scene,move,clamp} from './motion-scene.js';

const ink='var(--vdk-text)', muted='var(--vdk-secondary)', bg='var(--vdk-background)';
const gold='#ffc675', coral='#ef8d96', blue='#7cb7f4';
const ease=t=>{const q=clamp(t);return q*q*(3-2*q);};

const C089=scene({heading:number(-180,180)},{heading:67},(p,{group,line,circle})=>{
  circle(480,270,189,muted);
  circle(480,270,173,bg);
  for(let i=0;i<36;i++){
    const mark=line('M480 108 V'+(i%9===0?138:117),ink,i%9===0?5:2);
    move(mark,'rotate('+i*10+' 480 270)');
  }
  line('M480 77 L463 96 H497 Z','none',0,undefined,gold);
  const needle=group();
  line('M480 143 L452 270 H508 Z','none',0,needle,coral);
  line('M480 397 L452 270 H508 Z','none',0,needle,blue);
  circle(480,270,12,ink,needle);
  return t=>{
    const wobble=Math.sin(5*Math.PI*t)*34*t*(1-t);
    move(needle,'rotate('+(p.heading*ease(t)+wobble)+' 480 270)');
  };
});

export const expansionEight={C089};
