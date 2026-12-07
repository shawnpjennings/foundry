// Origin UI (coss ui) particle p-slider-7 — @coss/p-slider-7 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PSlider7`: the proof page imports it by name)
// only.
import { Slider } from "@foundry/catalog/components/origin/slider";

export default function Particle() {
  return <Slider defaultValue={[25, 75]} />;
}

export { Particle as PSlider7 };
