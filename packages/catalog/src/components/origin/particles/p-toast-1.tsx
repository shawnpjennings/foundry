"use client";

// Origin UI (coss ui) particle p-toast-1 — @coss/p-toast-1 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PToast1`: the proof page imports it by name)
// only.
import { Button } from "@foundry/catalog/components/origin/button";
import { toastManager } from "@foundry/catalog/components/origin/toast";

export default function Particle() {
  return (
    <Button
      onClick={() => {
        toastManager.add({
          description: "Monday, January 3rd at 6:00pm",
          title: "Event has been created",
        });
      }}
      variant="outline"
    >
      Default Toast
    </Button>
  );
}

export { Particle as PToast1 };
