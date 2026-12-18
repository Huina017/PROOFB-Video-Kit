const clamp = value => Math.min(1, Math.max(0, value));
const mix = (a,b,t) => a+(b-a)*t;
export {easings,progress,sampleKeyframes,sequenceAt} from './timing.js';

export const effects = {
  slide(el,p,{direction='right',distance=100}={}) {
    const [x,y] = {left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[direction];
    el.style.translate = (x*distance*(1-p))+'% '+(y*distance*(1-p))+'%';
  },
  fade(el,p,{from=0,to=1}={}) { el.style.opacity = mix(from,to,p); },
  scale(el,p,{from=.65,to=1,origin='center'}={}) {
    el.style.transformOrigin = origin;
    el.style.scale = mix(from,to,p);
  },
  rotation(el,p,{angleDeg=45,origin='center'}={}) {
    el.style.transformOrigin = origin;
    el.style.rotate = angleDeg*(1-p)+'deg';
  },
  maskReveal(el,p,{direction='right'}={}) {
    const edge = {right:1,down:2,left:3,up:0}[direction];
    const sides = ['0%','0%','0%','0%'];
    sides[edge] = (1-p)*100+'%';
    el.style.clipPath = 'inset('+sides.join(' ')+')';
  },
  spotlight(el,p,{x=.5,y=.5,radius=25,softness=12,opacity=.84,color='#000000'}={}) {
    el.style.background = 'radial-gradient(circle at '+x*100+'% '+y*100+'%, transparent '+radius+'%, '+color+' '+(radius+softness)+'%)';
    el.style.opacity = p*opacity;
  },
  pathDrawing(el,p) {
    el.setAttribute('pathLength','1');
    el.style.strokeDasharray = '1';
    el.style.strokeDashoffset = 1-p;
  },
  numberCounter(el,p,{from=0,to=100,precision=0,prefix='',suffix=''}={}) {
    el.textContent = prefix+mix(from,to,p).toFixed(precision)+suffix;
  },
  barGrowth(el,p,{origin='bottom'}={}) {
    el.style.transformOrigin = origin;
    el.style.transform = 'scaleY('+p+')';
  },
  circleFill(el,p,{ratio=.72,direction='right'}={}) {
    el.setAttribute('pathLength','1');
    el.style.strokeDasharray = ratio*p+' 1';
    el.style.scale = direction === 'left' ? '1 -1' : '';
  },
  stagger(elements,p,{direction='right',stagger=.5}={}) {
    const ordered = direction === 'left' ? [...elements].reverse() : elements;
    ordered.forEach((el,index) => effects.fade(el,clamp((p-index*stagger/Math.max(1,ordered.length-1))/(1-stagger))));
  },
  textReveal(el,p,options) { effects.stagger([...el.children],p,options); }
};
effects.zoom = effects.scale;

export function segmentText(text, granularity = 'grapheme') {
  if (granularity === 'line') return text.split('\n');
  return Array.from(new Intl.Segmenter(undefined,{granularity}).segment(text), item => item.segment);
}
