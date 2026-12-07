// Origin UI (coss ui) particle p-slider-20 — @coss/p-slider-20 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PSlider20`: the proof page imports it by
// name) only.
import { Slider } from "@foundry/catalog/components/origin/slider";

const bands = [
  { label: "60 Hz", value: 2 },
  { label: "250 Hz", value: 1 },
  { label: "1k", value: -1 },
  { label: "4k", value: -3 },
  { label: "16k", value: 2 },
];

export default function Particle() {
  return (
    <div className="flex h-48 justify-center gap-8">
      {bands.map((band) => (
        <Slider
          aria-label={band.label}
          defaultValue={band.value}
          key={band.label}
          max={5}
          min={-5}
          orientation="vertical"
        />
      ))}
    </div>
  );
}

export { Particle as PSlider20 };
