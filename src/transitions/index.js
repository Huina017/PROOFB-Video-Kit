import { html } from '../core/dom.js';
import { effects } from '../animations/index.js';
import { timing, string, number, choice } from '../core/schema.js';
const schema = { fromText: string(), toText: string(), ...timing };
const sceneColors = { fromBackgroundColor: string(), toBackgroundColor: string() };
const defaultSceneColors = { fromBackgroundColor: 'var(--vdk-background)', toBackgroundColor: 'var(--vdk-primary)' };

function layers(p) {
  const element = html('section', 'vdk-stage vdk-transition');
  const from = html('div', 'vdk-scene', p.fromText);
  const to = html('div', 'vdk-scene', p.toText);
  for (const [scene, color] of [[from, p.fromBackgroundColor], [to, p.toBackgroundColor]]) {
    if (!color) continue;
    scene.dataset.sceneBackground = "";
    scene.style.backgroundColor = color;
  }
  if (p.fromScene) from.replaceChildren(p.fromScene.cloneNode(true));
  if (p.toScene) to.replaceChildren(p.toScene.cloneNode(true));
  element.append(from, to);
  return { element, from, to };
}
const scenes = {
  fromScene: { type: 'object', check(value) { if (!value?.cloneNode || value.nodeType !== 1) throw new TypeError('Expected scene element'); } },
  toScene: { type: 'object', check(value) { if (!value?.cloneNode || value.nodeType !== 1) throw new TypeError('Expected scene element'); } }
};
const slide = (id, axis) => ({
  schema: { ...schema, ...scenes, ...sceneColors, direction: choice(...axis), distance: number(0) },
  defaults: { fromText: '', toText: '', ...defaultSceneColors, direction: axis[0], distance: 100 }, build(p) {
    const { element, from, to } = layers(p);
    const opposite = { down: 'up', up: 'down', left: 'right', right: 'left' }[p.direction];
    return {
      element, render: (_, t) => {
        effects.slide(from, 1 - t, { direction: opposite, distance: p.distance });
        effects.slide(to, t, p);
        from.style.visibility = t < 1 ? 'visible' : 'hidden';
        to.style.visibility = t > 0 ? 'visible' : 'hidden';
      }
    };
  }
});
export const transitions = {
  verticalSlide: slide('verticalSlide', ['down', 'up']),
  horizontalSlide: slide('horizontalSlide', ['right', 'left']),
  zoomOverlay: {
    schema: { ...schema, ...scenes, ...sceneColors, scale: number(.01, 1), distance: number(0), origin: string() },
    defaults: { fromText: '', toText: '', ...defaultSceneColors, scale: .55, distance: 100, origin: 'center' }, build(p) {
      const { element, from, to } = layers(p);
      // slide() takes the starting edge, opposite the outgoing zoom anchor.
      const entryEdges = { top: 'down', bottom: 'up', left: 'right', right: 'left' };
      const entry = Object.hasOwn(entryEdges, p.origin) ? entryEdges[p.origin] : null;
      const right = entry ? null : to.cloneNode(true);
      if (right) {
        for (const node of [to, ...to.querySelectorAll('[id]'), right, ...right.querySelectorAll('[id]')]) node.removeAttribute('id');
        right.setAttribute('aria-hidden', 'true');
        to.style.clipPath = 'inset(0 50% 0 0)';
        right.style.clipPath = 'inset(0 0 0 50%)';
        element.append(right);
      }
      return {
        element, render: (_, t) => {
          effects.scale(from, t, { from: 1, to: p.scale, origin: p.origin });
          effects.fade(from, t, { from: 1, to: 0 });
          effects.slide(to, t, { direction: entry ?? 'left', distance: p.distance });
          if (right) {
            effects.slide(right, t, { direction: 'right', distance: p.distance });
            effects.fade(to, t);
            effects.fade(right, t);
          } else if (p.distance < 100) {
            // Short slides start partially on stage, so fade them in from zero.
            effects.fade(to, t);
          }
          from.style.visibility = t < 1 ? 'visible' : 'hidden';
        }
      };
    }
  },
  diagonalWipe: {
    schema: { ...schema, ...scenes, ...sceneColors, angleDeg: number(-89, 89), direction: choice('left', 'right'), softness: number(0, 30) },
    defaults: { fromText: '', toText: '', ...defaultSceneColors, angleDeg: 28, direction: 'right', softness: 0 }, build(p) {
      const { element, from, to } = layers(p);
      return {
        element, render: (_, t) => {
          const sweep = p.direction === 'left' ? 180 + p.angleDeg : p.angleDeg;
          const edge = t * (100 + p.softness);
          to.style.maskImage = 'linear-gradient(' + sweep + 'deg, #000 ' + (edge - p.softness) + '%, transparent ' + edge + '%)';
          to.style.visibility = t > 0 ? 'visible' : 'hidden';
          from.style.visibility = t < 1 ? 'visible' : 'hidden';
        }
      };
    }
  },
  fadeThroughColor: {
    schema: { ...schema, ...scenes, ...sceneColors, color: string(), maxOpacity: number(0, 1), switchAt: number(.01, .99) },
    defaults: { fromText: '', toText: '', ...defaultSceneColors, color: 'var(--vdk-accent)', maxOpacity: 1, switchAt: .5 }, build(p) {
      const { element, from, to } = layers(p);
      const cover = html('div', 'vdk-overlay');
      cover.style.background = p.color;
      element.append(cover);
      return {
        element, render: (_, t) => {
          from.style.visibility = t < p.switchAt ? 'visible' : 'hidden';
          to.style.visibility = t >= p.switchAt ? 'visible' : 'hidden';
          effects.fade(cover, t < p.switchAt ? t / p.switchAt : (1 - t) / (1 - p.switchAt), { to: p.maxOpacity });
        }
      };
    }
  }
};
