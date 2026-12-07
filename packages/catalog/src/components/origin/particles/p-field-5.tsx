"use client";

// Origin UI (coss ui) particle p-field-5 — @coss/p-field-5 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PField5`: the proof page imports it by name);
// status text `*-foreground` (coss's darker hues, a text on a fill in this theme) → the status role itself.
import { Field, FieldLabel, FieldValidity } from "@foundry/catalog/components/origin/field";
import { Input } from "@foundry/catalog/components/origin/input";

export default function FieldWithValidityDemo() {
  return (
    <Field>
      <FieldLabel>Email</FieldLabel>
      <Input placeholder="Enter your email" required type="email" />
      <FieldValidity>
        {(validity) => (
          <div className="flex w-full flex-col gap-2">
            {validity.error && (
              <p className="text-destructive text-xs">
                {validity.error}
              </p>
            )}
            <div className="w-full rounded-md bg-muted p-2">
              <pre className="max-h-60 overflow-y-auto font-mono text-xs [scrollbar-width:none]">
                {JSON.stringify(validity, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </FieldValidity>
    </Field>
  );
}

export { FieldWithValidityDemo as PField5 };
