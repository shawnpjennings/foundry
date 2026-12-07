// Reading the Registries gallery the way a person reads it (decisions 15 and 20; foundry-lth,
// -77j, -mnp, -eh9, -d16, -qwt, -mwz). The gallery (`?view=registries`, or "Registries" in the preview's Go to bar)
// shows each source as a group named "<Title> items" ("Origin UI items", "Kibo UI items", "Tremor items",
// "assistant-ui items"); each item is a figure whose caption shows its name and, under it, the registry item it is
// drawn from (`@coss/<name>`, `@kibo-ui/<name>`, `tremor/<name>`, assistant-ui's `elements-<slug>` …). Items are
// identified by that visible label, never by a test id (most of them have none, foundry-i7e).
//
// "Visible" is checked one figure at a time, in the page: its caption is scrolled to the middle of the well (a group
// that skips rendering off screen only knows its real size once on screen, so scrollIntoViewIfNeeded can land short:
// the walk re-scrolls until the caption is really there, up to five times), then the caption must have a box inside
// the well's visible part and the window, be visible (visibility, opacity, content-visibility), not be covered at the
// point a person reads (elementFromPoint lands inside the figure), and the specimen under it must have a box and
// content. Both panes, figure by figure. Read only: nothing is clicked.
import type { Page } from "@playwright/test";

export type PaneMode = "light" | "dark";

export interface Figure {
  /** The name of the group it sits in inside the source ("Origin UI: Accordion particles"). */
  group: string;
  /** The caption's name (what the person reads first). */
  name: string;
  /** The caption's registry label (`@coss/meter`, `tremor/bar-chart`, `elements-composer`, …). */
  label: string;
  /** "" when drawn and readable; otherwise why not (off screen, hidden, covered, no specimen, …). */
  problem: string;
}

export const SOURCE_TITLES = { origin: "Origin UI", kibo: "Kibo UI", tremor: "Tremor", assistant: "assistant-ui" } as const;
export type SourceId = keyof typeof SOURCE_TITLES;

/** Open the gallery for a preset at its URL (U1 AC 9 + decision 20). The caller waits for data-sink (./sink.ts). */
export async function openGallery(page: Page, preset: "neutral" | "rawblock" | "voicebox") {
  await page.goto(`/?bundle=${preset}&view=registries`);
}

/**
 * Every figure of one source's group in one pane, in order, each brought on screen and read. A figure still waiting
 * for its slot (no caption yet) is skipped: after data-sink="complete" there is none.
 */
export async function readSource(page: Page, mode: PaneMode, source: SourceId): Promise<Figure[]> {
  const title = SOURCE_TITLES[source];
  return page.evaluate(
    async ([m, groupName]) => {
      const pane = document.querySelector(`[data-foundry-theme][data-mode="${m}"][data-sink]`);
      if (!pane) throw new Error(`no ${m} preview pane`);
      const group = Array.from(pane.querySelectorAll('[role="group"]')).find((g) => g.getAttribute("aria-label") === `${groupName} items`);
      if (!group) return [{ group: "", name: "", label: "", problem: `no group "${groupName} items" in the ${m} pane` }];
      const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));
      const scroller = (el: Element): Element => {
        for (let e = el.parentElement; e; e = e.parentElement) {
          const cs = getComputedStyle(e);
          if (/(auto|scroll)/.test(cs.overflowY) && e.scrollHeight > e.clientHeight) return e;
        }
        return document.scrollingElement ?? document.documentElement;
      };
      const read = (fig: Element): string => {
        const code = fig.querySelector("figcaption code");
        if (!code) return "no caption label";
        const r = code.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return "caption has no box";
        const sc = scroller(fig).getBoundingClientRect();
        const top = Math.max(sc.top, 0), bottom = Math.min(sc.bottom, window.innerHeight);
        const left = Math.max(sc.left, 0), right = Math.min(sc.right, window.innerWidth);
        if (r.bottom <= top || r.top >= bottom || r.right <= left || r.left >= right) return `caption off screen (top ${Math.round(r.top)}, view ${Math.round(top)}-${Math.round(bottom)})`;
        const c = code as HTMLElement & { checkVisibility?: (o: object) => boolean };
        if (c.checkVisibility && !c.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true })) return "caption hidden";
        const x = Math.min(Math.max(r.left + Math.min(r.width / 2, 24), left + 1), right - 1);
        const y = Math.min(Math.max(r.top + r.height / 2, top + 1), bottom - 1);
        const hit = document.elementFromPoint(x, y);
        if (!hit || !fig.contains(hit)) return `caption covered by <${hit?.tagName.toLowerCase() ?? "nothing"} class="${String((hit as HTMLElement | null)?.className ?? "").slice(0, 60)}">`;
        const spec = fig.querySelector(".fks-reg-item__specimen") ?? fig.lastElementChild;
        if (!spec || spec === fig.querySelector("figcaption")) return "no specimen";
        const sr = spec.getBoundingClientRect();
        if (sr.width === 0 || sr.height === 0) return "specimen has no box";
        if (spec.childElementCount === 0 && !(spec.textContent ?? "").trim()) return "specimen is empty";
        return "";
      };
      const out: { group: string; name: string; label: string; problem: string }[] = [];
      for (const fig of Array.from(group.querySelectorAll("figure"))) {
        const code = fig.querySelector("figcaption code");
        if (!code) continue; // a place still waiting for its slot carries no caption; data-sink=complete means none is left
        let problem = "";
        for (let k = 0; k < 5; k++) {
          code.scrollIntoView({ block: "center", inline: "nearest" });
          await frame();
          await frame();
          problem = read(fig);
          if (!problem) break;
        }
        const sub = fig.parentElement?.closest('[role="group"]');
        out.push({
          group: sub && sub !== group ? (sub.getAttribute("aria-label") ?? "") : "",
          name: (fig.querySelector("figcaption .fks-swatch__label")?.textContent ?? fig.querySelector("figcaption")?.firstElementChild?.textContent ?? "").trim(),
          label: (code.textContent ?? "").trim(),
          problem,
        });
      }
      return out;
    },
    [mode, title] as const,
  );
}

/**
 * Compare what one pane shows against the expected labels, name by name: each expected label must be on a figure that
 * is drawn and readable. Returns failure lines (empty = every name seen), each naming the label.
 */
export function compareByName(figs: Figure[], expected: { key: string; matches: (f: Figure) => boolean }[], where: string): string[] {
  const bad: string[] = [];
  for (const e of expected) {
    const hits = figs.filter(e.matches);
    if (!hits.length) bad.push(`${where}: ${e.key} — not in the gallery`);
    else if (!hits.some((h) => !h.problem)) bad.push(`${where}: ${e.key} — ${hits.map((h) => h.problem).join("; ")}`);
  }
  return bad;
}
