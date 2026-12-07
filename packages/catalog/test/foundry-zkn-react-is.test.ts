// foundry-zkn — Recharts draws a series wrapped in a fragment (React 19 fragments, react-is) (CODE PASS).
// Codifies the acceptance criteria of foundry-zkn:
//   CODE PASS — id-named test: a Recharts series wrapped in a fragment draws (core chart and a Tremor chart), with the
//   root override in place.
//   1. HANDOFF / the install tab tell an exported project to add the same override.
// recharts 2.15 finds its series with react-is; react-is 18 does not know React 19's fragment, so a <Line> or <Area>
// inside <>…</> is never drawn. The fix is a root override, react-is ^19, for every chart in the workspace and in an
// exported project. Checked here: the root package.json carries the override; the recharts the catalog imports resolves
// react-is 19; and, rendered (react-dom/server, fixed sizes, no animation), a LineChart (the core chart's library,
// components/ui/chart.tsx) and an AreaChart (Tremor's chart family, components/tremor/area-chart.tsx) each draw a series
// that sits in a fragment; the export's HANDOFF.md tells a project to add the same override.
// Written 2026-10-04.
import { describe, expect, test } from "bun:test";
import { readFileSync, realpathSync } from "node:fs";
import { dirname, join } from "node:path";
import { createRequire } from "node:module";
import { createElement, Fragment, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Area, AreaChart, Line, LineChart, XAxis, YAxis } from "recharts";

const root = join(import.meta.dir, "..", "..", "..");
const data = [{ x: "Mon", y: 1 }, { x: "Tue", y: 3 }, { x: "Wed", y: 2 }];
/** createElement without JSX (the gate finds *.test.ts); recharts' class components do not fit its overloads' typing. */
const h = createElement as unknown as (type: unknown, props?: Record<string, unknown> | null, ...children: unknown[]) => ReactElement;

describe("foundry-zkn CODE PASS — a series in a fragment draws", () => {
  test("the root package.json overrides react-is to ^19 (overrides or resolutions)", () => {
    const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
    const o = { ...(pkg.resolutions ?? {}), ...(pkg.overrides ?? {}) };
    expect(String(o["react-is"] ?? "(none)"), `package.json overrides/resolutions: ${JSON.stringify(o)}`).toMatch(/^\^?19/);
  });

  test("the recharts the catalog imports resolves react-is 19", () => {
    const req = createRequire(join(root, "packages", "catalog", "package.json"));
    const rechartsDir = dirname(realpathSync(req.resolve("recharts/package.json")));
    const isPkg = createRequire(join(rechartsDir, "package.json")).resolve("react-is/package.json");
    const version = JSON.parse(readFileSync(isPkg, "utf8")).version as string;
    expect(version, `react-is resolved from ${rechartsDir}`).toMatch(/^19\./);
  });

  test("the core chart's library: a <Line> inside a fragment draws its curve (control: outside one, it does)", () => {
    const plain = renderToStaticMarkup(h(LineChart, { width: 400, height: 200, data }, h(XAxis, { dataKey: "x" }), h(YAxis), h(Line, { dataKey: "y", isAnimationActive: false })));
    expect(/recharts-line-curve/.test(plain), "control: a plain <Line> draws its curve").toBe(true);
    const frag = renderToStaticMarkup(h(LineChart, { width: 400, height: 200, data }, h(XAxis, { dataKey: "x" }), h(YAxis), h(Fragment, null, h(Line, { dataKey: "y", isAnimationActive: false }))));
    expect(/recharts-line-curve/.test(frag), "a <Line> in a fragment draws its curve").toBe(true);
  });

  test("a Tremor chart's series: an <Area> inside a fragment draws its area", () => {
    const frag = renderToStaticMarkup(h(AreaChart, { width: 400, height: 200, data }, h(XAxis, { dataKey: "x" }), h(YAxis), h(Fragment, null, h(Area, { dataKey: "y", isAnimationActive: false }))));
    expect(/recharts-area-area|recharts-area-curve/.test(frag), "an <Area> in a fragment draws its area").toBe(true);
  });

  test("AC 1: the export's HANDOFF.md tells a project to add the same react-is override", async () => {
    const engine = await import("../../engine/src/index.ts");
    const handoff = (engine.exportFiles(engine.presets.neutral) as Record<string, string>)["design/HANDOFF.md"] ?? "";
    expect(/react-is/.test(handoff), "HANDOFF.md names react-is").toBe(true);
    expect(/overrides|resolutions/.test(handoff), "HANDOFF.md says overrides (npm) or resolutions").toBe(true);
  });
});
