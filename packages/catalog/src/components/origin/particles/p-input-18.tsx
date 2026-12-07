"use client";

// Origin UI (coss ui) particle p-input-18 — @coss/p-input-18 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PInput18`: the proof page imports it by name)
// only.
import { useState } from "react";
import { Field, FieldDescription } from "@foundry/catalog/components/origin/field";
import { Input } from "@foundry/catalog/components/origin/input";

export default function Particle() {
  const maxLength = 14;
  const [value, setValue] = useState("");

  return (
    <Field>
      <Input
        aria-label="Code"
        maxLength={maxLength}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Enter code"
        type="text"
        value={value}
      />
      <FieldDescription>
        <span className="tabular-nums">{maxLength - value.length}</span>{" "}
        characters left
      </FieldDescription>
    </Field>
  );
}

export { Particle as PInput18 };
