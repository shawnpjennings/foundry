"use client";

// Origin UI (coss ui) particle p-calendar-9 — @coss/p-calendar-9 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PCalendar9`: the proof page imports it by
// name); `rounded-full` pills and dots → `rounded-4xl` (the radius ladder's top step: square in a square theme).
import { useState } from "react";
import { Calendar } from "@foundry/catalog/components/origin/calendar";

export default function Particle() {
  const [date, setDate] = useState<Date | undefined>(new Date());

  return (
    <Calendar
      classNames={{
        day_button: "rounded-4xl",
      }}
      mode="single"
      onSelect={setDate}
      selected={date}
    />
  );
}

export { Particle as PCalendar9 };
