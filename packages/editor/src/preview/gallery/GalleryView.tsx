// What a pane shows in the Registries view (decision 20, foundry-6as): the gallery, loaded when the view first opens
// (./RegistriesGallery.tsx brings every registry's specimens and libraries, which the sink's first paint never needs).
// Both panes read the loaded module from one store, so they show the gallery in the same commit; until then each says
// what is coming, and the panes' data-sink holds "loading" (../sections/later.tsx holdSink) until the gallery's places
// have queued.
import { useCallback, useEffect, useRef, useSyncExternalStore, type ComponentType } from "react";
import { holdSink } from "../sections/later";

type Gallery = ComponentType<{ onMounted?: () => void }>;

let loaded: Gallery | null = null;
let failed: string | null = null;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};
/** The loaded gallery, or why it did not load (a string), or null while it loads. */
const snapshot = (): Gallery | string | null => loaded ?? failed;

function load() {
  loading ??= import("./RegistriesGallery").then(
    (m) => {
      loaded = m.RegistriesGallery as Gallery;
      for (const fn of [...listeners]) fn();
    },
    (e: unknown) => {
      failed = e instanceof Error ? e.message : String(e);
      for (const fn of [...listeners]) fn();
    },
  );
}

export function GalleryView({ onReady }: { onReady?: () => void }) {
  const got = useSyncExternalStore(subscribe, snapshot, snapshot);
  const Loaded = typeof got === "function" ? got : null;
  const error = typeof got === "string" ? got : null;
  const release = useRef<(() => void) | null>(null);
  useEffect(() => {
    // Hold "loading" only while the module is still on its way: once loaded, the gallery's places queue in the same
    // commit that shows it (its mount effect runs before this one).
    if (snapshot() === null && !release.current) release.current = holdSink();
    load();
    return () => {
      release.current?.();
      release.current = null;
    };
  }, []);
  useEffect(() => {
    if (!error) return;
    release.current?.();
    release.current = null;
  }, [error]);
  // Called from the gallery's mount effect, after its places have queued their slots.
  const mounted = useCallback(() => {
    release.current?.();
    release.current = null;
    onReady?.();
  }, [onReady]);
  if (error) return <p className="fks-hint">The Registries gallery did not load: {error}</p>;
  if (!Loaded) return <p className="fks-hint fgl-opening">Opening the Registries gallery…</p>;
  return <Loaded onMounted={mounted} />;
}
