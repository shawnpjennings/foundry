// U4 (foundry-19l) CODE PASS — "passes" (ACCEPTANCE § U4). The line names no file, so T0 locked none
// (e2e/helpers/CONTRACT.md § Walks for GUI beads); this is the builder's, next to the code. Covers the drawer's
// pure parts: each tab's text is the engine's export for the bundle (AC 1, 2), the Install and Registry tabs
// (W-U4: one item per catalog component and an install line), the unset note's condition and words (AC 6), and
// the Download bundle zip — exactly the export set plus design/registry/**, readable back entry by entry (AC 4).
// Copy, the 500 ms CSS update and the note on screen are browser behaviour: the locked specs
// e2e/specs/foundry-19l-get-code.spec.ts and foundry-19l-walk.spec.ts.
import { describe, expect, test } from "bun:test";
import { catalog } from "@foundry/catalog";
import {
  EXPORT_PATHS, PRESET_NAMES, exportDesignMd, exportFiles, exportRegistry, installCommands, installList, presets, type Bundle,
} from "@foundry/engine";
import { CODE_TABS, REGISTRY_OVERVIEW, UNSET_NOTE, bundleFiles, darkUnset, once, registryFiles, registryOverview, tabText } from "./code-tabs";
import { crc32, zipFiles } from "./zip";

const TAB_FILES: Record<string, string> = {
  designmd: "design/DESIGN.md",
  css: "design/theme.css",
  tailwind: "design/tailwind.css",
  tokens: "design/tokens.json",
  handoff: "design/HANDOFF.md",
};

/** Read a zip back: every entry's name, method, CRC and bytes, from the central directory and local headers. */
function readZip(buf: Uint8Array): { name: string; method: number; crc: number; data: Uint8Array }[] {
  const v = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let eocd = -1;
  for (let i = buf.length - 22; i >= 0; i--) if (v.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error("no end-of-central-directory record");
  const count = v.getUint16(eocd + 10, true);
  const cdSize = v.getUint32(eocd + 12, true);
  let p = v.getUint32(eocd + 16, true);
  expect(p + cdSize).toBe(eocd);
  const dec = new TextDecoder();
  const out = [];
  for (let n = 0; n < count; n++) {
    expect(v.getUint32(p, true)).toBe(0x02014b50);
    const method = v.getUint16(p + 10, true);
    const crc = v.getUint32(p + 16, true);
    const size = v.getUint32(p + 20, true);
    const nameLen = v.getUint16(p + 28, true), extra = v.getUint16(p + 30, true), comment = v.getUint16(p + 32, true);
    const local = v.getUint32(p + 42, true);
    const name = dec.decode(buf.subarray(p + 46, p + 46 + nameLen));
    expect(v.getUint32(local, true)).toBe(0x04034b50);
    const lName = v.getUint16(local + 26, true), lExtra = v.getUint16(local + 28, true);
    expect(dec.decode(buf.subarray(local + 30, local + 30 + lName))).toBe(name);
    const start = local + 30 + lName + lExtra;
    out.push({ name, method, crc, data: buf.subarray(start, start + size) });
    p += 46 + nameLen + extra + comment;
  }
  return out;
}

describe("U4 foundry-19l — the Get Code drawer's content", () => {
  test("AC 1: seven tabs, in the G1 render's order, with the contract's ids", () => {
    expect(CODE_TABS.map((t) => t.id)).toEqual(["designmd", "css", "tailwind", "tokens", "handoff", "install", "registry"]);
    expect(CODE_TABS.map((t) => t.label)).toEqual(["DESIGN.md", "theme.css", "Tailwind", "tokens.json", "HANDOFF.md", "Install", "Registry"]);
  });

  test("AC 2: every file tab is the engine's export of that file for the bundle (DESIGN.md = exportDesignMd)", () => {
    for (const p of PRESET_NAMES) {
      const b = presets[p];
      const files = exportFiles(b);
      const reg = once(() => exportRegistry(b));
      expect(tabText("designmd", b, reg)).toBe(exportDesignMd(b));
      for (const [tab, path] of Object.entries(TAB_FILES)) expect({ p, tab, same: tabText(tab as never, b, reg) === files[path] }).toEqual({ p, tab, same: true });
    }
  });

  test("an edit reaches the tabs: the CSS tab follows the bundle's values", () => {
    const b = presets.rawblock;
    const edited: Bundle = { ...b, modes: { ...b.modes, light: { ...b.modes.light, roles: { ...b.modes.light.roles, background: "#123456" } } } };
    const reg = once(() => exportRegistry(edited));
    expect(tabText("css", edited, reg)).toContain("--background: #123456");
    expect(tabText("css", b, once(() => exportRegistry(b)))).not.toContain("#123456");
  });

  test("Install tab: the install list, one `npx shadcn add` per catalog component from design/registry/, then @iconify/react (E4 AC 5)", () => {
    for (const p of PRESET_NAMES) {
      const b = presets[p];
      const text = tabText("install", b, once(() => exportRegistry(b)));
      expect(text).toBe(installList(b));
      const adds = text.split("\n").filter((l) => /^npx shadcn@[\w.-]+ add /.test(l));
      expect(adds.length).toBe(catalog.length);
      for (const c of catalog) expect(adds).toContain(`npx shadcn@4.21.0 add ./design/registry/${c.name}.json`);
      expect(text.split("\n")).toContain("npm install @iconify/react");
      expect(text).toContain(`/r/${p}/button.json`);
      // HANDOFF.md § 3 carries the same commands
      const handoff = exportFiles(b)["design/HANDOFF.md"]!;
      for (const l of installCommands()) expect(handoff.split("\n")).toContain(l);
    }
  });

  test("Registry tab: one row per catalog component, the theme and the proof page, and an install line (W-U4); any file on request", () => {
    for (const p of PRESET_NAMES) {
      const b = presets[p];
      const files = exportRegistry(b);
      const text = tabText("registry", b, () => files);
      expect(text).toBe(registryOverview(b, files));
      const rows = text.split("\n").map((l) => l.split(/\s+/)[0]);
      for (const c of catalog) expect({ p, row: c.name, listed: rows.includes(c.name) }).toEqual({ p, row: c.name, listed: true });
      expect(rows).toContain("theme");
      expect(rows).toContain("foundry-proof");
      expect(text).toMatch(/^npx shadcn@4\.21\.0 add \.\/design\/registry\/button\.json$/m);
      expect(text).toContain(`http://localhost:5190/r/${p}/button.json`);
      expect(registryFiles(files)[0]).toBe("design/registry/registry.json");
      expect(registryFiles(files).sort()).toEqual(Object.keys(files).sort());
      expect(tabText("registry", b, () => files, "design/registry/button.json")).toBe(files["design/registry/button.json"]!);
      expect(tabText("registry", b, () => files, REGISTRY_OVERVIEW)).toBe(text);
    }
  });

  test("the registry export runs once per bundle, and only when asked", () => {
    let calls = 0;
    const reg = once(() => {
      calls++;
      return exportRegistry(presets.voicebox);
    });
    for (const tab of ["designmd", "css", "tailwind", "tokens", "handoff", "install"] as const) tabText(tab, presets.voicebox, reg);
    expect(calls).toBe(0);
    tabText("registry", presets.voicebox, reg);
    tabText("registry", presets.voicebox, reg, "design/registry/card.json");
    expect(calls).toBe(1);
  });

  test("AC 6: the unset note shows while dark is unset (RawBlock, VoiceBox), not for Neutral; its words; no dark block in theme.css", () => {
    expect(UNSET_NOTE).toBe("dark is unset and not exported; use --include-unset");
    expect(darkUnset(presets.rawblock)).toBe(true);
    expect(darkUnset(presets.voicebox)).toBe(true);
    expect(darkUnset(presets.neutral)).toBe(false);
    for (const p of ["rawblock", "voicebox"] as const) {
      const css = tabText("css", presets[p], once(() => exportRegistry(presets[p])));
      expect(css).not.toMatch(/\.dark\b/);
      expect(css).not.toMatch(/\[data-mode=["']?dark/);
    }
    expect(tabText("css", presets.neutral, once(() => exportRegistry(presets.neutral)))).toMatch(/\.dark\b/);
  });
});

describe("U4 foundry-19l — Download bundle (AC 4)", () => {
  test("crc32 is the zip CRC-32", () => {
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926);
    expect(crc32(new Uint8Array())).toBe(0);
  });

  test("the zip holds exactly the export set plus design/registry/**, byte for byte, stored with valid CRCs", () => {
    for (const p of PRESET_NAMES) {
      const files = bundleFiles(presets[p]);
      const registry = Object.keys(exportRegistry(presets[p]));
      expect(Object.keys(files).sort()).toEqual([...EXPORT_PATHS, ...registry].sort());
      const entries = readZip(zipFiles(files, new Date(2026, 8, 30, 12, 0, 0)));
      const names = entries.map((e) => e.name);
      expect(names).toEqual(Object.keys(files));
      expect(names.filter((n) => !n.startsWith("design/registry/")).sort()).toEqual([...EXPORT_PATHS].sort());
      expect(names).toContain("design/registry/registry.json");
      expect(names.some((n) => n.endsWith("/"))).toBe(false);
      const dec = new TextDecoder();
      for (const e of entries) {
        expect(e.method).toBe(0);
        expect(e.crc).toBe(crc32(e.data));
        expect({ name: e.name, same: dec.decode(e.data) === files[e.name] }).toEqual({ name: e.name, same: true });
      }
    }
  });

  test("UTF-8 names and bytes survive; an empty archive is valid", () => {
    const entries = readZip(zipFiles({ "design/Ünïcode — name.md": "é ✓", "bin.dat": new Uint8Array([0, 255, 1]) }));
    expect(entries.map((e) => e.name)).toEqual(["design/Ünïcode — name.md", "bin.dat"]);
    expect(new TextDecoder().decode(entries[0]!.data)).toBe("é ✓");
    expect([...entries[1]!.data]).toEqual([0, 255, 1]);
    expect(readZip(zipFiles({}))).toEqual([]);
  });
});
