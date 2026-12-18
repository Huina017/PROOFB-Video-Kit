import {withTextLimits} from './core/text-limits.js';
import {cells} from './cells/index.js';
import {tissues} from './tissues/index.js';
import {transitions} from './transitions/index.js';
import {specials,effectPreviews} from './core/special.js';
import {createInstance,invalid} from './core/instance.js';
import {vol2} from './components/vol2.js';
export {effects,progress,segmentText,sampleKeyframes,sequenceAt} from './animations/index.js';
export {motionPathAt,maskClipPath} from './core/geometry.js';
export {createSeededRandom,randomAt} from './core/random.js';
export {physicsAt} from './core/physics.js';
export {parseColor,interpolateColor,interpolateFilter} from './core/color.js';
export {normalizeRange,thresholdIndex} from './core/range.js';
export {createIdScope} from './core/identity.js';
export {themes} from './themes/index.js';

export const definitions = Object.assign(Object.create(null),cells,tissues,transitions,specials,effectPreviews,vol2);
for(const [id,definition] of Object.entries(definitions)) {
  definitions[id]={...definition,schema:withTextLimits(definition.schema,id)};
}
export function createComponent({id,...input}={}) {
  if (!definitions[id]) throw invalid('id','Unknown component ID');
  return createInstance({...definitions[id],id},input);
}
