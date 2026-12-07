"use client";

// Origin UI (coss ui) particle p-calendar-24 — @coss/p-calendar-24 (MIT), installed with shadcn@4.21.0 into
// components/origin/particles (foundry-qwt); its primitives are the catalog's coss primitives
// (components/origin). Foundry patch: a named export beside its default (`PCalendar24`: the proof page imports it by
// name); `@daypicker/react` (a re-export) → `react-day-picker`; Tailwind palette status hues → the status roles
// (success, warning, destructive, info).
import type { DayButtonProps } from "react-day-picker";
import { format } from "date-fns";
import { useEffect, useState } from "react";
import { cn } from "@foundry/catalog/lib/utils";
import { Calendar } from "@foundry/catalog/components/origin/calendar";

const GOOD_PRICE_THRESHOLD = 100;

export default function Particle() {
  const today = new Date();
  const [date, setDate] = useState<Date | undefined>(today);

  const [mockPriceData, setMockPriceData] = useState<Record<string, number>>(
    {},
  );
  useEffect(() => {
    const generateMockPriceData = () => {
      const data: Record<string, number> = {};
      const todayDate = new Date();

      for (let i = 0; i < 180; i++) {
        const date = new Date(todayDate);
        date.setDate(todayDate.getDate() + i);
        const dateKey = format(date, "yyyy-MM-dd");
        const randomPrice = Math.floor(Math.random() * (200 - 80 + 1)) + 80;
        data[dateKey] = randomPrice;
      }
      return data;
    };
    setMockPriceData(generateMockPriceData());
  }, []);

  const isDateDisabled = (date: Date) => {
    return !mockPriceData[format(date, "yyyy-MM-dd")];
  };

  return (
    <Calendar
      classNames={{
        day_button: "size-12",
        month:
          "relative first-of-type:before:hidden before:absolute max-md:before:inset-x-2 max-md:before:h-px max-md:before:-top-4 md:before:inset-y-2 md:before:w-px before:bg-border md:before:-left-4",
        months: "sm:flex-col md:flex-row gap-8",
        today: "*:after:hidden",
        weekday: "w-12",
      }}
      components={{
        DayButton: (props: DayButtonProps) => (
          <DayButton {...props} prices={mockPriceData} />
        ),
      }}
      disabled={isDateDisabled}
      mode="single"
      numberOfMonths={2}
      onSelect={setDate}
      pagedNavigation
      selected={date}
      showOutsideDays={false}
    />
  );
}

function DayButton(props: DayButtonProps & { prices: Record<string, number> }) {
  const { day, prices, modifiers: _modifiers, ...buttonProps } = props;
  const price = prices[format(day.date, "yyyy-MM-dd")];
  const isGoodPrice = price !== undefined && price < GOOD_PRICE_THRESHOLD;

  return (
    <button {...buttonProps}>
      <span className="flex flex-col">
        {props.children}
        {price && (
          <span
            className={cn(
              "font-normal text-xs",
              isGoodPrice
                ? "text-success"
                : "in-data-[selected]:text-primary-foreground/70 text-muted-foreground",
            )}
          >
            ${price}
          </span>
        )}
      </span>
    </button>
  );
}

export { Particle as PCalendar24 };
