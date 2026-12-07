// Data (K3 AC 6; K2, foundry-uzl): the chart palette the bundle defines (chart-1..5), then K2's Table, Chart (five
// series on chart-1..5), Avatar (the bundle's avatar radius) and Progress. Test ids: foundry-cmp-table, -chart,
// -avatar, -progress (CONTRACT § Studio → Components). The chart is drawn once, without Recharts' entrance
// animation (every frame of it re-renders every bar, in two panes).
import {
  Avatar, AvatarBadge, AvatarFallback, AvatarGroup, AvatarGroupCount, ChartContainer, ChartTooltip, ChartTooltipContent, Progress, ProgressLabel, ProgressValue, Table, TableBody, TableCaption, TableCell,
  TableFooter, TableHead, TableHeader, TableRow, type ChartConfig,
} from "@foundry/catalog";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import { RoleName, Row, SinkSection, Sub } from "./parts";

const cmp = (name: string) => ({ "data-testid": `foundry-cmp-${name}` });

const CHART = ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5"] as const;

/** Five export formats, one per chart role, in series order. */
const FORMATS = {
  css: { label: "theme.css", color: "var(--chart-1)" },
  tailwind: { label: "tailwind.css", color: "var(--chart-2)" },
  tokens: { label: "tokens.json", color: "var(--chart-3)" },
  designmd: { label: "DESIGN.md", color: "var(--chart-4)" },
  registry: { label: "registry", color: "var(--chart-5)" },
} satisfies ChartConfig;
const SERIES = Object.keys(FORMATS) as (keyof typeof FORMATS)[];

const EXPORTS = [
  { week: "W1", css: 42, tailwind: 30, tokens: 18, designmd: 12, registry: 8 },
  { week: "W2", css: 48, tailwind: 36, tokens: 20, designmd: 15, registry: 11 },
  { week: "W3", css: 45, tailwind: 41, tokens: 24, designmd: 19, registry: 16 },
  { week: "W4", css: 51, tailwind: 44, tokens: 23, designmd: 22, registry: 21 },
  { week: "W5", css: 56, tailwind: 47, tokens: 27, designmd: 26, registry: 25 },
];

const ROWS = [
  { theme: "Neutral", modes: "Light · Dark", contrast: "1 failing", exports: 214 },
  { theme: "RawBlock", modes: "Light", contrast: "3 failing", exports: 128, selected: true },
  { theme: "VoiceBox", modes: "Light", contrast: "6 failing", exports: 97 },
];

/**
 * Exports per week, stacked by format (chart-1…5). The legend is drawn once beside the chart, in the look of
 * shadcn's ChartLegendContent: Recharts' own Legend measures itself after mount and re-renders the whole chart
 * (the same cost the Tremor chart's legend had, K4), in two panes, on the studio's first paint.
 */
function ExportsChart() {
  return (
    <div className="fks-stack">
      <ChartContainer config={FORMATS} className="fks-chart" {...cmp("chart")}>
        <BarChart data={EXPORTS} accessibilityLayer margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="week" tickLine={false} axisLine={false} tickMargin={8} />
          <ChartTooltip content={<ChartTooltipContent />} isAnimationActive={false} />
          {SERIES.map((key) => (
            <Bar key={key} dataKey={key} stackId="exports" fill={`var(--color-${key})`} isAnimationActive={false} />
          ))}
        </BarChart>
      </ChartContainer>
      <ul className="flex flex-wrap items-center justify-center gap-4 text-xs" aria-label="Series">
        {SERIES.map((key) => (
          <li key={key} className="flex items-center gap-1.5">
            <span className="h-2 w-2 shrink-0 rounded-xs" style={{ backgroundColor: FORMATS[key].color }} aria-hidden="true" />
            {FORMATS[key].label}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Data() {
  return (
    <SinkSection id="data" title="Data" lede="The chart palette in series order, then a table, a chart on that palette, avatars and progress.">
      <Sub title="Chart palette">
        <div className="fks-palette">
          {CHART.map((c, i) => (
            <div key={c} className="fks-palette__step">
              <span className="fks-palette__well">
                <span className="fks-palette__bar" style={{ backgroundColor: `var(--${c})`, blockSize: `${40 + i * 15}%` }} />
              </span>
              <RoleName role={c} />
            </div>
          ))}
        </div>
      </Sub>

      <Sub title="Table">
        <Table {...cmp("table")}>
          <TableCaption>Themes in the library, this week.</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>Theme</TableHead>
              <TableHead>Modes</TableHead>
              <TableHead>Contrast</TableHead>
              <TableHead className="text-right">Exports</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ROWS.map((r) => (
              <TableRow key={r.theme} data-state={r.selected ? "selected" : undefined}>
                <TableCell className="font-medium">{r.theme}</TableCell>
                <TableCell>{r.modes}</TableCell>
                <TableCell>{r.contrast}</TableCell>
                <TableCell className="text-right tabular-nums">{r.exports}</TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableFooter>
            <TableRow>
              <TableCell colSpan={3}>Total</TableCell>
              <TableCell className="text-right tabular-nums">{ROWS.reduce((n, r) => n + r.exports, 0)}</TableCell>
            </TableRow>
          </TableFooter>
        </Table>
      </Sub>

      <Sub title="Chart">
        <ExportsChart />
      </Sub>

      <Sub title="Avatar">
        <Row>
          <Avatar size="lg" {...cmp("avatar")}>
            <AvatarFallback>AL</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>RK</AvatarFallback>
            <AvatarBadge />
          </Avatar>
          <Avatar size="sm">
            <AvatarFallback>MO</AvatarFallback>
          </Avatar>
          <AvatarGroup>
            {["JB", "TN", "SV"].map((who) => (
              <Avatar key={who}>
                <AvatarFallback>{who}</AvatarFallback>
              </Avatar>
            ))}
            <AvatarGroupCount>+4</AvatarGroupCount>
          </AvatarGroup>
          <span className="fks-hint">Corners are the bundle's avatar radius.</span>
        </Row>
      </Sub>

      <Sub title="Progress">
        <div className="fks-stack fks-progress">
          <Progress value={64} {...cmp("progress")}>
            <ProgressLabel>Exporting theme</ProgressLabel>
            <ProgressValue />
          </Progress>
          <Progress value={100}>
            <ProgressLabel>Contrast check</ProgressLabel>
            <ProgressValue />
          </Progress>
        </div>
      </Sub>
    </SinkSection>
  );
}
