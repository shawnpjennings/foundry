// U1 (foundry-qmm) CODE PASS — "bun test passes" (ACCEPTANCE § U1). The line names no file, so T0 locked
// none (e2e/helpers/CONTRACT.md); this is the builder's, next to the code. Covers the shell's pure parts:
// the studio URL (AC 9), opening a *.foundry.json (AC 9), the chrome's light/dark persistence (AC 8)
// and the footer's contrast summary (W-U1). "Chrome CSS uses only --fc-* variables" is checked on the
// live page by the locked spec (foundry-qmm-shell, CODE PASS test).
import { describe, expect, test } from "bun:test";
import { presets } from "@foundry/engine";
import { isAbsolutePath, parseStudioParams } from "../preview/params";
import { checkBundleJson, fetchBundleFile } from "./bundle-file";
import { CHROME_STORAGE_KEY, loadChromeMode, saveChromeMode } from "./chrome-mode";
import { contrastSummary, ratioOf } from "./contrast";

describe("the studio URL (U1 AC 9)", () => {
  test("?bundle= names a preset, any case", () => {
    expect(parseStudioParams("?bundle=rawblock").preset).toBe("rawblock");
    expect(parseStudioParams("?bundle=VoiceBox").bundle).toBe(presets.voicebox);
    expect(parseStudioParams("").preset).toBe("neutral");
    expect(parseStudioParams("?bundle=rawblock").notice).toBeUndefined();
  });

  test("?bundle=/abs/path/x.foundry.json is a file to open; Neutral meanwhile", () => {
    const p = parseStudioParams(`?bundle=${encodeURIComponent("/tmp/a b/x.foundry.json")}`);
    expect(p.file).toBe("/tmp/a b/x.foundry.json");
    expect(p.preset).toBe("neutral");
    expect(p.notice).toBeUndefined();
    expect(isAbsolutePath("C:\\bundles\\x.foundry.json")).toBe(true);
    expect(isAbsolutePath("bundles/x.foundry.json")).toBe(false);
  });

  test("a bad value falls back to Neutral with a notice", () => {
    const bad = parseStudioParams("?bundle=no-such-bundle");
    expect(bad.preset).toBe("neutral");
    expect(bad.notice).toContain("no-such-bundle");
    const rel = parseStudioParams("?bundle=x.foundry.json");
    expect(rel.file).toBeUndefined();
    expect(rel.notice).toContain("absolute");
  });

  test("?mode= picks the editing mode: light, dark or both", () => {
    expect(parseStudioParams("?mode=dark").mode).toBe("dark");
    expect(parseStudioParams("?mode=both").mode).toBe("both");
    expect(parseStudioParams("").mode).toBe("light");
    const bad = parseStudioParams("?mode=sepia");
    expect(bad.mode).toBe("light");
    expect(bad.notice).toContain("sepia");
  });
});

describe("opening a *.foundry.json (U1 AC 9)", () => {
  const json = (body: unknown) => (async () => new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json" } })) as unknown as typeof fetch;

  test("a bundle the server returns is validated and opened", async () => {
    const b = JSON.parse(JSON.stringify(presets.voicebox));
    b.name = "Temp Bundle";
    const r = await fetchBundleFile("/tmp/x.foundry.json", json({ bundle: b }));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.bundle.name).toBe("Temp Bundle");
  });

  test("a missing file, a non-bundle or no server is a notice, not a crash", async () => {
    const missing = await fetchBundleFile("/tmp/nope.foundry.json", json({ error: "No file at /tmp/nope.foundry.json. Showing Neutral." }));
    expect(missing).toEqual({ ok: false, reason: "No file at /tmp/nope.foundry.json. Showing Neutral." });
    const notBundle = await fetchBundleFile("/tmp/x.foundry.json", json({ bundle: { name: "x" } }));
    expect(notBundle.ok).toBe(false);
    if (!notBundle.ok) expect(notBundle.reason).toContain("not a Foundry bundle");
    const down = await fetchBundleFile("/tmp/x.foundry.json", (async () => {
      throw new Error("offline");
    }) as unknown as typeof fetch);
    expect(down.ok).toBe(false);
  });

  test("checkBundleJson names what is missing", () => {
    const b = JSON.parse(JSON.stringify(presets.neutral));
    delete b.modes.dark.roles.primary;
    const r = checkBundleJson(b, "/x.foundry.json");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toContain("dark.primary");
    expect(checkBundleJson(presets.rawblock, "/x.foundry.json").ok).toBe(true);
  });
});

describe("chrome light/dark persists (U1 AC 8)", () => {
  const memory = () => {
    const data = new Map<string, string>();
    return { data, getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
  };

  test("saved dark comes back dark; anything else is light", () => {
    const m = memory();
    expect(loadChromeMode(m)).toBe("light");
    expect(saveChromeMode("dark", m)).toBe(true);
    expect(m.data.get(CHROME_STORAGE_KEY)).toBe("dark");
    expect(loadChromeMode(m)).toBe("dark");
    m.data.set(CHROME_STORAGE_KEY, "purple");
    expect(loadChromeMode(m)).toBe("light");
  });

  test("storage that refuses is survived", () => {
    const refuse = { getItem: () => { throw new Error("denied"); }, setItem: () => { throw new Error("denied"); } };
    expect(loadChromeMode(refuse)).toBe("light");
    expect(saveChromeMode("dark", refuse)).toBe(false);
    expect(loadChromeMode(null)).toBe("light");
    expect(saveChromeMode("dark", null)).toBe(false);
  });
});

describe("the footer's contrast summary (W-U1)", () => {
  test("WCAG ratios: black on white is 21, a colour on itself 1", () => {
    const black = { r: 0, g: 0, b: 0, a: 1 };
    const white = { r: 1, g: 1, b: 1, a: 1 };
    expect(ratioOf(black, white)).toBeCloseTo(21, 5);
    expect(ratioOf(white, white)).toBe(1);
  });

  test("counts failing pairs per designed mode; an unset mode is skipped", () => {
    // E5 replaced the provisional count (U6): the number is failing colour pairs, so RawBlock's destructive
    // button (a state painting white on #FF0000, the role pair's own colours) counts once: 3, as W-U6 reads.
    const rb = contrastSummary(presets.rawblock);
    expect(rb.skipped).toEqual(["dark"]);
    expect(rb.pairs.every((p) => p.mode === "light")).toBe(true);
    expect(rb.failingRows).toBe(rb.pairs.filter((p) => !p.pass).length);
    expect(rb.failing).toBe(3);
    expect(rb.failingRows).toBe(4);
    const n = contrastSummary(presets.neutral);
    expect(n.skipped).toEqual([]);
    expect(n.checked).toBeGreaterThan(20);
    // Editing a text colour to the canvas colour fails that pair.
    const b = JSON.parse(JSON.stringify(presets.neutral));
    b.modes.light.roles.foreground = b.modes.light.roles.background;
    expect(contrastSummary(b).failing).toBeGreaterThan(n.failing);
  });
});
