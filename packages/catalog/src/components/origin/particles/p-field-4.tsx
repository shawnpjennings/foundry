// Origin UI (coss ui) particle p-field-4 — @coss/p-field-4 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PField4`: the proof page imports it by name)
// only.
import { Field, FieldError, FieldLabel } from "@foundry/catalog/components/origin/field";
import { Input } from "@foundry/catalog/components/origin/input";

export default function FieldWithErrorDemo() {
  return (
    <Field>
      <FieldLabel>Email</FieldLabel>
      <Input placeholder="Enter your email" type="email" />
      <FieldError>Please enter a valid email address.</FieldError>
    </Field>
  );
}

export { FieldWithErrorDemo as PField4 };
