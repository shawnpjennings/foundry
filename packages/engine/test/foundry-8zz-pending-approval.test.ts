// foundry-8zz — the exported proof block has an approval card still waiting for an answer (CODE PASS).
// Codifies the acceptance criteria of foundry-8zz:
//   CODE PASS — id-named test: the exported proof block contains a pending approval card with Deny and Allow once buttons.
// The ApprovalCard (components/assistant-ui/elements/approval-card.tsx, as exported) draws Deny only when it is given
// `onDeny`, and Allow once only when it is given `onAllowOnce`, and only in state "request". So "a pending approval card
// with Deny and Allow once buttons" in the proof block (exportRegistry → design/registry/foundry-proof.json, its
// components/foundry-proof.tsx) is an <ApprovalCard> whose state is "request" (written so, or a useState that starts
// at "request") and that is given both onDeny and onAllowOnce, and is rendered where the page shows it at load: in
// the proof's own sections, not only as a tool call the thread draws after a run. Each preset's export is read. The
// BROWSER half is e2e/specs/foundry-8zz-approval-buttons.spec.ts (W-export, played on the scratch page).
// Written 2026-10-04.
import { describe, expect, test } from "bun:test";
import { PRESETS, engine } from "./helpers/engine.ts";

const proofSource = (preset: string) => {
  const files = engine.exportRegistry(engine.presets[preset]) as Record<string, string>;
  const item = JSON.parse(files["design/registry/foundry-proof.json"]!);
  return (item.files as { path: string; content?: string }[]).find((f) => /foundry-proof\.tsx$/.test(f.path))?.content ?? "";
};

/** The props text of the JSX element that starts at `at` (just after its name): up to its `>` outside braces and quotes. */
function propsAt(src: string, at: number): string {
  let depth = 0;
  let quote = "";
  for (let i = at; i < src.length; i++) {
    const c = src[i]!;
    if (quote) { if (c === quote && src[i - 1] !== "\\") quote = ""; continue; }
    if (c === '"' || c === "'" || c === "`") quote = c;
    else if (c === "{") depth++;
    else if (c === "}") depth--;
    else if (c === ">" && depth === 0) return src.slice(at, src[i - 1] === "/" ? i - 1 : i);
  }
  return src.slice(at);
}
/** Every <ApprovalCard …> element in the source, its props text and where it starts. */
const cards = (src: string) => [...src.matchAll(/<ApprovalCard\b/g)].map((m) => ({ at: m.index!, props: propsAt(src, m.index! + m[0].length) }));

/** Whether a card's state is "request": literally, or a `state` from useState("request"). */
const pending = (props: string, src: string) =>
  /\bstate=(?:"request"|\{\s*"request"\s*\})/.test(props) ||
  (/\bstate=\{\s*state\s*\}/.test(props) && /useState<[^>]*>\(\s*"request"\s*\)|useState\(\s*"request"\s*\)/.test(src));

describe("foundry-8zz CODE PASS — a pending approval card in the proof block", () => {
  for (const p of PRESETS) {
    test(`${p}: the proof block renders an ApprovalCard in state "request" with onDeny and onAllowOnce, in the page's own sections`, () => {
      const src = proofSource(p);
      expect(src.length, "foundry-proof.tsx in the export").toBeGreaterThan(1000);
      const all = cards(src);
      expect(all.length, "ApprovalCard elements in the proof block").toBeGreaterThan(0);
      const answerable = all.filter((c) => pending(c.props, src) && /\bonDeny=/.test(c.props) && /\bonAllowOnce=/.test(c.props));
      expect(answerable.length, `pending cards with both answers: ${answerable.length} of ${all.length}`).toBeGreaterThan(0);
      // Rendered at load: a card written inside a <Section> of the page, or inside a component the page's sections render
      // at load, directly or through what refers to it (e.g. the thread's tool UI `tools={{ run_command: … }}`, when a
      // message the thread starts with calls that tool).
      const sections = [...src.matchAll(/<Section\b[\s\S]*?<\/Section>/g)].map((m) => ({ from: m.index!, to: m.index! + m[0].length, text: m[0] }));
      const owner = (at: number) => [...src.slice(0, at).matchAll(/(?:function|const) (\w+)\b/g)].at(-1)?.[1];
      /** Whether `name` is reached from the sections: named there, or named by a declaration that is (three steps at most). */
      const reached = (name: string, depth = 0): boolean => {
        if (sections.some((x) => new RegExp(`\\b${name}\\b`).test(x.text))) return true;
        if (depth >= 3) return false;
        const users = [...src.matchAll(new RegExp(`(?:function|const) (\\w+)\\b[^\\n]*\\b${name}\\b`, "g"))].map((m) => m[1]!).filter((u) => u !== name);
        return users.some((u) => reached(u, depth + 1));
      };
      const shown = answerable.filter((c) => sections.some((x) => c.at > x.from && c.at < x.to) || (owner(c.at) !== undefined && reached(owner(c.at)!)));
      expect(shown.length, `a pending, answerable approval card is drawn by the page at load (pending cards are in: ${answerable.map((c) => owner(c.at) ?? "the page").join(", ")})`).toBeGreaterThan(0);
      // A tool UI is drawn only for a tool call: the thread it serves must start with a call of that tool.
      for (const c of shown.filter((x) => !sections.some((y) => x.at > y.from && x.at < y.to))) {
        const tool = [...src.matchAll(/tools=\{\{\s*(\w+):\s*(\w+)/g)].find((m) => reached(m[2]!) && new RegExp(`\\b${owner(c.at)}\\b`).test(src.slice(src.indexOf(`const ${m[2]}`), src.indexOf(`const ${m[2]}`) + 400)));
        if (tool) expect(new RegExp(`initial=\\{[^\\n]*"${tool[1]}"`).test(src), `the thread starts with a ${tool[1]} call`).toBe(true);
      }
    });
  }
});
