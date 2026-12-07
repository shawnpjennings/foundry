"use client";

// Origin UI (coss ui) particle p-toast-10 — @coss/p-toast-10 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PToast10`: the proof page imports it by name)
// only.
import { Button } from "@foundry/catalog/components/origin/button";
import { toastManager } from "@foundry/catalog/components/origin/toast";

const DEDUP_ID = "coss-demo-dedup-toast";

export default function Particle() {
  return (
    <Button
      onClick={() => {
        toastManager.add({
          description:
            "Repeated clicks update this toast instead of stacking another.",
          id: DEDUP_ID,
          title: "Saved",
          type: "success",
        });
      }}
      variant="outline"
    >
      One Success Toast
    </Button>
  );
}

export { Particle as PToast10 };
