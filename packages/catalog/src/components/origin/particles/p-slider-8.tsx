// Origin UI (coss ui) particle p-slider-8 — @coss/p-slider-8 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PSlider8`: the proof page imports it by name)
// only.
import { Slider } from "@foundry/catalog/components/origin/slider";

export default function Particle() {
  return <Slider defaultValue={[20, 50, 80]} />;
}

export { Particle as PSlider8 };
