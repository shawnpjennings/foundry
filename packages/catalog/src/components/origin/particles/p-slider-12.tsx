"use client";

// Origin UI (coss ui) particle p-slider-12 — @coss/p-slider-12 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PSlider12`: the proof page imports it by
// name) only.
import { useState } from "react";
import {
  NumberField,
  NumberFieldGroup,
  NumberFieldInput,
} from "@foundry/catalog/components/origin/number-field";
import { Slider } from "@foundry/catalog/components/origin/slider";

const min = 0;
const max = 150;

export default function Particle() {
  const [value, setValue] = useState(25);

  return (
    <div className="flex items-center gap-4">
      <Slider
        aria-label="Slider with input"
        className="flex-1"
        max={max}
        min={min}
        onValueChange={(v) => setValue(Array.isArray(v) ? v[0] : v)}
        value={value}
      />
      <NumberField
        aria-label="Enter slider value"
        className="w-12"
        max={max}
        min={min}
        onValueChange={(v) => setValue(v ?? min)}
        render={<NumberFieldGroup />}
        size="sm"
        value={value}
      >
        <NumberFieldInput />
      </NumberField>
    </div>
  );
}

export { Particle as PSlider12 };
