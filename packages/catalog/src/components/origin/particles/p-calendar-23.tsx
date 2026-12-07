"use client";

// Origin UI (coss ui) particle p-calendar-23 — @coss/p-calendar-23 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PCalendar23`: the proof page imports it by
// name); `@daypicker/react` (a re-export) → `react-day-picker`.
import type { DateRange } from "react-day-picker";
import { addDays } from "date-fns";
import { useState } from "react";
import { Calendar } from "@foundry/catalog/components/origin/calendar";

export default function Particle() {
  const today = new Date();
  const [date, setDate] = useState<DateRange | undefined>({
    from: today,
    to: addDays(today, 48),
  });

  return (
    <Calendar
      classNames={{
        month:
          "relative first-of-type:before:hidden before:absolute max-md:before:inset-x-2 max-md:before:h-px max-md:before:-top-4 md:before:inset-y-2 md:before:w-px before:bg-border md:before:-left-4",
        months: "sm:flex-col md:flex-row gap-8",
      }}
      mode="range"
      numberOfMonths={3}
      onSelect={setDate}
      pagedNavigation
      selected={date}
      showOutsideDays={false}
    />
  );
}

export { Particle as PCalendar23 };
