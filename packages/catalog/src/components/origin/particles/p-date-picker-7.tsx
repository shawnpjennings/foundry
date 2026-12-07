"use client";

// Origin UI (coss ui) particle p-date-picker-7 — @coss/p-date-picker-7 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PDatePicker7`: the proof page imports it by
// name); lucide icons → the catalog's Icon.
import { format } from "date-fns";
import { Icon } from "@foundry/catalog/components/icon";
import { useState } from "react";
import { Badge } from "@foundry/catalog/components/origin/badge";
import { Button } from "@foundry/catalog/components/origin/button";
import { Calendar } from "@foundry/catalog/components/origin/calendar";
import {
  Popover,
  PopoverPopup,
  PopoverTrigger,
} from "@foundry/catalog/components/origin/popover";

export default function Particle() {
  const [dates, setDates] = useState<Date[] | undefined>();

  return (
    <Popover>
      <PopoverTrigger
        render={<Button className="w-full justify-start" variant="outline" />}
      >
        <Icon name="calendar" data-foundry-icon="decorative" className="shrink-0" />
        <span className="flex flex-wrap gap-1">
          {dates && dates.length > 0 ? (
            <>
              {dates.slice(0, 3).map((date) => (
                <Badge key={date.toISOString()} variant="secondary">
                  {format(date, "MMM d")}
                </Badge>
              ))}
              {dates.length > 3 && (
                <Badge variant="secondary">+{dates.length - 3}</Badge>
              )}
            </>
          ) : (
            <span>Pick dates</span>
          )}
        </span>
      </PopoverTrigger>
      <PopoverPopup>
        <Calendar mode="multiple" onSelect={setDates} selected={dates} />
      </PopoverPopup>
    </Popover>
  );
}

export { Particle as PDatePicker7 };
