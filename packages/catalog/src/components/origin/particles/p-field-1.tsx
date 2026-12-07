// Origin UI (coss ui) particle p-field-1 — @coss/p-field-1 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PField1`: the proof page imports it by name)
// only.
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@foundry/catalog/components/origin/field";
import { Input } from "@foundry/catalog/components/origin/input";

export default function Particle() {
  return (
    <Field>
      <FieldLabel>Name</FieldLabel>
      <Input placeholder="Enter your name" type="text" />
      <FieldDescription>Visible on your profile</FieldDescription>
    </Field>
  );
}

export { Particle as PField1 };
