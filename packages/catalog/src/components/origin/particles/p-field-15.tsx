// Origin UI (coss ui) particle p-field-15 — @coss/p-field-15 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PField15`: the proof page imports it by name)
// only.
import { Field, FieldLabel } from "@foundry/catalog/components/origin/field";
import { Switch } from "@foundry/catalog/components/origin/switch";

export default function Particle() {
  return (
    <Field>
      <FieldLabel>
        <Switch />
        Email notifications
      </FieldLabel>
    </Field>
  );
}

export { Particle as PField15 };
