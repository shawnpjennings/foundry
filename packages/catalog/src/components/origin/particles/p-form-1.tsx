"use client";

// Origin UI (coss ui) particle p-form-1 — @coss/p-form-1 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PForm1`: the proof page imports it by name)
// only.
import type { FormEvent } from "react";
import { useState } from "react";
import { Button } from "@foundry/catalog/components/origin/button";
import { Field, FieldError, FieldLabel } from "@foundry/catalog/components/origin/field";
import { Form } from "@foundry/catalog/components/origin/form";
import { Input } from "@foundry/catalog/components/origin/input";

export default function Particle() {
  const [loading, setLoading] = useState(false);
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    alert(`Email: ${formData.get("email") || ""}`);
  };

  return (
    <Form className="flex w-full max-w-64 flex-col gap-4" onSubmit={onSubmit}>
      <Field name="email">
        <FieldLabel>Email</FieldLabel>
        <Input placeholder="you@example.com" required type="email" />
        <FieldError>Please enter a valid email.</FieldError>
      </Field>
      <Button loading={loading} type="submit">
        Submit
      </Button>
    </Form>
  );
}

export { Particle as PForm1 };
