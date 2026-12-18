const clamp01=value=>Math.min(1,Math.max(0,value));
const mix=(a,b,t)=>a+(b-a)*t;

export const easings={
  linear:t=>t,
  easeIn:t=>t*t,
  easeOut:t=>1-(1-t)**3,
  easeInOut:t=>t<.5?2*t*t:1-(-2*t+2)**2/2
};

export function progress(time,options={},theme={}) {
  const {durationMs=theme.animationDuration??900,delayMs=0,holdDurationMs=0,
    repeat=0,speed=1,easing=theme.animationEasing??'linear'}=options;
  const elapsed=time*speed-delayMs;
  if(elapsed<0) return 0;
  if(durationMs===0) return 1;
  const cycle=durationMs+holdDurationMs;
  const local=elapsed>=cycle*(repeat+1)?durationMs:elapsed%cycle;
  return (easings[easing]??easings.linear)(clamp01(local/durationMs));
}

function interpolate(a,b,t) {
  if(Number.isFinite(a)&&Number.isFinite(b)) return mix(a,b,t);
  if(a&&b&&typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)&&!Array.isArray(b)) {
    return Object.fromEntries([...new Set([...Object.keys(a),...Object.keys(b)])].map(key=>[
      key,Number.isFinite(a[key])&&Number.isFinite(b[key])?mix(a[key],b[key],t):(t<1?a[key]:b[key])
    ]));
  }
  return t<1?a:b;
}

export function sampleKeyframes(timeMs,keyframes,options={}) {
  if(!Array.isArray(keyframes)||keyframes.length<2) throw new TypeError('At least two keyframes are required');
  const frames=keyframes.map((frame,index)=>({
    ...frame,
    offset:frame.offset??index/(keyframes.length-1)
  })).sort((a,b)=>a.offset-b.offset);
  if(frames.some(frame=>!Number.isFinite(frame.offset)||frame.offset<0||frame.offset>1)) {
    throw new RangeError('Keyframe offsets must be between 0 and 1');
  }
  const p=progress(timeMs,{...options,easing:'linear'});
  if(p<=frames[0].offset) return frames[0].value;
  if(p>=frames.at(-1).offset) return frames.at(-1).value;
  const index=frames.findIndex(frame=>frame.offset>=p);
  const from=frames[index-1];
  const to=frames[index];
  const local=(p-from.offset)/(to.offset-from.offset||1);
  const eased=(easings[from.easing??to.easing??options.easing]??easings.linear)(clamp01(local));
  return interpolate(from.value,to.value,eased);
}

export function sequenceAt(timeMs,steps,{delayMs=0,holdDurationMs=0}={}) {
  if(!Array.isArray(steps)||!steps.length) throw new TypeError('At least one sequence step is required');
  const elapsed=Math.max(0,timeMs-delayMs);
  let offset=0;
  for(let index=0;index<steps.length;index++) {
    const step=steps[index];
    const durationMs=step.durationMs??0;
    const stepDelay=step.delayMs??0;
    const hold=step.holdDurationMs??0;
    const end=offset+stepDelay+durationMs+hold;
    if(elapsed<end||index===steps.length-1) {
      const local=elapsed-offset-stepDelay;
      const value=local<=0?0:durationMs===0?1:clamp01(local/durationMs);
      return {index,progress:(easings[step.easing]??easings.linear)(value),elapsedMs:Math.max(0,local),
        complete:index===steps.length-1&&elapsed>=end+holdDurationMs};
    }
    offset=end;
  }
}
