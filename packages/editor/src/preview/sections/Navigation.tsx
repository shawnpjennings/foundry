// Navigation (K3 AC 6): the list item live (K1 id on the first), its states row with `selected`, then K2's Tabs
// (`foundry-cmp-tabs`, the default and the line style) and the List component (`foundry-cmp-list`: the Item family's
// ItemGroup, rows with media and an action). K5's sidebar items live in Pages. shadcn core's navigation (foundry-77j)
// follows: breadcrumb, pagination, navigation menu, menubar and the sidebar, with states rows for the pagination link
// (button-ghost) and the sidebar menu button (nav-item), in a part of their own (LaterPart: they mount after the first
// paint, foundry-6as).
import {
  Avatar, AvatarFallback, Button, Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle, Tabs,
  TabsContent, TabsList, TabsTrigger,
} from "@foundry/catalog";
import { stateRow } from "../states";
import { LaterPart, SinkSection, StatesMatrix, StatesRow, Sub } from "./parts";
import {
  BreadcrumbSpecimen, MenubarSpecimen, NavigationMenuSpecimen, PaginationSpecimen, PaginationStates, SidebarMenuStates, SidebarSpecimen,
} from "./shadcn-core";

const cmp = (name: string) => ({ "data-testid": `foundry-cmp-${name}` });

const ITEMS = [
  { title: "Inbox", text: "12 unread", testId: true },
  { title: "Drafts", text: "3 waiting", selected: true },
  { title: "Archive", text: "Everything else" },
];

const PEOPLE = [
  { initials: "AL", name: "Ada Lin", role: "Owner · edits every theme", action: "Manage" },
  { initials: "RK", name: "Rui Kato", role: "Editor · Neutral, VoiceBox", action: "Manage" },
  { initials: "MO", name: "Mara Osei", role: "Invited · waiting for a reply", action: "Resend" },
];

export function Navigation() {
  return (
    <SinkSection id="navigation" title="Navigation" lede="List items with the current one selected, tabs in both styles, and a list of rows with media and actions.">
      <Sub title="List items">
        <ul className="fks-list">
          {ITEMS.map((it) => (
            <li key={it.title}>
              <Item
                render={<button type="button" />}
                size="sm"
                aria-current={it.selected ? "true" : undefined}
                {...(it.testId ? cmp("list-item") : {})}
              >
                <ItemContent>
                  <ItemTitle>{it.title}</ItemTitle>
                  <ItemDescription>{it.text}</ItemDescription>
                </ItemContent>
              </Item>
            </li>
          ))}
        </ul>
      </Sub>

      <Sub title="States">
        <StatesMatrix>
          <StatesRow
            row={stateRow("list-item")}
            render={(_, p) => (
              <Item render={<button type="button" />} size="sm" {...p}>
                <ItemContent>
                  <ItemTitle>Inbox</ItemTitle>
                  <ItemDescription>12 unread</ItemDescription>
                </ItemContent>
              </Item>
            )}
          />
        </StatesMatrix>
      </Sub>

      <Sub title="Tabs">
        <div className="fks-stack">
          <Tabs defaultValue="tokens" {...cmp("tabs")}>
            <TabsList>
              <TabsTrigger value="tokens">Tokens</TabsTrigger>
              <TabsTrigger value="variants">Variants</TabsTrigger>
              <TabsTrigger value="rules">Rules</TabsTrigger>
            </TabsList>
            <TabsContent value="tokens" className="fks-hint">
              Colours, radius, spacing and type: the values every component reads.
            </TabsContent>
            <TabsContent value="variants" className="fks-hint">
              How each family behaves on hover, press, focus and when disabled.
            </TabsContent>
            <TabsContent value="rules" className="fks-hint">
              What the code cannot enforce, written down for the next person.
            </TabsContent>
          </Tabs>
          <Tabs defaultValue="light">
            <TabsList variant="line">
              <TabsTrigger value="light">Light</TabsTrigger>
              <TabsTrigger value="dark">Dark</TabsTrigger>
              <TabsTrigger value="both" disabled>
                Both
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </Sub>

      <Sub title="List">
        {/* Rows are the list-item family: the divider between them is the theme's (INTERACTION_TABLES "List item"). */}
        <ItemGroup className="fks-list-card" {...cmp("list")}>
          {PEOPLE.map((p) => (
            <Item key={p.name} size="sm" role="listitem">
              <ItemMedia>
                <Avatar>
                  <AvatarFallback>{p.initials}</AvatarFallback>
                </Avatar>
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{p.name}</ItemTitle>
                <ItemDescription>{p.role}</ItemDescription>
              </ItemContent>
              <ItemActions>
                <Button size="sm" variant="outline">
                  {p.action}
                </Button>
              </ItemActions>
            </Item>
          ))}
        </ItemGroup>
      </Sub>

      {/* shadcn core's navigation, mounted after the first paint (./later.tsx): a part that skips rendering while off
          screen, so its mounts move nothing below it until it is seen (Navigation itself always renders). */}
      <LaterPart>
        <Sub title="Breadcrumb">
          <BreadcrumbSpecimen />
        </Sub>

        <Sub title="Pagination">
          <PaginationSpecimen />
        </Sub>

        <Sub title="Navigation menu">
          <NavigationMenuSpecimen />
        </Sub>

        <Sub title="Menubar">
          <MenubarSpecimen />
        </Sub>

        <Sub title="Sidebar">
          <SidebarSpecimen />
        </Sub>

        <Sub title="Navigation states">
          <StatesMatrix>
            <PaginationStates />
            <SidebarMenuStates />
          </StatesMatrix>
        </Sub>
      </LaterPart>
    </SinkSection>
  );
}
