"use client";

// Origin UI (coss ui) particle p-calendar-15 — @coss/p-calendar-15 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PCalendar15`: the proof page imports it by
// name) only.
import { addDays } from "date-fns";
import { useState } from "react";
import { Button } from "@foundry/catalog/components/origin/button";
import { Calendar } from "@foundry/catalog/components/origin/calendar";

export default function Particle() {
  const today = new Date();
  const selectedDay = addDays(today, -28);
  const [month, setMonth] = useState(selectedDay);
  const [date, setDate] = useState<Date | undefined>(selectedDay);

  return (
    <div className="flex flex-col items-start gap-2">
      <Calendar
        mode="single"
        month={month}
        onMonthChange={setMonth}
        onSelect={setDate}
        selected={date}
      />
      <Button onClick={() => setMonth(today)} size="sm" variant="outline">
        Current month
      </Button>
    </div>
  );
}

export { Particle as PCalendar15 };
