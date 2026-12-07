"use client";

// Origin UI (coss ui) particle p-date-picker-6 — @coss/p-date-picker-6 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PDatePicker6`: the proof page imports it by
// name); lucide icons → the catalog's Icon.
import { format } from "date-fns";
import { Icon } from "@foundry/catalog/components/icon";
import { useState } from "react";
import { Button } from "@foundry/catalog/components/origin/button";
import { Calendar } from "@foundry/catalog/components/origin/calendar";
import {
  Popover,
  PopoverPopup,
  PopoverTrigger,
} from "@foundry/catalog/components/origin/popover";

export default function Particle() {
  const [date, setDate] = useState<Date | undefined>();
  const [open, setOpen] = useState(false);

  const handleSelect = (selectedDate: Date | undefined) => {
    setDate(selectedDate);
    setOpen(false);
  };

  return (
    <Popover onOpenChange={setOpen} open={open}>
      <PopoverTrigger
        render={<Button className="w-full justify-start" variant="outline" />}
      >
        <Icon name="calendar" data-foundry-icon="decorative" />
        {date ? format(date, "PPP") : "Pick a date"}
      </PopoverTrigger>
      <PopoverPopup>
        <Calendar mode="single" onSelect={handleSelect} selected={date} />
      </PopoverPopup>
    </Popover>
  );
}

export { Particle as PDatePicker6 };
