const clamp255=value=>Math.round(Math.min(255,Math.max(0,value)));
const clamp01=value=>Math.min(1,Math.max(0,value));

export function parseColor(value) {
  const hex=/^#([\da-f]{3,8})$/i.exec(value);
  if(hex) {
    let digits=hex[1];
    if(digits.length===3||digits.length===4) digits=[...digits].map(char=>char+char).join('');
    if(digits.length!==6&&digits.length!==8) throw new TypeError('Unsupported color');
    return {r:parseInt(digits.slice(0,2),16),g:parseInt(digits.slice(2,4),16),b:parseInt(digits.slice(4,6),16),
      a:digits.length===8?parseInt(digits.slice(6,8),16)/255:1};
  }
  const rgb=/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i.exec(value);
  if(rgb) return {r:+rgb[1],g:+rgb[2],b:+rgb[3],a:rgb[4]===undefined?1:+rgb[4]};
  throw new TypeError('Unsupported color');
}

export function interpolateColor(from,to,progress) {
  const a=parseColor(from);
  const b=parseColor(to);
  const t=clamp01(progress);
  const alpha=a.a+(b.a-a.a)*t;
  return `rgba(${clamp255(a.r+(b.r-a.r)*t)}, ${clamp255(a.g+(b.g-a.g)*t)}, ${clamp255(a.b+(b.b-a.b)*t)}, ${+alpha.toFixed(4)})`;
}

export function interpolateFilter(from,to,progress) {
  const t=clamp01(progress);
  const value=key=>(from[key]??1)+((to[key]??1)-(from[key]??1))*t;
  const result={saturation:value('saturation'),brightness:value('brightness'),opacity:value('opacity')};
  return {...result,css:`saturate(${result.saturation}) brightness(${result.brightness}) opacity(${result.opacity})`};
}
