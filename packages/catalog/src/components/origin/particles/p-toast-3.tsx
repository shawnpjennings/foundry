"use client";

// Origin UI (coss ui) particle p-toast-3 — @coss/p-toast-3 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PToast3`: the proof page imports it by name)
// only.
import { Button } from "@foundry/catalog/components/origin/button";
import { toastManager } from "@foundry/catalog/components/origin/toast";

export default function Particle() {
  return (
    <Button
      onClick={() => {
        toastManager.add({
          description: "Please wait while we process your request.",
          title: "Loading…",
          type: "loading",
        });
      }}
      variant="outline"
    >
      Loading Toast
    </Button>
  );
}

export { Particle as PToast3 };
