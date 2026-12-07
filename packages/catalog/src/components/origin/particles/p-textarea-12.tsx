// Origin UI (coss ui) particle p-textarea-12 — @coss/p-textarea-12 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PTextarea12`: the proof page imports it by
// name); status text `*-foreground` (coss's darker hues, a text on a fill in this theme) → the status role itself.
import { Field, FieldError, FieldLabel } from "@foundry/catalog/components/origin/field";
import { Textarea } from "@foundry/catalog/components/origin/textarea";

export default function Particle() {
  return (
    <Field>
      <FieldLabel>
        Message <span className="text-destructive">*</span>
      </FieldLabel>
      <Textarea placeholder="Type your message here" required />
      <FieldError>Please fill out this field.</FieldError>
    </Field>
  );
}

export { Particle as PTextarea12 };
