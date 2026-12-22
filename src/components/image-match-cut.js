import {html,picture} from '../core/dom.js';
import {number,object,string,timing} from '../core/schema.js';
import {clamp} from './motion-scene.js';

const imageInput=object({
  src:string(true),
  x:{...number(.2,.8),required:true},
  y:{...number(.2,.8),required:true},
  zoom:{...number(1,4),required:true}
},{required:true});

const ease=t=>{const q=clamp(t);return q*q*(3-2*q);};

export const C094={
  schema:{before:imageInput,after:imageInput,cutPercent:number(25,75),...timing},
  defaults:{
    before:{src:'/assets/watershed-before.svg',x:.335,y:.60,zoom:1.65},
    after:{src:'/assets/watershed-after.svg',x:.335,y:.55,zoom:1.65},
    cutPercent:50,durationMs:2800,easing:'linear'
  },
  build(props){
    const element=html('section','vdk-stage');
    function makeShot(config){
      const layer=html('div');
      Object.assign(layer.style,{position:'absolute',inset:'0',overflow:'hidden'});
      const image=picture(config.src,'이미지를 불러올 수 없습니다','cover');
      layer.append(image);
      element.append(layer);
      // Coordinates refer to the unzoomed frame after its cover crop.
      const zoom=Math.max(config.zoom,.5/Math.min(config.x,1-config.x,config.y,1-config.y));
      const dx=(.5-config.x)*zoom*100;
      const dy=(.5-config.y)*zoom*100;
      return {layer,image,zoom,dx,dy};
    }

    const before=makeShot(props.before),after=makeShot(props.after);
    const cut=props.cutPercent/100;
    function frame(shot,amount,visible){
      shot.image.style.transform='translate('+shot.dx*amount+'%,'+shot.dy*amount+'%) scale('+(1+(shot.zoom-1)*amount)+')';
      shot.layer.style.visibility=visible?'visible':'hidden';
    }
    return {element,render:(_,t)=>{
      frame(before,ease(t/cut),t<cut);
      frame(after,1-ease((t-cut)/(1-cut)),t>=cut);
    }};
  }
};
