"use client";

// Origin UI (coss ui) particle p-date-picker-8 — @coss/p-date-picker-8 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PDatePicker8`: the proof page imports it by
// name) only.
import { format } from "date-fns";
import { useState } from "react";
import { Calendar } from "@foundry/catalog/components/origin/calendar";
import {
  Popover,
  PopoverPopup,
  PopoverTrigger,
} from "@foundry/catalog/components/origin/popover";
import { SelectButton } from "@foundry/catalog/components/origin/select";

export default function Particle() {
  const [date, setDate] = useState<Date | undefined>();

  return (
    <Popover>
      <PopoverTrigger
        render={<SelectButton data-placeholder={!date ? "" : undefined} />}
      >
        {date ? format(date, "PPP") : "Pick a date"}
      </PopoverTrigger>
      <PopoverPopup>
        <Calendar
          defaultMonth={date}
          mode="single"
          onSelect={setDate}
          selected={date}
        />
      </PopoverPopup>
    </Popover>
  );
}

export { Particle as PDatePicker8 };
