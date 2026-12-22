import {number} from '../core/schema.js';
import {scene,move,clamp} from './motion-scene.js';

const ink='var(--vdk-text)', steel='var(--vdk-secondary)', bg='var(--vdk-background)';
const amber='#ffbf65', violet='#a592f4';
const smooth=t=>{const q=clamp(t);return q*q*(3-2*q);};

const C073=scene({lift:number(0,1)},{lift:.88},(p,{group,box,line,circle})=>{
  box(170,446,620,12,6,steel);
  box(274,104,26,342,8,ink);
  box(275,99,415,22,6,amber);
  line('M293 212 L483 120 M295 307 L295 350',amber,11);
  const trolley=group();
  box(-36,113,72,27,9,steel,trolley);
  const cable=line('M0 139 V355',ink,5,trolley);
  const load=group(trolley);
  line('M0 352 L-61 391 M0 352 L61 391',ink,5,load);
  box(-68,383,136,62,8,violet,load);
  line('M-42 385 V442 M42 385 V442',bg,6,load);
  circle(0,351,8,amber,load);
  return t=>{
    const rise=145*p.lift*smooth(t/.6);
    move(trolley,'translate('+(404+225*smooth((t-.35)/.65))+' 0)');
    cable.setAttribute('d','M0 139 V'+(355-rise));
    move(load,'translate(0 '+(-rise)+')');
  };
});

const C074=scene({coverage:number(0,1)},{coverage:1},(p,{circle,group})=>{
  [[177,133],[282,365],[767,386],[776,136],[673,83],[256,219]].forEach(([x,y],i)=>circle(x,y,3+i%3,steel));
  const corona=group();
  [152,142,132].forEach((r,i)=>circle(480,270,r,['#513850','#a05256','#ed8652'][i],corona));
  circle(480,270,116,amber);
  const moon=circle(480,270,117,'#29283e');
  return t=>{
    moon.setAttribute('cx',480+(1-2*smooth(t))*255);
    moon.setAttribute('cy',270+135*(1-p.coverage));
    corona.setAttribute('opacity',.76+.24*Math.sin(Math.PI*t));
  };
});

export const expansionFive={C073,C074};
