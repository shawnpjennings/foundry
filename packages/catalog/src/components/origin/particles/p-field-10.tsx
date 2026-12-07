"use client";

// Origin UI (coss ui) particle p-field-10 — @coss/p-field-10 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PField10`: the proof page imports it by name)
// only.
import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@foundry/catalog/components/origin/field";
import { Textarea } from "@foundry/catalog/components/origin/textarea";

export default function Particle() {
  return (
    <Field>
      <FieldLabel>Bio</FieldLabel>
      <Textarea placeholder="Tell us about yourself…" />
      <FieldDescription>
        Write a short bio. Maximum 500 characters.
      </FieldDescription>
    </Field>
  );
}

export { Particle as PField10 };
