import {definitions,themes} from './index.js';
import {particleLength} from './cells/particle-dissolution.js';
import {speechBubbleLength} from './cells/speech-bubble.js';
import {videoFrames,frameAreas} from './core/frame.js';

// Matches the Korean company gallery's preview defaults and timing adapter.
export function galleryPreview(item,{format='long',captionEnabled=false}={}){
  const assets=value=>{
    if(typeof value==='string')return value.startsWith('/design-kit/assets/')?value.slice('/design-kit'.length):value;
    if(Array.isArray(value))return value.map(assets);
    if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([key,entry])=>[key,assets(entry)]));
    return value;
  };
  const defaults=definitions[item.executionId].defaults;
  const frame=videoFrames[format];
  if(!frame)throw new RangeError('Unknown video frame format');
  const example=assets(structuredClone(item.example.props));
  const expansion=Number(item.id.slice(1))>50;
  const props=expansion
    ? {delayMs:0,holdDurationMs:0,repeat:0,speed:1,...defaults,...example,
      durationMs:example.durationMs??item.previewDurationMs,
      easing:example.easing??defaults.easing??themes.modern.animationEasing}
    : {...defaults,...example,durationMs:item.previewDurationMs,easing:themes.modern.animationEasing};
  if(item.id==='C037'&&item.example.props.thresholdText===undefined)props.thresholdText='기준값';
  if(item.executionId==='timeline')Object.assign(props,{startLabel:'시작',endLabel:'끝'});
  if(item.id==='C012')Object.assign(props,{from:[.15,.5],to:[.85,.5]});
  if(item.id==='C029')props.durationMs=Number(props.waitSeconds)*1000+item.previewDurationMs;
  if(item.id==='C021')Object.assign(props,{x:.5,y:.5,anchor:'center',rotation:0});
  if(item.id==='C064')Object.assign(props,{width:frame.width,height:frame.height});
  if(item.executionId==='subtitle')props.format=format;
  const layout={format,captionEnabled,areas:frameAreas(format,{captionEnabled})};
  if(expansion){
    const duration=Math.max(1,Math.ceil((props.delayMs+(props.durationMs+props.holdDurationMs)*(props.repeat+1))/props.speed));
    return {props,duration,frame,layout};
  }
  const duration=item.executionId==='subtitle'?Math.max(Number(props.durationMs),Number(props.endMs)):
    item.id==='C023'?particleLength(props):item.id==='C021'?speechBubbleLength(props):Number(props.durationMs)+(item.id==='C029'?450:0);
  return {props,duration,frame,layout};
}
