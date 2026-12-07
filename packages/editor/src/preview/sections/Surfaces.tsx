// Surfaces (K3 AC 6): the owner's surface ladder — Canvas, Panel, Surface Lift, one inside the other — the
// other fills, the Rail ladder (the sidebar group), lines, the elevation ladder and the cards.
// Labels are the schema's (ROLES); fills and inks are the pane's roles, never a literal. shadcn core's surfaces
// (foundry-77j) follow the cards: accordion, collapsible, aspect ratio, scroll area, resizable panels, carousel, and
// shadcn's chat set (message, bubble, marker, message scroller).
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, Button } from "@foundry/catalog";
import { RoleName, SinkSection, Sub, Swatch } from "./parts";
import {
  AccordionSpecimen, AspectRatioSpecimen, BubbleSpecimen, CarouselSpecimen, CollapsibleSpecimen, MarkerSpecimen, MessageScrollerSpecimen,
  MessageSpecimen, ResizableSpecimen, ScrollAreaSpecimen,
} from "./shadcn-core";

const cmp = (name: string) => ({ "data-testid": `foundry-cmp-${name}` });

const FLAT_FILLS: [fill: string, ink: string][] = [
  ["muted", "muted-foreground"],
  ["accent", "accent-foreground"],
  ["secondary", "secondary-foreground"],
];

const RAIL_STEPS: [fill: string, ink: string][] = [
  ["sidebar", "sidebar-foreground"],
  ["sidebar-accent", "sidebar-accent-foreground"],
  ["sidebar-primary", "sidebar-primary-foreground"],
];

const LINES: [role: string, width: string][] = [
  ["border", "bw-thin"],
  ["border-strong", "bw-default"],
  ["input", "bw-default"],
  ["ring", "bw-heavy"],
];

export function Surfaces() {
  return (
    <SinkSection id="surfaces" title="Surfaces" lede="The surface ladder from Canvas up, the Rail ladder, lines and elevation.">
      <Sub title="Surface ladder">
        <div className="fks-ladder" data-surface="background">
          <div className="fks-ladder__name">
            <RoleName role="background" />
          </div>
          <div className="fks-ladder__step" data-surface="card">
            <div className="fks-ladder__name">
              <RoleName role="card" />
            </div>
            <div className="fks-ladder__step fks-ladder__step--lift" data-surface="popover">
              <div className="fks-ladder__name">
                <RoleName role="popover" />
              </div>
              <p className="fks-ladder__note">Menus, popovers and dialogs sit on Surface Lift.</p>
            </div>
          </div>
        </div>
        <div className="fks-swatches">
          {FLAT_FILLS.map(([fill, ink]) => (
            <Swatch key={fill} fill={fill} ink={ink} />
          ))}
        </div>
      </Sub>

      <Sub title="Rail ladder">
        <div className="fks-rail">
          {RAIL_STEPS.map(([fill, ink]) => (
            <Swatch key={fill} fill={fill} ink={ink} className="fks-rail__step" />
          ))}
          <div className="fks-rail__step fks-rail__step--ring">
            <RoleName role="sidebar-ring" />
          </div>
          <div className="fks-rail__edge">
            <RoleName role="sidebar-border" />
          </div>
        </div>
      </Sub>

      <Sub title="Lines">
        <div className="fks-lines">
          {LINES.map(([role, width]) => (
            <div key={role} className="fks-line">
              <span className="fks-line__rule" style={{ borderTopColor: `var(--${role})`, borderTopWidth: `var(--${width})` }} />
              <RoleName role={role} />
              <code className="fks-key">{width}</code>
            </div>
          ))}
        </div>
        {/* decision 37 (2026-10-13): stock shadcn gives border and input one value, so two rules can look alike. */}
        <span className="fks-hint">Two rules that look alike hold the same value in this bundle (stock shadcn sets Input Border = Border).</span>
      </Sub>

      <Sub title="Elevation">
        <div className="fks-swatches">
          {(["shadow-sm", "shadow-md", "shadow-lg"] as const).map((s) => (
            <div key={s} className="fks-elevation" style={{ boxShadow: `var(--${s})` }}>
              <span className="fks-swatch__label">{s === "shadow-sm" ? "Small" : s === "shadow-md" ? "Medium" : "Large"}</span>
              <code className="fks-key">{s}</code>
            </div>
          ))}
        </div>
        {/* decision 37 (2026-10-13): shadcn's shadows are black at 10%, so on a dark surface the three barely differ. */}
        <span className="fks-hint">Shadows come from the bundle: a flat bundle sets them to none (RawBlock), and black shadows barely show on a dark surface (stock shadcn).</span>
      </Sub>

      <Sub title="Cards">
        <div className="fks-grid-2">
          <Card {...cmp("card")}>
            <CardHeader>
              <CardTitle>Card</CardTitle>
              <CardDescription>The resting panel.</CardDescription>
            </CardHeader>
            <CardContent>A surface for grouped content.</CardContent>
          </Card>
          <Card variant="elevated" {...cmp("card-elevated")}>
            <CardHeader>
              <CardTitle>Elevated card</CardTitle>
              <CardDescription>The emphasis variant.</CardDescription>
            </CardHeader>
            <CardContent>Lifted by the bundle's emphasis.</CardContent>
            <CardFooter>
              <Button size="sm" variant="secondary">
                Open
              </Button>
            </CardFooter>
          </Card>
        </div>
      </Sub>

      <Sub title="Accordion">
        <AccordionSpecimen />
      </Sub>

      <Sub title="Collapsible">
        <CollapsibleSpecimen />
      </Sub>

      <Sub title="Aspect ratio">
        <AspectRatioSpecimen />
      </Sub>

      <Sub title="Scroll area">
        <ScrollAreaSpecimen />
      </Sub>

      <Sub title="Resizable">
        <ResizableSpecimen />
      </Sub>

      <Sub title="Carousel">
        <CarouselSpecimen />
      </Sub>

      <Sub title="Message">
        <MessageSpecimen />
      </Sub>

      <Sub title="Bubble">
        <BubbleSpecimen />
      </Sub>

      <Sub title="Marker">
        <MarkerSpecimen />
      </Sub>

      <Sub title="Message scroller">
        <MessageScrollerSpecimen />
      </Sub>
    </SinkSection>
  );
}
