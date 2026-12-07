"use client";

// Origin UI (coss ui) particle p-slider-21 — @coss/p-slider-21 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PSlider21`: the proof page imports it by
// name); lucide icons → the catalog's Icon.
import { Icon } from "@foundry/catalog/components/icon";
import { useState } from "react";
import { Button } from "@foundry/catalog/components/origin/button";
import { Fieldset, FieldsetLegend } from "@foundry/catalog/components/origin/fieldset";
import { Label } from "@foundry/catalog/components/origin/label";
import {
  NumberField,
  NumberFieldGroup,
  NumberFieldInput,
} from "@foundry/catalog/components/origin/number-field";
import { Slider } from "@foundry/catalog/components/origin/slider";

const min = -10;
const max = 10;
const defaultValues = { x: 0, y: 0, z: 0 };
const initialValues = { x: -2, y: 4, z: 2 };

export default function Particle() {
  const [values, setValues] = useState(initialValues);

  const updateValue = (axis: keyof typeof values, v: number | null) => {
    setValues((prev) => ({ ...prev, [axis]: v ?? 0 }));
  };

  return (
    <Fieldset className="flex w-full flex-col gap-4">
      <FieldsetLegend>Object position</FieldsetLegend>
      <div className="flex flex-col gap-2">
        {(["x", "y", "z"] as const).map((axis) => (
          <div className="flex items-center gap-2" key={axis}>
            <Label className="w-3 text-muted-foreground text-xs">
              {axis.toUpperCase()}
            </Label>
            <Slider
              aria-label={`${axis.toUpperCase()} position`}
              className="flex-1"
              max={max}
              min={min}
              onValueChange={(v) =>
                updateValue(axis, Array.isArray(v) ? v[0] : v)
              }
              value={values[axis]}
            />
            <NumberField
              aria-label={`Enter ${axis.toUpperCase()} value`}
              className="w-16"
              max={max}
              min={min}
              onValueChange={(v) => updateValue(axis, v)}
              render={<NumberFieldGroup />}
              size="sm"
              value={values[axis]}
            >
              <NumberFieldInput />
            </NumberField>
          </div>
        ))}
      </div>
      <Button
        className="w-full"
        onClick={() => setValues(defaultValues)}
        variant="outline"
      >
        <Icon name="rotate-ccw" data-foundry-icon="decorative" aria-hidden="true" className="-ms-1 opacity-60" />
        Reset
      </Button>
    </Fieldset>
  );
}

export { Particle as PSlider21 };
