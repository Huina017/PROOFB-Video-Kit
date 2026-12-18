function hashSeed(seed) {
  const text=String(seed);
  let hash=2166136261;
  for(let index=0;index<text.length;index++) hash=Math.imul(hash^text.charCodeAt(index),16777619);
  return hash>>>0;
}

export function createSeededRandom(seed) {
  let state=hashSeed(seed);
  return ()=>{
    state=(state+0x6D2B79F5)>>>0;
    let value=state;
    value=Math.imul(value^(value>>>15),value|1);
    value^=value+Math.imul(value^(value>>>7),value|61);
    return ((value^(value>>>14))>>>0)/4294967296;
  };
}

export function randomAt(seed,index=0) {
  if(!Number.isInteger(index)||index<0) throw new RangeError('Random index must be a non-negative integer');
  const random=createSeededRandom(seed);
  let value;
  for(let count=0;count<=index;count++) value=random();
  return value;
}
