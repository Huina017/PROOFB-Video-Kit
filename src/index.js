import {C094} from './components/image-match-cut.js';
import {expansionNine} from './components/expansion-nine.js';
import {expansionEight} from './components/expansion-eight.js';
import {expansionSix} from './components/expansion-six.js';
import {expansionFive} from './components/expansion-five.js';
import {expansionFour} from './components/expansion-four.js';
import {withTextLimits} from './core/text-limits.js';
import {cells} from './cells/index.js';
import {tissues} from './tissues/index.js';
import {transitions} from './transitions/index.js';
import {specials,effectPreviews} from './core/special.js';
import {createInstance,invalid} from './core/instance.js';
import {vol2} from './components/vol2.js';
import {deviceFrames} from './components/device-frames.js';
import {mouseCursor} from './components/mouse-cursor.js';
import {expansionOne} from './components/expansion-one.js';
import {expansionTwo} from './components/expansion-two.js';
import {expansionThree} from './components/expansion-three.js';
import {applyFrameLayout,videoFrames} from './core/frame.js';
export {effects,progress,segmentText,sampleKeyframes,sequenceAt} from './animations/index.js';
export {motionPathAt,maskClipPath} from './core/geometry.js';
export {createSeededRandom,randomAt} from './core/random.js';
export {physicsAt} from './core/physics.js';
export {parseColor,interpolateColor,interpolateFilter} from './core/color.js';
export {normalizeRange,thresholdIndex} from './core/range.js';
export {createIdScope} from './core/identity.js';
export {themes} from './themes/index.js';
export {videoFrames,frameAreas,fitFrame,anchorRect,groupBounds,centerGroup,applyFrameLayout,inspectFrame} from './core/frame.js';

export const definitions = Object.assign(Object.create(null),cells,tissues,transitions,specials,effectPreviews,vol2,expansionOne,expansionTwo,expansionThree,expansionFour,expansionFive,expansionSix,expansionEight,expansionNine,{C094},deviceFrames,{C099:mouseCursor});
for(const [id,definition] of Object.entries(definitions)) {
  definitions[id]={...definition,schema:withTextLimits(definition.schema,id)};
}
const maxDepth=5;
const maxChildren=32;

function checkComposition(children,path='children',depth=0,parents=new Set(),count={children:0}) {
  if(!Array.isArray(children)||!children.length)return;
  if(depth>=maxDepth||parents.has(children))throw invalid(path,'Composition exceeds its nesting limit or contains a cycle');
  parents.add(children);
  children.forEach((child,index)=>{
    const key=path+'['+index+']';
    if(++count.children>maxChildren)throw invalid(key,'Composition exceeds 32 children');
    if(!child || typeof child!=='object'||Array.isArray(child))throw invalid(key,'Expected a component descriptor');
    if(!definitions[child.id])throw invalid(key+'.id','Unknown component ID');
    checkComposition(child.props?.children,key+'.props.children',depth+1,parents,count);
  });
  parents.delete(children);
}

export function createComponent({id,frame,...input}={}) {
  const definition=definitions[id];
  if (!definition) throw invalid('id','Unknown component ID');
  const composition=Object.hasOwn(deviceFrames,id)||id==='C064'?{
    validate:checkComposition,
    spawnChild(child,viewport,index){
      try{
        return createComponent({id:child.id,props:child.props,theme:child.theme,viewport,frame:{inheritViewport:true},assetRoot:input.assetRoot});
      }catch(error){
        if(error.code==='INVALID_INPUT')error.propertyPath='children['+index+'].props.'+error.propertyPath;
        throw error;
      }
    }
  }:undefined;
  const frameOptions=typeof frame==='string'?{format:frame}:frame;
  const inheritViewport=Boolean(frameOptions?.inheritViewport);
  const requested=input.viewport;
  const format=frameOptions?.format??(requested?.height>requested?.width?'short':'long');
  if(!videoFrames[format])throw invalid('frame.format','Expected long or short');
  const viewport=inheritViewport?requested:videoFrames[format];
  const scale=inheritViewport||frameOptions?.format?1:requested?.width&&requested?.height
    ?Math.min(requested.width/viewport.width,requested.height/viewport.height):1;
  const instance=createInstance({...definition,id},{...input,viewport},composition);
  if(!inheritViewport)applyFrameLayout(instance.element,format,{
    captionEnabled:frameOptions?.captionEnabled??false,
    role:frameOptions?.role??(id==='subtitle'?'caption':'content'),
    safeInset:frameOptions?.safeInset??.06,
    captionRatio:frameOptions?.captionRatio??.18
  });
  if(!inheritViewport&&scale<1){instance.element.style.transformOrigin='top left';instance.element.style.transform=`scale(${scale})`;}
  return instance;
}
