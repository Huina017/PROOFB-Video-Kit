const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));

export function physicsAt(timeMs,spec={}) {
  const durationMs=spec.durationMs??Infinity;
  const seconds=clamp(timeMs,0,durationMs)/1000;
  const durationSeconds=Number.isFinite(durationMs)?durationMs/1000:null;
  const start=spec.position??{x:0,y:0};
  const velocity=spec.velocity??{x:0,y:0};
  const gravity=typeof spec.gravity==='number'?{x:0,y:spec.gravity}:(spec.gravity??{x:0,y:0});
  let x=start.x+(velocity.x??0)*seconds+.5*(gravity.x??0)*seconds**2;
  let y=start.y+(velocity.y??0)*seconds+.5*(gravity.y??0)*seconds**2;
  let rotation=(spec.rotation??0)+(spec.angularVelocity??0)*seconds;
  if(durationSeconds&&spec.endPosition) {
    const baseEnd={
      x:start.x+(velocity.x??0)*durationSeconds+.5*(gravity.x??0)*durationSeconds**2,
      y:start.y+(velocity.y??0)*durationSeconds+.5*(gravity.y??0)*durationSeconds**2
    };
    const u=clamp(seconds/durationSeconds,0,1);
    const correction=u*u*(3-2*u);
    x+=(spec.endPosition.x-baseEnd.x)*correction;
    y+=(spec.endPosition.y-baseEnd.y)*correction;
    if(spec.endRotation!==undefined) {
      const baseRotation=(spec.rotation??0)+(spec.angularVelocity??0)*durationSeconds;
      rotation+=(spec.endRotation-baseRotation)*correction;
    }
  }
  return {x,y,rotation};
}
