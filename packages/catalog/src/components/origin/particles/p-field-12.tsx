// Origin UI (coss ui) particle p-field-12 — @coss/p-field-12 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PField12`: the proof page imports it by name)
// only.
import { Checkbox } from "@foundry/catalog/components/origin/checkbox";
import { Field, FieldLabel } from "@foundry/catalog/components/origin/field";

export default function Particle() {
  return (
    <Field>
      <FieldLabel>
        <Checkbox />
        Accept terms and conditions
      </FieldLabel>
    </Field>
  );
}

export { Particle as PField12 };
