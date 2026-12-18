# Gallery transfer validation

The company `frontend/lib/design-kit-catalog.json` working tree, including uncommitted changes, supplied the 42 public IDs, display order, names, descriptions, example inputs and preview lengths. The company `frontend/lib/design-kit-runtime/` and `frontend/public/design-kit/runtime.css` supplied the runtime and visual rules. The company `frontend/public/design-kit/assets/` supplied example SVGs. React, Next.js and company page code were not copied.

The source `AGENTS.md` section 5 lists the same 42 ordered IDs and names as the company catalog. Video production guidance in that file was retained. Eight excluded legacy IDs were not restored. Other runtime definitions remain available to implement the gallery, but `src/registry/catalog.json` and the playground list only the 42 selected entries.

The comparison harness uses the same catalog input, modern theme, 960×540 viewport, company preview defaults and timeline rules on both runtimes. It compares PNG screenshots at 0%, 10%, 25%, 50%, 75%, 90% and 100% of preview length, plus the C023 initial hold and C029 answer reveal boundaries. All example assets are served locally on both sides. Results are written to ignored `output/gallery-comparison.json`.

`npm test` runs all 42 gallery entries in the standalone project, checks five time positions and reverse seeking, and fails on browser page errors or missing assets. `npm run render:smoke` encodes 126 sampled frames to a 960×540 MP4. The project does not require the company repository for installation, serving, preview or rendering; only `compare:company` reads it.

The screenshot comparison reproduces the company preview's runtime inputs and canvas size. It does not evaluate the surrounding React editor, user uploaded files, every input combination, or visual equivalence at other aspect ratios. Locale dependent preview text is set to the Korean company gallery values for the default showcase. No Git repository was initialized and no publishing action was performed.

## Observed results

- `npm ci`: 22 development packages installed in the standalone folder.
- `npm test`: 42/42 passed; no browser page errors or failed asset requests.
- `npm run compare:company`: 296/296 PNG screenshot pairs matched exactly; no failed requests. The company runtime, catalog and CSS copied into this folder remain byte-identical to their current company working-tree counterparts.
- `npm run render:smoke`: 42 components, 126 frames, 4.20 seconds. FFmpeg reports H.264/yuv420p, 960×540, 30 fps, square pixels and 16:9 display aspect ratio.

This smoke video samples three moments per component. It is a tool execution check, not a final showcase or a quality judgement on motion continuity.
