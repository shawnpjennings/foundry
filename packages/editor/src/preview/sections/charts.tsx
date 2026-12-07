// The Tremor charts' data and the two tagged charts (K4 foundry-mwz, K5 foundry-a5w): five series, so every
// chart role (chart-1…5) is on screen. The Registries gallery shows the bar chart first (K4 AC 6 reads the
// first `foundry-tremor-chart` in a pane); the dashboard shows the donut (K5 AC 1).
import { BarChart } from "@foundry/catalog/components/tremor/bar-chart";
import { DonutChart } from "@foundry/catalog/components/tremor/donut-chart";

export const CHANNELS = ["Direct", "Search", "Social", "Referral", "Email"] as const;
/** The series swatches, in Tremor's colour order (lib/tremor/chart-colors: chart-1 … chart-5). */
const SERIES_BG = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"] as const;
export const VISITS = [
  { month: "Jan", Direct: 420, Search: 380, Social: 210, Referral: 140, Email: 90 },
  { month: "Feb", Direct: 460, Search: 410, Social: 260, Referral: 150, Email: 120 },
  { month: "Mar", Direct: 510, Search: 470, Social: 240, Referral: 180, Email: 150 },
  { month: "Apr", Direct: 490, Search: 520, Social: 300, Referral: 170, Email: 160 },
];
export const SHARE = CHANNELS.map((name, i) => ({ name, visits: [1880, 1780, 1010, 640, 520][i]! }));
export const PAGES_VIEWED = [
  { name: "/pricing", value: 843 },
  { name: "/docs/export", value: 612 },
  { name: "/blog/tokens", value: 408 },
  { name: "/changelog", value: 251 },
];
export const UPTIME = Array.from({ length: 14 }, (_, i) =>
  i === 5 ? { color: "bg-destructive", tooltip: "Day 6 · outage" } : i === 10 || i === 11 ? { color: "bg-warning", tooltip: `Day ${i + 1} · degraded` } : { color: "bg-success", tooltip: `Day ${i + 1} · operational` },
);

/** 12480 → "12,480" without Intl (charts call this for every tick and label). */
export const thousands = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

/**
 * Visits by channel, five series (chart-1…5). Carries `foundry-tremor-chart` (K4 AC 6). Tremor's own
 * legend is off: it measures itself after mount and re-renders the whole chart twice more (≈ 150 ms of the
 * studio's first paint for two panes); the legend below is the same swatches, drawn once.
 */
export function VisitsChart({ className }: { className?: string }) {
  return (
    <div className="flex flex-col gap-2">
      <ul className="flex flex-wrap justify-end gap-x-3 gap-y-1 text-xs text-muted-foreground" aria-label="Series">
        {CHANNELS.map((c, i) => (
          <li key={c} className="flex items-center gap-1.5">
            <span className={`size-2 shrink-0 rounded-xs ${SERIES_BG[i]}`} aria-hidden="true" />
            {c}
          </li>
        ))}
      </ul>
      <BarChart
        data-testid="foundry-tremor-chart"
        className={className ?? "h-56"}
        data={VISITS}
        index="month"
        categories={[...CHANNELS]}
        valueFormatter={thousands}
        yAxisWidth={40}
        showLegend={false}
      />
    </div>
  );
}

/** Share of visits, five slices (chart-1…5): the dashboard's chart. Carries `foundry-tremor-chart` (K5 AC 1). */
export function ShareChart({ className }: { className?: string }) {
  return <DonutChart data-testid="foundry-tremor-chart" className={className ?? "mx-auto h-40"} data={SHARE} category="name" value="visits" showLabel valueFormatter={thousands} />;
}

