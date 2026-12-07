"use client";

// Origin UI (coss ui) particle p-textarea-6 — @coss/p-textarea-6 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PTextarea6`: the proof page imports it by
// name) only.
import type { FormEvent } from "react";
import { useState } from "react";
import { Button } from "@foundry/catalog/components/origin/button";
import { Field, FieldError, FieldLabel } from "@foundry/catalog/components/origin/field";
import { Form } from "@foundry/catalog/components/origin/form";
import { Textarea } from "@foundry/catalog/components/origin/textarea";

export default function Particle() {
  const [loading, setLoading] = useState(false);
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    setLoading(false);
    alert(`Message: ${formData.get("message") || ""}`);
  };

  return (
    <Form className="flex w-full max-w-64 flex-col gap-4" onSubmit={onSubmit}>
      <Field>
        <FieldLabel>Message</FieldLabel>
        <Textarea
          name="message"
          placeholder="Type your message here"
          required
        />
        <FieldError>This field is required.</FieldError>
      </Field>
      <Button loading={loading} type="submit">
        Submit
      </Button>
    </Form>
  );
}

export { Particle as PTextarea6 };
