"use client";

// Origin UI (coss ui) particle p-calendar-8 — @coss/p-calendar-8 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PCalendar8`: the proof page imports it by
// name) only.
import { addDays, subDays } from "date-fns";
import { useState } from "react";
import { Calendar } from "@foundry/catalog/components/origin/calendar";

export default function Particle() {
  const today = new Date();
  const [date, setDate] = useState<Date[] | undefined>([
    subDays(today, 17),
    addDays(today, 2),
    addDays(today, 6),
    addDays(today, 8),
  ]);

  return <Calendar mode="multiple" onSelect={setDate} selected={date} />;
}

export { Particle as PCalendar8 };
