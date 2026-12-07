"use client";

// Origin UI (coss ui) particle p-textarea-11 — @coss/p-textarea-11 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PTextarea11`: the proof page imports it by
// name) only.
import { useState } from "react";
import { Field, FieldDescription } from "@foundry/catalog/components/origin/field";
import { Textarea } from "@foundry/catalog/components/origin/textarea";

export default function Particle() {
  const maxLength = 280;
  const [value, setValue] = useState("");

  return (
    <Field>
      <Textarea
        aria-label="Message"
        maxLength={maxLength}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Type your message here"
        value={value}
      />
      <FieldDescription>
        <span className="tabular-nums">{maxLength - value.length}</span>{" "}
        characters left
      </FieldDescription>
    </Field>
  );
}

export { Particle as PTextarea11 };
