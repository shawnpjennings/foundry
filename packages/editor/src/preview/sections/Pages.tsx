// Pages (K3 AC 6, I-17; K5, foundry-a5w): whole pages composed from the catalog and read through the same
// tokens — a dashboard, an article with a pull quote, an auth form, a pricing table and an empty state —
// with the rail and the page header the bundle defines (the sidebar and header groups, I-07, that U8
// edits). Every page has the page header; only the Dashboard has the rail (decision 3, 2026-10-03,
// foundry-657: a rail on a sign-in screen is not how real apps look). Test ids: CONTRACT § Studio → Pages.
//
// How the groups reach the pages (preview.css, `.fpg-*`):
//   - The rail (`foundry-page-sidebar`) paints var(--sidebar) with var(--sidebar-foreground) text, at
//     var(--sidebar-width). `data-sidebar-menu` on the pane picks solid · translucent (a color-mix of the
//     rail colour with transparent) · inverted (fill and text swap). Inside the rail the canvas and text
//     roles are the rail's, so the INTERACTION_TABLES nav-item rows (text `foreground`, active fill
//     `foreground`…) mean "on the rail" there; `data-sidebar-menu-accent="bold"` makes the rail's accent its
//     primary (shadcn's sidebar-accent → sidebar-primary).
//   - The page header (`foundry-page-header`) paints var(--header) with var(--header-foreground) text and a
//     var(--header-border) rule, at var(--header-height), and is `position: sticky` when
//     `data-header-sticky="true"`. Its nav items read the header's colours the same way.
//   - Each page is a framed window that scrolls on its own, so a sticky header sticks inside its page.
// The pull quote is K2's Blockquote component: the bundle's `components.blockquote` (rule width, rule
// colour, italic, size: the `--cmp-blockquote-*` properties), with the article's own spacing (`.fpg-quote`).
import type { ReactNode } from "react";
import {
  Icon,
  type IconGlyph,
  Badge, Blockquote, Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, Checkbox, Field, FieldDescription,
  FieldLabel, Input, Label, Separator,
} from "@foundry/catalog";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@foundry/catalog/components/origin/empty";
import { ShareChart, thousands } from "./charts";
import { Part, SinkSection, Sub } from "./parts";

const noNav = (e: { preventDefault: () => void }) => e.preventDefault();

/**
 * A page shown as a window: a caption, then the page itself in a frame that scrolls on its own. The window is a
 * container (`fpg-page`, preview.css), so a page lays itself out for the width it gets, the way a responsive page
 * does: in a narrow pane (1440 with a drawer open, foundry-9nm) the dashboard's rail becomes a band above the page
 * and the type steps down, so no text runs over other text and nothing is cut.
 */
function PageFrame({ id, title, children, className }: { id: string; title: string; children: ReactNode; className?: string }) {
  return (
    <Sub title={title} className="fpg-window">
      <div className={className ? `fpg-frame ${className}` : "fpg-frame"} data-testid={`foundry-page-${id}`}>
        {children}
      </div>
    </Sub>
  );
}

function NavItem({ icon, children, active, testId }: { icon?: ReactNode; children: ReactNode; active?: boolean; testId?: string }) {
  return (
    <a
      href="#pages"
      onClick={noNav}
      className="fpg-nav__item"
      data-family="nav-item"
      aria-current={active ? "page" : undefined}
      data-testid={testId}
    >
      {icon}
      <span>{children}</span>
    </a>
  );
}

const railIcon = (name: IconGlyph) => <Icon name={name} className="fpg-nav__icon" data-foundry-icon="decorative" />;

function Dashboard() {
  return (
    <PageFrame id="dashboard" title="Dashboard" className="fpg-frame--dashboard">
      <aside className="fpg-rail" data-testid="foundry-page-sidebar" aria-label="Workspace">
        <p className="fpg-rail__brand">Northwind</p>
        <nav className="fpg-nav fpg-nav--rail" aria-label="Sections">
          <NavItem icon={railIcon("home")} active>
            Overview
          </NavItem>
          <NavItem icon={railIcon("chart")}>Traffic</NavItem>
          <NavItem icon={railIcon("users")}>Audience</NavItem>
          <NavItem icon={railIcon("layers")}>Themes</NavItem>
          <NavItem icon={railIcon("settings")}>Settings</NavItem>
        </nav>
        <p className="fpg-rail__foot">Free plan · 3 of 5 themes</p>
      </aside>
      <div className="fpg-scroll">
        <header className="fpg-header" data-testid="foundry-page-header">
          <p className="fpg-header__title">Overview</p>
          <div className="fpg-header__actions">
            <Button size="sm" variant="ghost" aria-label="Search">
              <Icon name="search" data-foundry-icon="functional" />
            </Button>
            <Button size="sm" variant="ghost" aria-label="Notifications">
              <Icon name="bell" data-foundry-icon="functional" />
            </Button>
            <Button size="sm">Export</Button>
          </div>
        </header>
        <div className="fpg-dash">
          <Card size="sm" data-testid="foundry-cmp-card-stat">
            <CardHeader>
              <CardTitle>This month</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="fpg-stats">
                {[
                  ["Visitors", "12,480", "+8.2%"],
                  ["Sign-ups", "1,037", "+3.1%"],
                  ["Exports", "214", "−1.4%"],
                ].map(([label, value, delta]) => (
                  <div key={label} className="fpg-stat">
                    <dt className="fpg-stat__label">{label}</dt>
                    <dd className="fpg-stat__value">{value}</dd>
                    <dd className="fpg-stat__delta">{delta}</dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>
          <Card size="sm" data-testid="foundry-cmp-card-chart">
            <CardHeader>
              <CardTitle>Visits by channel</CardTitle>
              <CardDescription>January to April: {thousands(5830)} visits across five channels.</CardDescription>
            </CardHeader>
            <CardContent>
              <ShareChart className="mx-auto h-44" />
            </CardContent>
          </Card>
        </div>
      </div>
    </PageFrame>
  );
}

function Article() {
  return (
    <PageFrame id="article" title="Article" className="fpg-frame--article">
      <div className="fpg-scroll">
        <header className="fpg-header fpg-header--site" data-testid="foundry-page-header">
          <p className="fpg-header__title fpg-masthead">The Ledger</p>
          <nav className="fpg-nav fpg-nav--bar" aria-label="Sections">
            <NavItem>News</NavItem>
            <NavItem active testId="foundry-page-nav-active">
              Opinion
            </NavItem>
            <NavItem>Culture</NavItem>
            <NavItem>Tech</NavItem>
          </nav>
        </header>
        <article className="fpg-article">
          <p className="fpg-kicker">Opinion · Design systems</p>
          <h1 className="fpg-h1">A theme is a promise about behaviour</h1>
          <p className="fpg-dek">Colours are the easy part. What a button does when you press it is where themes quietly break.</p>
          <p className="fpg-byline">By Ada Lin · 6 min read</p>
          <p className="fpg-p">
            Most theme editors stop at the palette. You pick a background, a text colour and an accent, and the tool hands you
            a stylesheet. Then you ship, and the first time someone presses a secondary button the label disappears into its
            own fill, because nobody decided what the text does on a pressed surface.
          </p>
          <Blockquote className="fpg-quote" data-testid="foundry-cmp-blockquote">
            A theme that only knows its colours is a paint chip. A theme that knows its states is a design system.
          </Blockquote>
          <p className="fpg-p">
            The fix is not more colours. It is writing down, per component and per state, which role sits on which. Hover,
            press, focus, disabled and selected each get a row, and every row names its fill and the text that goes on it.
          </p>
          <h2 className="fpg-h2">Rules the code cannot keep</h2>
          <p className="fpg-p">
            Some decisions stay prose: how often the accent may appear, how many type sizes a page allows. Those travel with
            the theme as rules, so the next person, or the next agent, reads them before building.{" "}
            <a className="fks-link" href="#pages" onClick={noNav}>
              Read the export guide
            </a>
            .
          </p>
          <p className="fpg-p">
            The rest is tokens and variants: values a stylesheet carries, and switches that change what a family does in a
            state. Together they are what a page like this one is built from.
          </p>
        </article>
      </div>
    </PageFrame>
  );
}

/** The page header of a page without the rail: the product's name, then what the page offers beside it. */
function PageHeader({ title, children, site }: { title: string; children?: ReactNode; site?: boolean }) {
  return (
    <header className={site ? "fpg-header fpg-header--site" : "fpg-header"} data-testid="foundry-page-header">
      <p className={site ? "fpg-header__title fpg-masthead" : "fpg-header__title"}>{title}</p>
      {children}
    </header>
  );
}

function Auth() {
  return (
    <PageFrame id="auth" title="Auth form" className="fpg-frame--auth">
      <PageHeader title="Northwind">
        <div className="fpg-header__actions">
          <Button size="sm" variant="ghost">
            Help
          </Button>
        </div>
      </PageHeader>
      <div className="fpg-center">
        <Card className="fpg-auth">
          <CardHeader>
            <CardTitle>Sign in to Northwind</CardTitle>
            <CardDescription>Use the email you signed up with.</CardDescription>
          </CardHeader>
          <CardContent className="fpg-auth__fields">
            <Field>
              <FieldLabel htmlFor="fpg-auth-email">Email</FieldLabel>
              <Input id="fpg-auth-email" type="email" placeholder="you@example.com" autoComplete="off" />
            </Field>
            <Field>
              <FieldLabel htmlFor="fpg-auth-password">Password</FieldLabel>
              <Input id="fpg-auth-password" type="password" placeholder="At least 12 characters" autoComplete="off" />
              <FieldDescription>
                <a className="fks-link" href="#pages" onClick={noNav}>
                  Forgot your password?
                </a>
              </FieldDescription>
            </Field>
            <Label>
              <Checkbox defaultChecked /> Keep me signed in
            </Label>
          </CardContent>
          {/* The labels may wrap: in a narrow window an uppercase, wide-tracked label ("Create an account") is wider
              than the card. At full width they fit, and min-h-9 keeps the stock height. */}
          <CardFooter className="fpg-auth__actions">
            <Button className="h-auto min-h-9 w-full py-1 text-center whitespace-normal">Sign in</Button>
            <Button variant="ghost" className="h-auto min-h-9 w-full py-1 text-center whitespace-normal">
              Create an account
            </Button>
          </CardFooter>
        </Card>
      </div>
    </PageFrame>
  );
}

const PLANS = [
  { name: "Free", price: "$0", note: "For trying things out", features: ["3 saved themes", "DESIGN.md export", "Community support"], cta: "Start free" },
  { name: "Pro", price: "$12", note: "For people shipping", features: ["Unlimited themes", "Registry export", "Page audit", "Email support"], cta: "Go Pro", featured: true },
  { name: "Team", price: "$40", note: "For a shared library", features: ["Everything in Pro", "Shared library", "Roles and review"], cta: "Talk to us" },
];

function Pricing() {
  return (
    <PageFrame id="pricing" title="Pricing table" className="fpg-frame--pricing">
      <PageHeader title="Northwind" site>
        <nav className="fpg-nav fpg-nav--bar" aria-label="Site">
          <NavItem>Product</NavItem>
          <NavItem active>Pricing</NavItem>
          <NavItem>Docs</NavItem>
        </nav>
      </PageHeader>
      <div className="fpg-pricing">
        {PLANS.map((p) => (
          <Card key={p.name} size="sm" variant={p.featured ? "elevated" : "default"} className="fpg-plan">
            <CardHeader>
              <CardTitle className="fpg-plan__name">
                {p.name} {p.featured && <Badge>Popular</Badge>}
              </CardTitle>
              <CardDescription>{p.note}</CardDescription>
            </CardHeader>
            <CardContent className="fpg-plan__body">
              <p className="fpg-plan__price">
                {p.price}
                <span className="fpg-plan__per"> / month</span>
              </p>
              <Separator />
              <ul className="fpg-plan__features">
                {p.features.map((f) => (
                  <li key={f}>
                    <Icon name="check" className="fpg-plan__check" data-foundry-icon="decorative" />
                    {f}
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Button className="w-full" variant={p.featured ? "default" : "secondary"}>
                {p.cta}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </PageFrame>
  );
}

function EmptyPage() {
  return (
    <PageFrame id="empty" title="Empty state" className="fpg-frame--empty">
      <PageHeader title="Projects">
        <div className="fpg-header__actions">
          <Button size="sm" variant="ghost" aria-label="Search projects">
            <Icon name="search" data-foundry-icon="functional" />
          </Button>
        </div>
      </PageHeader>
      <div className="fpg-center">
        <Empty className="fpg-empty">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Icon name="folder-plus" data-foundry-icon="decorative" />
            </EmptyMedia>
            <EmptyTitle>No projects yet</EmptyTitle>
            <EmptyDescription>Projects hold the pages you audit against a theme. Start one, or import a DESIGN.md.</EmptyDescription>
          </EmptyHeader>
          {/* As on the auth page: a label wider than a narrow window wraps instead of running past the frame. */}
          <div className="fpg-empty__actions">
            <Button className="h-auto min-h-9 max-w-full py-1 text-center whitespace-normal">New project</Button>
            <Button variant="secondary" className="h-auto min-h-9 max-w-full py-1 text-center whitespace-normal">
              Import DESIGN.md
            </Button>
          </div>
        </Empty>
      </div>
    </PageFrame>
  );
}

export function Pages() {
  return (
    <SinkSection id="pages" title="Pages" lede="Whole pages composed from these tokens, with the rail and the page header the bundle defines.">
      <Dashboard />
      <Article />
      <Part bare className="fpg-pair">
        <Auth />
        <EmptyPage />
      </Part>
      <Part bare>
        <Pricing />
      </Part>
    </SinkSection>
  );
}
