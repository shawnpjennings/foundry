"use client";

// Origin UI (coss ui) particle p-slider-16 — @coss/p-slider-16 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PSlider16`: the proof page imports it by
// name) only.
import { useState } from "react";
import { Field, FieldLabel } from "@foundry/catalog/components/origin/field";
import { Slider } from "@foundry/catalog/components/origin/slider";

const labels = ["Awful", "Poor", "Okay", "Good", "Amazing"];

export default function Particle() {
  const [value, setValue] = useState<number | readonly number[]>(3);

  const currentValue = Array.isArray(value) ? value[0] : value;

  return (
    <Field className="*:grid *:grid-cols-[auto_1fr_auto] *:items-center *:gap-x-2">
      <Slider
        aria-label="Rate your experience"
        max={5}
        min={1}
        onValueChange={setValue}
        value={value}
      >
        <div className="col-span-3 mb-2 flex items-center justify-between gap-1">
          <FieldLabel>Rate your experience</FieldLabel>
          <span className="text-sm">{labels[currentValue - 1]}</span>
        </div>
        <span aria-hidden="true" className="text-2xl">
          😡
        </span>
        <span aria-hidden="true" className="order-1 text-2xl">
          😍
        </span>
      </Slider>
    </Field>
  );
}

export { Particle as PSlider16 };
