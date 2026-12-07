// Origin UI (coss ui) particle p-slider-6 — @coss/p-slider-6 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PSlider6`: the proof page imports it by name)
// only.
import { Slider } from "@foundry/catalog/components/origin/slider";

export default function Particle() {
  return (
    <div>
      <div
        aria-hidden="true"
        className="mb-3 flex w-full items-center justify-between gap-2 font-medium text-muted-foreground text-xs"
      >
        <span>Low</span>
        <span>High</span>
      </div>
      <Slider
        aria-label="Intensity level from low to high"
        defaultValue={50}
        step={10}
      />
    </div>
  );
}

export { Particle as PSlider6 };
