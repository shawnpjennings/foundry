// Actions (K3 AC 4, 6): the buttons and filter chips at rest and live, then their states rows.
// The live components carry the K1 ids (`foundry-cmp-*`, the first of each in the pane). shadcn core's button group
// and toggle group (foundry-77j) join them, the toggle group items with their own states row.
import { Button, Icon, Toggle } from "@foundry/catalog";
import { CONTRACT_STATE_ROWS, stateRow } from "../states";
import { Row, SinkSection, StatesMatrix, StatesRow, Sub } from "./parts";
import { ButtonGroupSpecimen, ToggleGroupSpecimen, ToggleGroupStates } from "./shadcn-core";

const cmp = (name: string) => ({ "data-testid": `foundry-cmp-${name}` });

/** Button variant for each states-row variant. */
const BUTTON_VARIANT = { primary: "default", secondary: "secondary", ghost: "ghost", destructive: "destructive" } as const;
const BUTTON_ROWS = CONTRACT_STATE_ROWS.filter((r) => r.variant in BUTTON_VARIANT);

export function Actions() {
  return (
    <SinkSection id="actions" title="Actions" lede="Buttons and filter chips. Hover, press and tab through the live ones; the rows below hold each state still.">
      <Sub title="Buttons">
        <Row>
          <Button {...cmp("button-primary")}>Primary</Button>
          <Button variant="secondary" {...cmp("button-secondary")}>
            Secondary
          </Button>
          <Button variant="ghost" {...cmp("button-ghost")}>
            Ghost
          </Button>
          <Button variant="destructive" {...cmp("button-destructive")}>
            Delete
          </Button>
          <Button disabled {...cmp("button-disabled")}>
            Disabled
          </Button>
        </Row>
        <Row>
          <Button size="sm">Small</Button>
          <Button>Medium</Button>
          <Button size="lg">Large</Button>
          <Button variant="secondary">
            <Icon name="download" data-foundry-icon="decorative" />
            With icon
          </Button>
        </Row>
      </Sub>

      <Sub title="Filter chips">
        <Row>
          <Toggle {...cmp("chip-filter")}>Open</Toggle>
          <Toggle defaultPressed>All</Toggle>
          <Toggle>Closed</Toggle>
          <Toggle disabled>Archived</Toggle>
        </Row>
      </Sub>

      <Sub title="Button group">
        <ButtonGroupSpecimen />
      </Sub>

      <Sub title="Toggle group">
        <ToggleGroupSpecimen />
      </Sub>

      <Sub title="States">
        <StatesMatrix>
          {BUTTON_ROWS.map((row) => (
            <StatesRow
              key={row.variant}
              row={row}
              render={(_, p) => (
                <Button variant={BUTTON_VARIANT[row.variant as keyof typeof BUTTON_VARIANT]} {...p}>
                  Button
                </Button>
              )}
            />
          ))}
          <StatesRow row={stateRow("chip-filter")} render={(_, p) => <Toggle {...p}>Filter</Toggle>} />
          <ToggleGroupStates />
        </StatesMatrix>
      </Sub>
    </SinkSection>
  );
}
