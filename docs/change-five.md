# Five gallery adjustments

Only gallery numbers 05/C005, 09/C010, 16/C017, 24/C029 and 32/C037 were intentionally changed. The same catalog and runtime CSS changes were applied to the company frontend and this standalone project. The company website preview received only the C029 preview hold adjustment. Runtime component JavaScript and `AGENTS.md` were unchanged.

| Number | Change | Verification |
| --- | --- | --- |
| 05 | Removed `Illustrative data` from the gallery example and its source row space. | Four bar values and compass labels remain. |
| 09 | Removed card top borders and unused card spacing. | Both SVG images and white internal curves remain. |
| 16 | Styled start/end labels as content sized boxes on the timeline axis, with rail clearance. | Labels match event box background; no rail overlap. |
| 24 | Gallery example wait changed from 3s to 1.5s. Reveal remains 900ms; preview holds the completed result 450ms, for 2.85s total. | User supplied `waitSeconds` and runtime default remain available; narration based gating instructions in `AGENTS.md` are unchanged. |
| 32 | Threshold dashed line width changed from 2px to 3.5px with dark contrast shadow and longer overhang. | Line remains at `(threshold-min)/(max-min)` on the bar. |

Before and after screenshots are under `output/review/before/` and `output/review/after/` for each ID. The folders are intentionally excluded from publication. The full same time company/standalone comparison is `output/review/full-comparison.json` (296/296 equal). The other 37 entries were compared against a pre-change CSS copy in `output/review/regression-37.json` (260/260 equal). Both comparisons used a 960×540 viewport and modern theme.

Standalone `npm test`: 42/42 gallery entries and all five focused checks passed. `npm run registry:check` and `npm run render:smoke` passed. Company `npm test`: 88/88 passed; `npm run typecheck`: passed. Five live company detail routes returned 200 and rendered without page exceptions. The optional legacy `scripts/test-design-kit.cjs` stops on an unrelated existing theme backdrop assertion at line 86 (`rgba(0, 0, 0, 0)` versus `rgb(204, 34, 68)`); its source was left unchanged.
