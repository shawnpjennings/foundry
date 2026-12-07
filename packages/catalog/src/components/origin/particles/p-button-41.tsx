"use client";

// Origin UI (coss ui) particle p-button-41 — @coss/p-button-41 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PButton41`: the proof page imports it by
// name) only.
import { useState } from "react";
import { Button } from "@foundry/catalog/components/origin/button";

export default function Particle() {
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = () => {
    setIsLoading(true);

    window.setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  };

  return (
    <Button loading={isLoading} onClick={handleClick}>
      Submit
    </Button>
  );
}

export { Particle as PButton41 };
