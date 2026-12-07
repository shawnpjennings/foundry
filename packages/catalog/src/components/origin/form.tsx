"use client";

// Origin UI (coss ui) Form — installed with shadcn@4.21.0 from @coss/form (MIT, Base UI) into components/origin (
// foundry-qwt). Catalog name `origin-form` (shadcn core has `form`). Foundry patch: none (Base UI Form, no look of its
// own).
import { Form as FormPrimitive } from "@base-ui/react/form";
import type React from "react";

export function Form({
  className,
  ...props
}: FormPrimitive.Props): React.ReactElement {
  return <FormPrimitive className={className} data-slot="form" {...props} />;
}

export { FormPrimitive };

// Prefixed names too (as K4's Origin items): shadcn core and the other registries share many of these names, so a page
// can hold both (the export's proof page does).
export {
  Form as OriginForm,
};
