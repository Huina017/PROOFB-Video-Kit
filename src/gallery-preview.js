import {definitions,themes} from './index.js';
import {particleLength} from './cells/particle-dissolution.js';
import {speechBubbleLength} from './cells/speech-bubble.js';

// Matches the Korean company gallery's preview defaults and timing adapter.
export function galleryPreview(item){
  const assets=value=>{
    if(typeof value==='string')return value.startsWith('/design-kit/assets/')?value.slice('/design-kit'.length):value;
    if(Array.isArray(value))return value.map(assets);
    if(value&&typeof value==='object')return Object.fromEntries(Object.entries(value).map(([key,entry])=>[key,assets(entry)]));
    return value;
  };
  const props={...definitions[item.executionId].defaults,...assets(structuredClone(item.example.props)),durationMs:item.previewDurationMs,easing:themes.modern.animationEasing};
  if(item.id==='C037'&&item.example.props.thresholdText===undefined)props.thresholdText='기준값';
  if(item.executionId==='timeline')Object.assign(props,{startLabel:'시작',endLabel:'끝'});
  if(item.id==='C012')Object.assign(props,{from:[.15,.5],to:[.85,.5]});
  if(item.id==='C029')props.durationMs=Number(props.waitSeconds)*1000+item.previewDurationMs;
  if(item.id==='C021')Object.assign(props,{x:.5,y:.5,anchor:'center',rotation:0});
  const duration=item.id==='C023'?particleLength(props):item.id==='C021'?speechBubbleLength(props):Number(props.durationMs)+(item.id==='C029'?450:0);
  return {props,duration};
}
