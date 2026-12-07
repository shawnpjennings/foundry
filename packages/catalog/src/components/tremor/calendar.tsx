// Tremor Calendar [v1.0.0] — Tremor Raw @ ca4d588 (Apache-2.0), installed with shadcn@4.21.0 from the local registry
// item registries/tremor/tremor-charts.json. Catalog name `tremor-calendar` (shadcn core has `calendar`, Kibo
// `kibo-calendar`). Foundry patch (foundry-eh9): **react-day-picker 8 → 10** (the catalog's, shared with the core
// calendar; Tremor pinned ^8.10.1): v8's Caption / Day / IconLeft / IconRight components → v10's MonthCaption (the
// same caption: month name between Tremor's month and year buttons, read from `useDayPicker()`'s months and
// navigation) and DayButton (the selected / range / today / disabled / outside look read from the day's modifiers, which
// v10 gives the cell, not the button); v8's table / head_cell / row / cell class keys → v10's month_grid / weekday /
// week / day; v8's fromYear / toYear / fromMonth / toMonth / fromDate / toDate / initialFocus are still accepted and
// passed as v10's startMonth / endMonth (fromDate and toDate also disable the days outside them, as v8 did) and
// autoFocus; v10's own navigation is hidden (Tremor draws its own); react-day-picker's `data-mode` (its selection mode)
// on the root → `data-selection-mode` (data-mode is a theme scope's light / dark, as the core calendar). Colours: weekday
// gray-400 / 600 → `dim`, days gray-900 / 50 → `foreground` with a `muted` hover, picked blue-500 / white → `primary` /
// `primary-foreground`, a range's middle gray-100 / 900 → `muted`, disabled and outside days gray → `dim`; the today bar
// blue-500 → `primary` (`primary-foreground` on a picked day, `muted-foreground` mid-range, `dim` disabled), its 2px
// corner → `rounded-xs`; the navigation buttons' gray text, line and fills → `muted-foreground` / `foreground`, `input`,
// `accent` / `muted`, disabled `border` / `dim`; Remix arrows → the catalog's Icon (functional); the caption's
// `capitalize` is dropped (the bundle sets case; a locale's month name is shown as the locale writes it); focus
// outlines → `ring` (lib/tremor/focus-ring).

import * as React from "react"
import { addYears, format, type Locale } from "date-fns"
import {
  DayPicker,
  useDayPicker,
  type DateRange,
  type DayButtonProps,
  type Matcher,
  type MonthCaptionProps,
  type PropsRange,
  type PropsSingle,
  type RootProps,
} from "react-day-picker"

import { Icon, type IconGlyph } from "@foundry/catalog/components/icon"
import { cx } from "@foundry/catalog/lib/tremor/cx"
import { focusRing } from "@foundry/catalog/lib/tremor/focus-ring"

interface NavigationButtonProps extends React.HTMLAttributes<HTMLButtonElement> {
  onClick: () => void
  icon: IconGlyph
  disabled?: boolean
}

const NavigationButton = React.forwardRef<HTMLButtonElement, NavigationButtonProps>(
  ({ onClick, icon, disabled, ...props }: NavigationButtonProps, forwardedRef) => {
    return (
      <button
        ref={forwardedRef}
        type="button"
        disabled={disabled}
        className={cx(
          "flex size-8 shrink-0 select-none items-center justify-center rounded-sm border p-1 outline-hidden transition sm:size-[30px]",
          // text color
          "text-muted-foreground hover:text-foreground",
          // border color
          "border-input",
          // background color
          "hover:bg-accent active:bg-muted",
          // disabled
          "disabled:pointer-events-none",
          "disabled:border-border",
          "disabled:text-dim",
          focusRing,
        )}
        onClick={onClick}
        {...props}
      >
        <Icon name={icon} className="size-full shrink-0" aria-hidden="true" data-foundry-icon="functional" />
      </button>
    )
  },
)

NavigationButton.displayName = "NavigationButton"

/** react-day-picker 8's range props, still accepted (passed as v10's startMonth / endMonth and disabled days). */
interface LegacyRangeProps {
  fromYear?: number
  toYear?: number
  fromMonth?: Date
  toMonth?: Date
  fromDate?: Date
  toDate?: Date
  /** v8's name for v10's autoFocus. */
  initialFocus?: boolean
}

type KeysToOmit = "showWeekNumber" | "captionLayout" | "mode" | "locale"

type SingleProps = Omit<PropsSingle, "mode"> & Omit<React.ComponentProps<typeof DayPicker>, KeysToOmit | keyof PropsSingle>
type RangeProps = Omit<PropsRange, "mode"> & Omit<React.ComponentProps<typeof DayPicker>, KeysToOmit | keyof PropsRange>

type CalendarProps = (
  | ({ mode: "single" } & SingleProps)
  | ({ mode?: undefined } & SingleProps)
  | ({ mode: "range" } & RangeProps)
) &
  LegacyRangeProps & {
    enableYearNavigation?: boolean
    locale?: Locale
  }

/** Tremor's caption: the month between its previous / next (and, optionally, year) buttons. */
function CalendarCaption({
  calendarMonth,
  displayIndex,
  enableYearNavigation,
  locale,
}: MonthCaptionProps & { enableYearNavigation: boolean; locale?: Locale }) {
  const { goToMonth, nextMonth, previousMonth, months, dayPickerProps } = useDayPicker()
  const { numberOfMonths = 1, startMonth, endMonth, disableNavigation } = dayPickerProps
  const currentMonth = months[0]?.date ?? calendarMonth.date

  const isFirst = displayIndex === 0
  const isLast = displayIndex === months.length - 1

  const hideNextButton = numberOfMonths > 1 && (isFirst || !isLast)
  const hidePreviousButton = numberOfMonths > 1 && (isLast || !isFirst)

  const goToPreviousYear = () => {
    const targetMonth = addYears(currentMonth, -1)
    if (previousMonth && (!startMonth || targetMonth.getTime() >= startMonth.getTime())) {
      goToMonth(targetMonth)
    }
  }

  const goToNextYear = () => {
    const targetMonth = addYears(currentMonth, 1)
    if (nextMonth && (!endMonth || targetMonth.getTime() <= endMonth.getTime())) {
      goToMonth(targetMonth)
    }
  }

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-1">
        {enableYearNavigation && !hidePreviousButton && (
          <NavigationButton
            disabled={
              disableNavigation ||
              !previousMonth ||
              (startMonth && addYears(currentMonth, -1).getTime() < startMonth.getTime())
            }
            aria-label="Go to previous year"
            onClick={goToPreviousYear}
            icon="chevrons-left"
          />
        )}
        {!hidePreviousButton && (
          <NavigationButton
            disabled={disableNavigation || !previousMonth}
            aria-label="Go to previous month"
            onClick={() => previousMonth && goToMonth(previousMonth)}
            icon="chevron-left"
          />
        )}
      </div>

      <div role="presentation" aria-live="polite" className="text-sm font-medium tabular-nums text-foreground">
        {format(calendarMonth.date, "LLLL yyy", { locale })}
      </div>

      <div className="flex items-center gap-1">
        {!hideNextButton && (
          <NavigationButton
            disabled={disableNavigation || !nextMonth}
            aria-label="Go to next month"
            onClick={() => nextMonth && goToMonth(nextMonth)}
            icon="chevron-right"
          />
        )}
        {enableYearNavigation && !hideNextButton && (
          <NavigationButton
            disabled={
              disableNavigation ||
              !nextMonth ||
              (endMonth && addYears(currentMonth, 1).getTime() > endMonth.getTime())
            }
            aria-label="Go to next year"
            onClick={goToNextYear}
            icon="chevrons-right"
          />
        )}
      </div>
    </div>
  )
}

/** A day: Tremor's button, its look read from the day's modifiers (v10 puts them on the cell). */
function CalendarDayButton({ day: _day, modifiers, className, children, ...buttonProps }: DayButtonProps) {
  const ref = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])
  const { selected, today, disabled, outside, range_start, range_middle, range_end } = modifiers
  return (
    <button
      ref={ref}
      {...buttonProps}
      type="button"
      className={cx(
        "relative size-9 rounded-sm text-sm focus:z-10",
        "text-foreground",
        "hover:bg-muted",
        focusRing,
        today && "font-semibold",
        outside && "text-dim",
        selected && "bg-primary text-primary-foreground hover:bg-primary",
        range_middle && "rounded-none! bg-muted! text-foreground!",
        range_start && !range_end && "rounded-r-none",
        range_end && !range_start && "rounded-l-none",
        disabled && "text-dim! line-through hover:bg-transparent",
        className,
      )}
    >
      {children}
      {today && (
        <span
          className={cx("absolute inset-x-1/2 bottom-1.5 h-0.5 w-4 -translate-x-1/2 rounded-xs", {
            "bg-primary": !selected,
            "bg-primary-foreground!": selected,
            "bg-muted-foreground!": selected && range_middle,
            "bg-dim": disabled,
          })}
        />
      )}
    </button>
  )
}

/** The root: react-day-picker's selection mode under a name that is not the theme scope's `data-mode`. */
function CalendarRoot({ className, rootRef, ...props }: RootProps) {
  const { "data-mode": selectionMode, ...rest } = props as typeof props & { "data-mode"?: string }
  return <div ref={rootRef} className={className} data-selection-mode={selectionMode} tremor-id="tremor-raw" {...rest} />
}

const Calendar = ({
  mode = "single",
  weekStartsOn = 1,
  numberOfMonths = 1,
  enableYearNavigation = false,
  disableNavigation,
  locale,
  className,
  classNames,
  fromYear,
  toYear,
  fromMonth,
  toMonth,
  fromDate,
  toDate,
  initialFocus,
  startMonth,
  endMonth,
  disabled,
  autoFocus,
  ...props
}: CalendarProps) => {
  const start = startMonth ?? fromMonth ?? fromDate ?? (fromYear !== undefined ? new Date(fromYear, 0, 1) : undefined)
  const end = endMonth ?? toMonth ?? toDate ?? (toYear !== undefined ? new Date(toYear, 11, 31) : undefined)
  const outsideRange: Matcher[] = [
    ...(fromDate ? [{ before: fromDate }] : []),
    ...(toDate ? [{ after: toDate }] : []),
  ]
  const disabledDays: Matcher | Matcher[] | undefined = outsideRange.length
    ? [...(disabled === undefined ? [] : Array.isArray(disabled) ? disabled : [disabled]), ...outsideRange]
    : disabled
  const components = React.useMemo(
    () => ({
      Root: CalendarRoot,
      MonthCaption: (captionProps: MonthCaptionProps) => (
        <CalendarCaption {...captionProps} enableYearNavigation={enableYearNavigation} locale={locale} />
      ),
      DayButton: CalendarDayButton,
    }),
    [enableYearNavigation, locale],
  )
  const dayPickerProps = {
    ...props,
    mode,
    weekStartsOn,
    numberOfMonths,
    locale,
    showOutsideDays: numberOfMonths === 1,
    hideNavigation: true,
    disableNavigation,
    startMonth: start,
    endMonth: end,
    disabled: disabledDays,
    autoFocus: autoFocus ?? initialFocus,
    className: cx(className),
    classNames: {
      months: "flex space-y-0",
      month: "space-y-4 p-3",
      month_grid: "w-full border-collapse space-y-1",
      weekday: "w-9 font-medium text-sm sm:text-xs text-center text-dim pb-2",
      week: "w-full mt-0.5",
      day: cx("relative p-0 text-center focus-within:relative", "text-foreground"),
      hidden: "invisible",
      ...classNames,
    },
    components,
  } as React.ComponentProps<typeof DayPicker>
  return <DayPicker {...dayPickerProps} />
}

Calendar.displayName = "Calendar"

/** The same component under its source's name, for a page that also uses the catalog's core Calendar. */
const TremorCalendar = Calendar

export { Calendar, TremorCalendar, type Matcher, type DateRange, type CalendarProps }
