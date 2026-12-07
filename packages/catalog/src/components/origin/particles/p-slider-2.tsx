// Origin UI (coss ui) particle p-slider-2 — @coss/p-slider-2 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PSlider2`: the proof page imports it by name)
// only.
import { Field, FieldLabel } from "@foundry/catalog/components/origin/field";
import { Slider, SliderValue } from "@foundry/catalog/components/origin/slider";

export default function Particle() {
  return (
    <Field>
      <Slider defaultValue={50}>
        <div className="mb-2 flex items-center justify-between gap-1">
          <FieldLabel className="font-medium text-sm">Opacity</FieldLabel>
          <SliderValue />
        </div>
      </Slider>
    </Field>
  );
}

export { Particle as PSlider2 };
