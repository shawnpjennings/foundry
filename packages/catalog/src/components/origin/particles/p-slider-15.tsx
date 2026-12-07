"use client";

// Origin UI (coss ui) particle p-slider-15 — @coss/p-slider-15 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PSlider15`: the proof page imports it by
// name) only.
import { useState } from "react";
import { Fieldset, FieldsetLegend } from "@foundry/catalog/components/origin/fieldset";
import { Slider } from "@foundry/catalog/components/origin/slider";

const min = 5;
const max = 1240;

export default function Particle() {
  const [values, setValues] = useState([min, max]);

  const formatPrice = (price: number) =>
    price === max
      ? `$${price.toLocaleString()}+`
      : `$${price.toLocaleString()}`;

  return (
    <Fieldset className="flex w-full flex-col gap-3">
      <FieldsetLegend className="tabular-nums">
        From {formatPrice(values[0] ?? min)} to {formatPrice(values[1] ?? max)}
      </FieldsetLegend>
      <Slider
        aria-label="Price range"
        className="flex-1"
        max={max}
        min={min}
        name="price-range"
        onValueChange={(v) => setValues(Array.isArray(v) ? [...v] : [v])}
        value={values}
      />
    </Fieldset>
  );
}

export { Particle as PSlider15 };
