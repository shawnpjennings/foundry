// Origin UI (coss ui) particle p-switch-6 — @coss/p-switch-6 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PSwitch6`: the proof page imports it by name)
// only.
import { Switch } from "@foundry/catalog/components/origin/switch";

export default function Particle() {
  return (
    <Switch className="[--thumb-size:--spacing(4)] sm:[--thumb-size:--spacing(3)]" />
  );
}

export { Particle as PSwitch6 };
