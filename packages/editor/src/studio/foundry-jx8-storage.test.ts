// U5 (foundry-jx8) CODE PASS: "bun test for the FoundryStorage local adapter" (the acceptance spec § U5).
// The builder's unit tests beside the code (CONTRACT.md § Walks for GUI beads: no locked unit file for this line).
// The adapter over a Web Storage-shaped store; the library over the adapter (reload survival, ids, rename, remove);
// the store actions U5 adds (draft on open, revert, rename).
import { describe, expect, test } from "bun:test";
import { presets, type Bundle } from "@foundry/engine";
import { createLibrary, uniqueName } from "./library";
import { STORAGE_PREFIX, localFoundryStorage, memoryStore, type KeyValueStore } from "./storage";
import { editorReducer, isDirty, openState, sourceKey } from "./store";

const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));
const edited = (b: Bundle, bg: string): Bundle => {
  const c = clone(b);
  c.modes.light.roles.background = bg;
  return c;
};

describe("FoundryStorage local adapter", () => {
  test("library entries round-trip through the store, in order, under <prefix>:library", () => {
    const kv = memoryStore();
    const a = localFoundryStorage(kv);
    a.saveLibrary([{ id: "b1", bundle: presets.rawblock }, { id: "b2", bundle: presets.voicebox }]);
    expect(kv.getItem(`${STORAGE_PREFIX}:library`)).not.toBeNull();
    const b = localFoundryStorage(kv); // a new page load over the same browser storage
    expect(b.loadLibrary().map((e) => [e.id, e.bundle.name])).toEqual([["b1", "RawBlock"], ["b2", "VoiceBox"]]);
    expect(b.loadLibrary()[0]!.bundle).toEqual(presets.rawblock);
  });

  test("drafts are per source id; null removes one", () => {
    const kv = memoryStore();
    const s = localFoundryStorage(kv);
    s.saveDraft("preset:rawblock", { bundle: edited(presets.rawblock, "#123456"), editing: "light" });
    s.saveDraft("lib:b3", { bundle: presets.neutral });
    expect(s.loadDraft("preset:rawblock")?.bundle.modes.light.roles.background).toBe("#123456");
    expect(s.loadDraft("preset:rawblock")?.editing).toBe("light");
    expect(s.loadDraft("lib:b3")?.editing).toBeUndefined();
    expect(s.loadDraft("preset:voicebox")).toBeNull();
    s.saveDraft("preset:rawblock", null);
    expect(s.loadDraft("preset:rawblock")).toBeNull();
    expect(kv.getItem(`${STORAGE_PREFIX}:draft:preset:rawblock`)).toBeNull();
  });

  test("the session remembers the open bundle and editing mode", () => {
    const s = localFoundryStorage(memoryStore());
    expect(s.loadSession()).toBeNull();
    s.saveSession({ current: "lib:b2", editing: "both" });
    expect(s.loadSession()).toEqual({ current: "lib:b2", editing: "both" });
    s.saveSession({ current: "preset:neutral", editing: "sideways" as never });
    expect(s.loadSession()).toEqual({ current: "preset:neutral" });
  });

  test("corrupt or foreign data reads as absent, never half-read", () => {
    const kv = memoryStore();
    const s = localFoundryStorage(kv);
    kv.setItem(`${STORAGE_PREFIX}:library`, "{not json");
    expect(s.loadLibrary()).toEqual([]);
    kv.setItem(`${STORAGE_PREFIX}:library`, JSON.stringify([
      { id: "b1", bundle: presets.rawblock },
      { id: "b2", bundle: { name: "half a bundle" } }, // does not validate: dropped
      { id: "b1", bundle: presets.voicebox }, // duplicate id: dropped
      { bundle: presets.neutral }, // no id: dropped
    ]));
    expect(s.loadLibrary().map((e) => e.id)).toEqual(["b1"]);
    kv.setItem(`${STORAGE_PREFIX}:draft:x`, JSON.stringify({ bundle: { name: "nope" } }));
    expect(s.loadDraft("x")).toBeNull();
    kv.setItem(`${STORAGE_PREFIX}:session`, JSON.stringify({ current: 42 }));
    expect(s.loadSession()).toBeNull();
  });

  test("a failing write (quota, private mode) is reported, not thrown", () => {
    const errors: string[] = [];
    const full: KeyValueStore = { getItem: () => null, setItem: () => { throw new Error("QuotaExceededError"); }, removeItem: () => {} };
    const s = localFoundryStorage(full, { onError: (m) => errors.push(m) });
    expect(() => s.saveLibrary([{ id: "b1", bundle: presets.neutral }])).not.toThrow();
    expect(errors.length).toBe(1);
    expect(errors[0]).toContain("QuotaExceededError");
  });

  test("prefixes keep two adapters apart", () => {
    const kv = memoryStore();
    localFoundryStorage(kv, { prefix: "a" }).saveSession({ current: "preset:neutral" });
    expect(localFoundryStorage(kv, { prefix: "b" }).loadSession()).toBeNull();
    expect(localFoundryStorage(kv, { prefix: "a" }).loadSession()).toEqual({ current: "preset:neutral" });
  });

  test("with no browser storage the adapter keeps memory for the page", () => {
    const s = localFoundryStorage(null);
    s.saveSession({ current: "preset:voicebox" });
    expect(s.loadSession()).toEqual({ current: "preset:voicebox" });
  });
});

describe("the library over the adapter (U5 AC 1, 4, 7)", () => {
  test("a library made again from the same storage has the same entries; ids continue after the highest", () => {
    const storage = localFoundryStorage(memoryStore());
    const one = createLibrary(storage);
    one.add({ ...presets.rawblock, name: "RawBlock copy" });
    one.add({ ...presets.neutral, name: "Neutral copy" });
    const two = createLibrary(storage); // reload
    expect(two.list().map((e) => [e.id, e.bundle.name])).toEqual([["b1", "RawBlock copy"], ["b2", "Neutral copy"]]);
    expect(two.add(presets.voicebox).id).toBe("b3");
  });

  test("rename and remove are written through; list() stays stable between changes", () => {
    const storage = localFoundryStorage(memoryStore());
    const lib = createLibrary(storage);
    const a = lib.add({ ...presets.neutral, name: "Neutral copy" });
    const b = lib.add({ ...presets.neutral, name: "Neutral copy (2)" });
    lib.rename(b.id, uniqueName("Velvet", lib.list().filter((e) => e.id !== b.id).map((e) => e.bundle.name)));
    lib.rename(a.id, uniqueName("Velvet", lib.list().filter((e) => e.id !== a.id).map((e) => e.bundle.name)));
    expect(createLibrary(storage).list().map((e) => e.bundle.name)).toEqual(["Velvet (2)", "Velvet"]);
    const snap = lib.list();
    expect(lib.list()).toBe(snap);
    lib.remove(a.id);
    expect(lib.list()).not.toBe(snap);
    expect(createLibrary(storage).list().map((e) => e.bundle.name)).toEqual(["Velvet"]);
    lib.remove("nope");
    expect(lib.list().length).toBe(1);
  });

  test("a rename keeps the bundle's keys in order (its *.foundry.json stays the same file but for the name)", () => {
    const lib = createLibrary();
    const e = lib.add(presets.rawblock);
    lib.rename(e.id, "Renamed");
    expect(Object.keys(lib.get(e.id)!.bundle)).toEqual(Object.keys(presets.rawblock));
  });
});

describe("store actions U5 adds", () => {
  test("open with a draft: the draft shows, the dirty flag is set, revert drops it", () => {
    const draft = edited(presets.rawblock, "#123456");
    const s = openState(presets.rawblock, { kind: "preset", preset: "rawblock" }, "light", draft);
    expect(isDirty(s)).toBe(true);
    expect(s.bundle.modes.light.roles.background).toBe("#123456");
    const r = editorReducer(s, { type: "revert" });
    expect(isDirty(r)).toBe(false);
    expect(r.bundle).toBe(presets.rawblock);
    expect(editorReducer(r, { type: "revert" })).toBe(r);
  });

  test("renamed changes the name in the baseline too: not an edit; other edits stay", () => {
    const s0 = openState({ ...presets.neutral, name: "Neutral copy" }, { kind: "library", id: "b1" });
    const s1 = editorReducer(s0, { type: "set", key: "background", value: "#123456" });
    const s2 = editorReducer(s1, { type: "renamed", name: "Velvet" });
    expect(s2.bundle.name).toBe("Velvet");
    expect(s2.base.name).toBe("Velvet");
    expect(isDirty(s2)).toBe(true);
    expect(isDirty(editorReducer(s0, { type: "renamed", name: "Velvet" }))).toBe(false);
  });

  test("sourceKey names each source the way the switcher and the drafts do", () => {
    expect(sourceKey({ kind: "preset", preset: "voicebox" })).toBe("preset:voicebox");
    expect(sourceKey({ kind: "library", id: "b7" })).toBe("lib:b7");
    expect(sourceKey({ kind: "file", path: "/tmp/x.foundry.json" })).toBe("file:/tmp/x.foundry.json");
  });

  test("rules are bundle data: replacing them is an edit", () => {
    const s0 = openState(presets.rawblock, { kind: "preset", preset: "rawblock" });
    const s1 = editorReducer(s0, { type: "rules", rules: [...presets.rawblock.rules, "Never center body text."] });
    expect(s1.bundle.rules.length).toBe(11);
    expect(isDirty(s1)).toBe(true);
    expect(isDirty(editorReducer(s1, { type: "rules", rules: [...presets.rawblock.rules] }))).toBe(false);
  });
});
