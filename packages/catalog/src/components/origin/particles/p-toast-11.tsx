"use client";

// Origin UI (coss ui) particle p-toast-11 — @coss/p-toast-11 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PToast11`: the proof page imports it by name)
// only.
import { Button } from "@foundry/catalog/components/origin/button";
import { toastManager } from "@foundry/catalog/components/origin/toast";

const ERROR_TOAST_ID = "coss-demo-error-upsert";

export default function Particle() {
  return (
    <Button
      onClick={() => {
        toastManager.add({
          description:
            "Repeated clicks update this toast; errors use a shake animation.",
          id: ERROR_TOAST_ID,
          title: "Something went wrong",
          type: "error",
        });
      }}
      variant="outline"
    >
      One Error Toast
    </Button>
  );
}

export { Particle as PToast11 };
