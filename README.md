# PROOFB Video Kit

Browser based video design kit. The public gallery contains the 64 entries in [`src/registry/catalog.json`](src/registry/catalog.json), in display order. [`src/registry/api.json`](src/registry/api.json) provides their input schemas and defaults for agents. Each entry keeps its company gallery ID, name, preview duration and example input. Supporting Cell, Tissue and animation modules remain internal implementation dependencies; their count is not the public component count.

See [AGENTS.md](AGENTS.md) for production guidelines, [component-reference.md](component-reference.md) for executable examples, and [DEVELOPMENT.md](DEVELOPMENT.md) for development guidance.

[Device and cursor composition](docs/device-composition.md) includes the JSON contract and five working examples.

## Run

```sh
npm ci
npm start
```

Open the printed local URL. `npm test` checks all 64 entries at five timeline positions. `npm run compare:company` compares frames with the company runtime when `COMPANY_FRONTEND_ROOT` points at its `frontend` directory; it is optional for users of this standalone package.

Use a gallery entry's `executionId` and `example.props` with `createComponent`:

```js
import {createComponent} from './src/index.js';

const instance=createComponent({id:'barChart',props:{data:[{label:'A',value:4},{label:'B',value:7}]},viewport:{width:960,height:540}});
document.body.append(instance.element);
instance.renderAt(450);
```

`renderAt(timeMs)` seeks by absolute milliseconds. The gallery's `previewDurationMs` controls its preview; narration driven content can place a separate hold before revealing the animation. The runtime and playground use HTML, CSS and browser JavaScript modules. Playwright and FFmpeg are development and rendering tools, not browser runtime dependencies.

For the exact gallery preview settings, call `galleryPreview(item)` from `src/gallery-preview.js` before `createComponent`. It applies the company preview's timing and text defaults and maps gallery asset URLs to this standalone project's `/assets/` path. The API registry also supplies a `publicExample` with local asset paths.

The source gallery uses example assets under `assets/`. Do not copy media, references or project production folders into a public release without rights review.
