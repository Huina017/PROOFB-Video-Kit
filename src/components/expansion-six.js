import {choice,string} from '../core/schema.js';
import {scene,move} from './motion-scene.js';

const bg='var(--vdk-background)';


const C076=scene(
  {direction:choice('forward','reverse'),driverColor:string(),followerColor:string()},
  {direction:'forward',driverColor:'#f4f4f4',followerColor:'#a6a6a6'},
  (p,{group,circle,box})=>{
  function gear(x,y,r,teeth,color){
    const wheel=group();
    circle(x,y,r,color,wheel);
    for(let i=0;i<teeth;i++){
      const tooth=box(x-11,y-r-12,22,28,3,color,wheel);
      move(tooth,'rotate('+360*i/teeth+' '+x+' '+y+')');
    }
    circle(x,y,r*.62,bg,wheel);
    for(let i=0;i<3;i++){
      const spoke=box(x-8,y-r*.65,16,r*.65,5,color,wheel);
      move(spoke,'rotate('+120*i+' '+x+' '+y+')');
    }
    circle(x,y,21,color,wheel);
    return wheel;
  }
  const driver=gear(372,270,119,16,p.driverColor);
  const follower=gear(590,270,89,12,p.followerColor);
  return t=>{
    const angle=165*t*(p.direction==='forward'?1:-1);
    move(driver,'rotate('+angle+' 372 270)');
    move(follower,'rotate('+(15-angle*16/12)+' 590 270)');
  };
});

export const expansionSix={C076};
