import { StrictMode } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { Studio } from "@foundry/editor/studio";

// The studio (U1 foundry-qmm, U2 foundry-1i8, U8 foundry-m1m): the live editor at "/" and every path
// other than /chrome-render. URL: /?bundle=<neutral|rawblock|voicebox|/abs/path.foundry.json>&mode=<light|dark|both>.
//
// Two pages, one per route, so neither loads the other's stylesheet and neither waits on a lazy import:
//   index.html          → this file (the chrome shell + the preview: catalog + Tailwind CSS)
//   chrome-render.html  → ./chrome-render.tsx (G1 static chrome render; no catalog CSS)
// vite.config.ts maps /chrome-render to chrome-render.html. The studio is a static import on purpose: a
// lazy boundary here cost a second module waterfall after `load` on every cold start (foundry-5mz).
//
// The first render runs while this module runs (flushSync), so the page's `load` event comes after the studio is on
// the page. Scheduled as a task instead, it raced the load event: a key pressed as soon as the page had loaded (a
// person's, or a spec's first Tab, foundry-clx) could be handled first, on an empty page, and was lost.
const root = createRoot(document.getElementById("root")!);
flushSync(() =>
  root.render(
    <StrictMode>
      <Studio />
    </StrictMode>,
  ),
);
