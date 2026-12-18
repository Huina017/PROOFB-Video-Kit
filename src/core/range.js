export function normalizeRange(value,min,max,{clamp=true}={}) {
  if(![value,min,max].every(Number.isFinite)) throw new TypeError('Range values must be finite numbers');
  if(max<=min) throw new RangeError('Range maximum must be greater than minimum');
  const normalized=(value-min)/(max-min);
  return clamp?Math.min(1,Math.max(0,normalized)):normalized;
}

export function thresholdIndex(value,thresholds) {
  if(!Number.isFinite(value)||!Array.isArray(thresholds)||thresholds.some(item=>!Number.isFinite(item))) {
    throw new TypeError('Threshold values must be finite numbers');
  }
  return [...thresholds].sort((a,b)=>a-b).filter(threshold=>value>=threshold).length-1;
}
