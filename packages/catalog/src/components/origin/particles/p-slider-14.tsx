"use client";

// Origin UI (coss ui) particle p-slider-14 — @coss/p-slider-14 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PSlider14`: the proof page imports it by
// name); lucide icons → the catalog's Icon.
import { Icon } from "@foundry/catalog/components/icon";
import { useState } from "react";
import { Button } from "@foundry/catalog/components/origin/button";
import { Field, FieldLabel } from "@foundry/catalog/components/origin/field";
import { Slider } from "@foundry/catalog/components/origin/slider";

const min = 0;
const max = 200;
const step = 5;

export default function Particle() {
  const [value, setValue] = useState(100);

  return (
    <Field name="credits">
      <FieldLabel className="tabular-nums">{value} credits/mo</FieldLabel>
      <div className="flex items-center gap-2">
        <Button
          aria-label="Decrease value"
          disabled={value === min}
          onClick={() => setValue(Math.max(min, value - step))}
          size="icon"
          variant="outline"
        >
          <Icon name="minus" data-foundry-icon="functional" aria-hidden="true" />
        </Button>
        <Slider
          aria-label="Credits slider"
          className="flex-1"
          max={max}
          min={min}
          onValueChange={(v) => setValue(Array.isArray(v) ? v[0] : v)}
          step={step}
          value={value}
        />
        <Button
          aria-label="Increase value"
          disabled={value === max}
          onClick={() => setValue(Math.min(max, value + step))}
          size="icon"
          variant="outline"
        >
          <Icon name="plus" data-foundry-icon="functional" aria-hidden="true" />
        </Button>
      </div>
    </Field>
  );
}

export { Particle as PSlider14 };
