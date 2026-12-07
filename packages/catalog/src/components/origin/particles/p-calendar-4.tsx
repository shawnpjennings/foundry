"use client";

// Origin UI (coss ui) particle p-calendar-4 — @coss/p-calendar-4 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PCalendar4`: the proof page imports it by
// name) only.
import * as React from "react";
import { Calendar } from "@foundry/catalog/components/origin/calendar";

export default function Particle() {
  const [date, setDate] = React.useState<Date | undefined>(new Date());
  return (
    <Calendar
      captionLayout="dropdown"
      endMonth={new Date(2030, 11)}
      mode="single"
      onSelect={setDate}
      selected={date}
      startMonth={new Date(1930, 0)}
    />
  );
}

export { Particle as PCalendar4 };
