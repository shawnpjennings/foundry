// Origin UI (coss ui) particle p-slider-18 — @coss/p-slider-18 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PSlider18`: the proof page imports it by
// name) only.
import { Slider } from "@foundry/catalog/components/origin/slider";

export default function Particle() {
  return (
    <div className="flex h-40 items-center justify-center">
      <Slider defaultValue={[25, 75]} orientation="vertical" />
    </div>
  );
}

export { Particle as PSlider18 };
