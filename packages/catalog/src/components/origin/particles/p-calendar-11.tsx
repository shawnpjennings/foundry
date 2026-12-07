"use client";

// Origin UI (coss ui) particle p-calendar-11 — @coss/p-calendar-11 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PCalendar11`: the proof page imports it by
// name) only.
import { useState } from "react";
import { Calendar } from "@foundry/catalog/components/origin/calendar";

export default function Particle() {
  const [date, setDate] = useState<Date | undefined>(new Date());

  return (
    <Calendar
      classNames={{
        month_caption: "ms-0 me-[calc(var(--cell-size)*2)] justify-start",
        nav: "justify-end",
      }}
      mode="single"
      onSelect={setDate}
      selected={date}
    />
  );
}

export { Particle as PCalendar11 };
