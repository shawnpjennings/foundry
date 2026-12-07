// Origin UI (coss ui) particle p-field-2 — @coss/p-field-2 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PField2`: the proof page imports it by name);
// status text `*-foreground` (coss's darker hues, a text on a fill in this theme) → the status role itself.
import { Field, FieldError, FieldLabel } from "@foundry/catalog/components/origin/field";
import { Input } from "@foundry/catalog/components/origin/input";

export default function Particle() {
  return (
    <Field>
      <FieldLabel>
        Password <span className="text-destructive">*</span>
      </FieldLabel>
      <Input placeholder="Enter password" required type="password" />
      <FieldError>Please fill out this field.</FieldError>
    </Field>
  );
}

export { Particle as PField2 };
