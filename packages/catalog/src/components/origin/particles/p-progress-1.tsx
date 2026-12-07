"use client";

// Origin UI (coss ui) particle p-progress-1 — @coss/p-progress-1 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PProgress1`: the proof page imports it by
// name) only.
import { useEffect, useState } from "react";
import { Progress } from "@foundry/catalog/components/origin/progress";

export default function Particle() {
  const [value, setValue] = useState(20);

  useEffect(() => {
    const interval = setInterval(() => {
      setValue((current) =>
        Math.min(100, Math.round(current + Math.random() * 25)),
      );
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return <Progress value={value} />;
}

export { Particle as PProgress1 };
