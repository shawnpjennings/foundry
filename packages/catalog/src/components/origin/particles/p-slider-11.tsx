"use client";

// Origin UI (coss ui) particle p-slider-11 — @coss/p-slider-11 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PSlider11`: the proof page imports it by
// name); lucide icons → the catalog's Icon.
import { Icon } from "@foundry/catalog/components/icon";
import { useState } from "react";
import { Field, FieldLabel } from "@foundry/catalog/components/origin/field";
import { Slider, SliderValue } from "@foundry/catalog/components/origin/slider";

export default function Particle() {
  const [value, setValue] = useState<number | readonly number[]>(25);

  return (
    <Field className="*:grid *:grid-cols-[auto_1fr_auto] *:items-center *:gap-x-2">
      <Slider aria-label="Volume slider" onValueChange={setValue} value={value}>
        <div className="col-span-3 mb-2 flex items-center justify-between gap-1">
          <FieldLabel>Volume</FieldLabel>
          <SliderValue />
        </div>
        <Icon name="volume-off" data-foundry-icon="decorative"
          aria-hidden="true"
          className="size-4 shrink-0 opacity-80"
        />
        <Icon name="volume" data-foundry-icon="decorative"
          aria-hidden="true"
          className="order-1 size-4 shrink-0 opacity-80"
        />
      </Slider>
    </Field>
  );
}

export { Particle as PSlider11 };
