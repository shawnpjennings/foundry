// The export proof page's Origin UI part (foundry-qwt; the owner 2026-10-02: all 510 particles): every catalog entry of
// coss ui's whole set beyond K4's four (which ./proof.ts already draws), drawn from where its registry item installs it
// (the project's aliases). The 50 other primitives are on the default page, each a small specimen with its root
// `proof-origin-<coss name>`, beside an index of the particle pages. The 510 particles, coss's own compositions, are on
// pages of their own, one per family: the default export draws `OriginParticlesPage` when the URL asks
// (`?origin=<family>`, or `?origin=all` for every family on one page), each particle whole, its root
// `proof-origin-<name>`. On the default page they made it four times larger and its audit run about 18 minutes per
// preset (E10 allows five).
//
// Every import is on the page's one file (the locked coverage test, foundry-8fm, reads them there) and every particle's
// JSX is in it, drawn when its page is asked for. Particles are listed from the catalog (CATALOG, origin entries named
// `p-…`), so the pages follow the set without a hand-kept list.
//
// As in ./proof.ts and ./proof-aui.ts, imports are data ([bindings, module]) and the code is text without import
// statements or `${`: apps/studio/vite.config.ts pre-bundles every bare import it finds in packages/engine/src.
import { CATALOG } from "../catalog-list.ts";

const O = "@/components/origin/";

/** A particle's binding on the page: `p-input-group-12` → `PInputGroup12` (each particle exports that name). */
export const particleBinding = (name: string): string => name.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join("");

/** The catalog's particles, in its order (the snapshot's): name and family. */
export function originParticles(): { name: string; family: string }[] {
  return CATALOG.filter((c) => c.source === "origin" && /^p-.+-\d+$/.test(c.name)).map((c) => ({ name: c.name, family: c.family }));
}

/** [bindings, module] for the 50 primitives beyond K4's four (their Origin-prefixed names) and every particle. */
export function originProofImports(): [string, string][] {
  return [
    ["{ OriginAccordion, OriginAccordionItem, OriginAccordionPanel, OriginAccordionTrigger }", `${O}accordion`],
    ["{ OriginAlert, OriginAlertDescription, OriginAlertTitle }", `${O}alert`],
    ["{ OriginAlertDialog, OriginAlertDialogClose, OriginAlertDialogDescription, OriginAlertDialogFooter, OriginAlertDialogHeader, OriginAlertDialogPopup, OriginAlertDialogTitle, OriginAlertDialogTrigger }", `${O}alert-dialog`],
    ["{ OriginAutocomplete, OriginAutocompleteEmpty, OriginAutocompleteInput, OriginAutocompleteItem, OriginAutocompleteList, OriginAutocompletePopup }", `${O}autocomplete`],
    ["{ OriginAvatar, OriginAvatarFallback }", `${O}avatar`],
    ["{ OriginBadge }", `${O}badge`],
    ["{ OriginButton }", `${O}button`],
    ["{ OriginCalendar }", `${O}calendar`],
    ["{ OriginCard, OriginCardDescription, OriginCardHeader, OriginCardPanel, OriginCardTitle }", `${O}card`],
    ["{ OriginCheckbox }", `${O}checkbox`],
    ["{ OriginCheckboxGroup }", `${O}checkbox-group`],
    ["{ OriginCollapsible, OriginCollapsiblePanel, OriginCollapsibleTrigger }", `${O}collapsible`],
    ["{ OriginCombobox, OriginComboboxEmpty, OriginComboboxInput, OriginComboboxItem, OriginComboboxList, OriginComboboxPopup }", `${O}combobox`],
    ["{ OriginCommand, OriginCommandEmpty, OriginCommandInput, OriginCommandItem, OriginCommandList, OriginCommandPanel }", `${O}command`],
    ["{ OriginContextMenu, OriginContextMenuItem, OriginContextMenuPopup, OriginContextMenuTrigger }", `${O}context-menu`],
    ["{ OriginDialog, OriginDialogClose, OriginDialogDescription, OriginDialogFooter, OriginDialogHeader, OriginDialogPopup, OriginDialogTitle, OriginDialogTrigger }", `${O}dialog`],
    ["{ OriginDrawer, OriginDrawerClose, OriginDrawerDescription, OriginDrawerFooter, OriginDrawerHeader, OriginDrawerPopup, OriginDrawerTitle, OriginDrawerTrigger }", `${O}drawer`],
    ["{ OriginField, OriginFieldDescription, OriginFieldLabel }", `${O}field`],
    ["{ OriginFieldset, OriginFieldsetLegend }", `${O}fieldset`],
    ["{ OriginForm }", `${O}form`],
    ["{ OriginFrame, OriginFramePanel, OriginFrameTitle }", `${O}frame`],
    ["{ OriginGroup, OriginGroupSeparator }", `${O}group`],
    ["{ OriginInput }", `${O}input`],
    ["{ OriginInputGroup, OriginInputGroupAddon, OriginInputGroupInput, OriginInputGroupText }", `${O}input-group`],
    ["{ OriginLabel }", `${O}label`],
    ["{ OriginMenu, OriginMenuItem, OriginMenuPopup, OriginMenuTrigger }", `${O}menu`],
    ["{ OriginNumberField, OriginNumberFieldDecrement, OriginNumberFieldGroup, OriginNumberFieldIncrement, OriginNumberFieldInput }", `${O}number-field`],
    ["{ OriginOTPField, OriginOTPFieldInput }", `${O}otp-field`],
    ["{ OriginPagination, OriginPaginationContent, OriginPaginationItem, OriginPaginationLink, OriginPaginationNext, OriginPaginationPrevious }", `${O}pagination`],
    ["{ OriginPopover, OriginPopoverDescription, OriginPopoverPopup, OriginPopoverTitle, OriginPopoverTrigger }", `${O}popover`],
    ["{ OriginPreviewCard, OriginPreviewCardPopup, OriginPreviewCardTrigger }", `${O}preview-card`],
    ["{ OriginProgress, OriginProgressIndicator, OriginProgressLabel, OriginProgressTrack, OriginProgressValue }", `${O}progress`],
    ["{ OriginRadio, OriginRadioGroup }", `${O}radio-group`],
    ["{ OriginScrollArea }", `${O}scroll-area`],
    ["{ OriginSelect, OriginSelectItem, OriginSelectPopup, OriginSelectTrigger, OriginSelectValue }", `${O}select`],
    ["{ OriginSeparator }", `${O}separator`],
    ["{ OriginSheet, OriginSheetClose, OriginSheetDescription, OriginSheetHeader, OriginSheetPopup, OriginSheetTitle, OriginSheetTrigger }", `${O}sheet`],
    ["{ OriginSidebar, OriginSidebarContent, OriginSidebarGroup, OriginSidebarGroupLabel, OriginSidebarInset, OriginSidebarMenu, OriginSidebarMenuButton, OriginSidebarMenuItem, OriginSidebarProvider, OriginSidebarTrigger }", `${O}sidebar`],
    ["{ OriginSkeleton }", `${O}skeleton`],
    ["{ OriginSlider }", `${O}slider`],
    ["{ OriginSpinner }", `${O}spinner`],
    ["{ OriginSwitch }", `${O}switch`],
    ["{ OriginTable, OriginTableBody, OriginTableCell, OriginTableHead, OriginTableHeader, OriginTableRow }", `${O}table`],
    ["{ OriginTabs, OriginTabsList, OriginTabsPanel, OriginTabsTab }", `${O}tabs`],
    ["{ OriginTextarea }", `${O}textarea`],
    ["{ OriginAnchoredToastProvider, OriginToastProvider }", `${O}toast`],
    ["{ OriginToggle }", `${O}toggle`],
    ["{ OriginToggleGroup, OriginToggleGroupItem }", `${O}toggle-group`],
    ["{ OriginToolbar, OriginToolbarButton, OriginToolbarGroup, OriginToolbarSeparator }", `${O}toolbar`],
    ["{ OriginTooltip, OriginTooltipPopup, OriginTooltipProvider, OriginTooltipTrigger }", `${O}tooltip`],
    ...originParticles().map(({ name }) => [`{ ${particleBinding(name)} }`, `${O}particles/${name}`] as [string, string]),
  ];
}

/** Code the section uses (text, no imports). */
export const ORIGIN_PROOF_CODE = String.raw`
// Origin UI, the whole set: what its primitives' specimens need.
const ORIGIN_FRUIT = ["Apple", "Banana", "Cherry", "Grape", "Mango"].map((label) => ({ label, value: label.toLowerCase() }))
const ORIGIN_DAY = new Date(2026, 9, 4)
`;

/** One specimen per primitive (beyond K4's four), in the snapshot's order. */
const PRIMITIVES = String.raw`
        <Guard name="origin-accordion"><div id="proof-origin-accordion" className="w-72"><OriginAccordion defaultValue={["a"]}><OriginAccordionItem value="a"><OriginAccordionTrigger>Roles</OriginAccordionTrigger><OriginAccordionPanel>Both modes.</OriginAccordionPanel></OriginAccordionItem><OriginAccordionItem value="b"><OriginAccordionTrigger>Fonts</OriginAccordionTrigger><OriginAccordionPanel>Three.</OriginAccordionPanel></OriginAccordionItem></OriginAccordion></div></Guard>
        <Guard name="origin-alert"><div id="proof-origin-alert" className="w-72"><OriginAlert variant="info"><OriginAlertTitle>Heads up</OriginAlertTitle><OriginAlertDescription>Fonts load from Google Fonts.</OriginAlertDescription></OriginAlert></div></Guard>
        <Guard name="origin-alert-dialog"><div id="proof-origin-alert-dialog"><OriginAlertDialog><OriginAlertDialogTrigger render={<OriginButton variant="destructive-outline" />}>Delete</OriginAlertDialogTrigger><OriginAlertDialogPopup><OriginAlertDialogHeader><OriginAlertDialogTitle>Delete this theme?</OriginAlertDialogTitle><OriginAlertDialogDescription>It cannot be undone.</OriginAlertDialogDescription></OriginAlertDialogHeader><OriginAlertDialogFooter><OriginAlertDialogClose render={<OriginButton variant="ghost" />}>Cancel</OriginAlertDialogClose></OriginAlertDialogFooter></OriginAlertDialogPopup></OriginAlertDialog></div></Guard>
        <Guard name="autocomplete"><div id="proof-origin-autocomplete" className="w-64"><OriginAutocomplete items={ORIGIN_FRUIT}><OriginAutocompleteInput aria-label="Fruit" placeholder="Search fruit…" /><OriginAutocompletePopup><OriginAutocompleteEmpty>None.</OriginAutocompleteEmpty><OriginAutocompleteList>{(item: { label: string; value: string }) => <OriginAutocompleteItem key={item.value} value={item}>{item.label}</OriginAutocompleteItem>}</OriginAutocompleteList></OriginAutocompletePopup></OriginAutocomplete></div></Guard>
        <Guard name="origin-avatar"><div id="proof-origin-avatar"><OriginAvatar><OriginAvatarFallback>SP</OriginAvatarFallback></OriginAvatar></div></Guard>
        <Guard name="origin-badge"><div id="proof-origin-badge" className="flex gap-2"><OriginBadge>Default</OriginBadge><OriginBadge variant="outline">Outline</OriginBadge><OriginBadge variant="success">Success</OriginBadge></div></Guard>
        <Guard name="origin-button"><div id="proof-origin-button" className="flex flex-wrap gap-2"><OriginButton>Button</OriginButton><OriginButton variant="outline">Outline</OriginButton><OriginButton variant="ghost">Ghost</OriginButton><OriginButton variant="destructive">Destructive</OriginButton></div></Guard>
        <Guard name="origin-calendar"><div id="proof-origin-calendar"><OriginCalendar mode="single" defaultMonth={ORIGIN_DAY} selected={ORIGIN_DAY} /></div></Guard>
        <Guard name="origin-card"><div id="proof-origin-card" className="w-72"><OriginCard><OriginCardHeader><OriginCardTitle>Neutral</OriginCardTitle><OriginCardDescription>The default preset.</OriginCardDescription></OriginCardHeader><OriginCardPanel>Edited just now.</OriginCardPanel></OriginCard></div></Guard>
        <Guard name="origin-checkbox"><label id="proof-origin-checkbox" className="flex items-center gap-2 text-sm"><OriginCheckbox defaultChecked />Show dark pane</label></Guard>
        <Guard name="checkbox-group"><div id="proof-origin-checkbox-group"><OriginCheckboxGroup aria-label="Export" defaultValue={["css"]}><label className="flex items-center gap-2 text-sm"><OriginCheckbox value="css" />CSS</label><label className="flex items-center gap-2 text-sm"><OriginCheckbox value="md" />DESIGN.md</label></OriginCheckboxGroup></div></Guard>
        <Guard name="origin-collapsible"><div id="proof-origin-collapsible"><OriginCollapsible><OriginCollapsibleTrigger render={<OriginButton size="sm" variant="outline" />}>Show more</OriginCollapsibleTrigger><OriginCollapsiblePanel>More.</OriginCollapsiblePanel></OriginCollapsible></div></Guard>
        <Guard name="origin-combobox"><div id="proof-origin-combobox" className="w-64"><OriginCombobox items={ORIGIN_FRUIT}><OriginComboboxInput aria-label="Fruit" placeholder="Pick a fruit…" /><OriginComboboxPopup><OriginComboboxEmpty>None.</OriginComboboxEmpty><OriginComboboxList>{(item: { label: string; value: string }) => <OriginComboboxItem key={item.value} value={item}>{item.label}</OriginComboboxItem>}</OriginComboboxList></OriginComboboxPopup></OriginCombobox></div></Guard>
        <Guard name="origin-command"><div id="proof-origin-command" className="w-80 rounded-xl border bg-popover"><OriginCommand items={ORIGIN_FRUIT}><OriginCommandInput placeholder="Type a command…" /><OriginCommandPanel><OriginCommandEmpty>None.</OriginCommandEmpty><OriginCommandList>{(item: { label: string; value: string }) => <OriginCommandItem key={item.value} value={item}>{item.label}</OriginCommandItem>}</OriginCommandList></OriginCommandPanel></OriginCommand></div></Guard>
        <Guard name="origin-context-menu"><div id="proof-origin-context-menu"><OriginContextMenu><OriginContextMenuTrigger className="flex h-16 w-48 items-center justify-center rounded-lg border border-dashed text-sm">Right-click</OriginContextMenuTrigger><OriginContextMenuPopup><OriginContextMenuItem>Rename</OriginContextMenuItem></OriginContextMenuPopup></OriginContextMenu></div></Guard>
        <Guard name="origin-dialog"><div id="proof-origin-dialog"><OriginDialog><OriginDialogTrigger render={<OriginButton variant="outline" />}>Rename</OriginDialogTrigger><OriginDialogPopup><OriginDialogHeader><OriginDialogTitle>Rename</OriginDialogTitle><OriginDialogDescription>A new name.</OriginDialogDescription></OriginDialogHeader><OriginDialogFooter><OriginDialogClose render={<OriginButton variant="ghost" />}>Cancel</OriginDialogClose></OriginDialogFooter></OriginDialogPopup></OriginDialog></div></Guard>
        <Guard name="origin-drawer"><div id="proof-origin-drawer"><OriginDrawer><OriginDrawerTrigger render={<OriginButton variant="outline" />}>Open drawer</OriginDrawerTrigger><OriginDrawerPopup showBar><OriginDrawerHeader><OriginDrawerTitle>Export</OriginDrawerTitle><OriginDrawerDescription>Pick what to write.</OriginDrawerDescription></OriginDrawerHeader><OriginDrawerFooter><OriginDrawerClose render={<OriginButton variant="outline" />}>Close</OriginDrawerClose></OriginDrawerFooter></OriginDrawerPopup></OriginDrawer></div></Guard>
        <Guard name="origin-field"><div id="proof-origin-field" className="w-64"><OriginField><OriginFieldLabel>Theme name</OriginFieldLabel><OriginInput placeholder="Neutral" /><OriginFieldDescription>Shown in the library.</OriginFieldDescription></OriginField></div></Guard>
        <Guard name="fieldset"><div id="proof-origin-fieldset" className="w-64"><OriginFieldset className="flex flex-col gap-2"><OriginFieldsetLegend>Fonts</OriginFieldsetLegend><OriginField><OriginFieldLabel>Body</OriginFieldLabel><OriginInput defaultValue="Geist" /></OriginField></OriginFieldset></div></Guard>
        <Guard name="origin-form"><div id="proof-origin-form" className="w-64"><OriginForm className="flex flex-col gap-2" onSubmit={(e: { preventDefault: () => void }) => e.preventDefault()}><OriginField name="email"><OriginFieldLabel>Email</OriginFieldLabel><OriginInput type="email" placeholder="you@example.com" /></OriginField><OriginButton type="submit" size="sm">Subscribe</OriginButton></OriginForm></div></Guard>
        <Guard name="frame"><div id="proof-origin-frame" className="w-72"><OriginFrame><OriginFramePanel><OriginFrameTitle>Usage</OriginFrameTitle></OriginFramePanel></OriginFrame></div></Guard>
        <Guard name="group"><div id="proof-origin-group"><OriginGroup aria-label="View"><OriginButton variant="outline">Day</OriginButton><OriginGroupSeparator /><OriginButton variant="outline">Week</OriginButton></OriginGroup></div></Guard>
        <Guard name="origin-input"><div id="proof-origin-input" className="w-64"><OriginInput aria-label="Name" placeholder="Theme name" /></div></Guard>
        <Guard name="origin-input-group"><div id="proof-origin-input-group" className="w-64"><OriginInputGroup><OriginInputGroupInput aria-label="Radius" defaultValue="0.625" /><OriginInputGroupAddon align="inline-end"><OriginInputGroupText>rem</OriginInputGroupText></OriginInputGroupAddon></OriginInputGroup></div></Guard>
        <Guard name="origin-label"><div id="proof-origin-label"><OriginLabel>Display name</OriginLabel></div></Guard>
        <Guard name="menu"><div id="proof-origin-menu"><OriginMenu><OriginMenuTrigger render={<OriginButton variant="outline" />}>Actions</OriginMenuTrigger><OriginMenuPopup><OriginMenuItem>Rename</OriginMenuItem><OriginMenuItem variant="destructive">Delete</OriginMenuItem></OriginMenuPopup></OriginMenu></div></Guard>
        <Guard name="number-field"><div id="proof-origin-number-field" className="w-40"><OriginNumberField defaultValue={8}><OriginNumberFieldGroup><OriginNumberFieldDecrement /><OriginNumberFieldInput aria-label="Spacing" /><OriginNumberFieldIncrement /></OriginNumberFieldGroup></OriginNumberField></div></Guard>
        <Guard name="otp-field"><div id="proof-origin-otp-field"><OriginOTPField aria-label="Code" length={4}>{["a", "b", "c", "d"].map((k, i) => <OriginOTPFieldInput key={k} aria-label={i === 0 ? undefined : "Character " + (i + 1)} />)}</OriginOTPField></div></Guard>
        <Guard name="origin-pagination"><div id="proof-origin-pagination"><OriginPagination><OriginPaginationContent><OriginPaginationItem><OriginPaginationPrevious href="#" /></OriginPaginationItem><OriginPaginationItem><OriginPaginationLink href="#" isActive>1</OriginPaginationLink></OriginPaginationItem><OriginPaginationItem><OriginPaginationNext href="#" /></OriginPaginationItem></OriginPaginationContent></OriginPagination></div></Guard>
        <Guard name="origin-popover"><div id="proof-origin-popover"><OriginPopover><OriginPopoverTrigger render={<OriginButton variant="outline" />}>Open popover</OriginPopoverTrigger><OriginPopoverPopup><OriginPopoverTitle>Radius</OriginPopoverTitle><OriginPopoverDescription>Every corner reads it.</OriginPopoverDescription></OriginPopoverPopup></OriginPopover></div></Guard>
        <Guard name="preview-card"><div id="proof-origin-preview-card"><OriginPreviewCard><OriginPreviewCardTrigger render={<OriginButton variant="link" />}>Preview</OriginPreviewCardTrigger><OriginPreviewCardPopup>A link's target.</OriginPreviewCardPopup></OriginPreviewCard></div></Guard>
        <Guard name="origin-progress"><div id="proof-origin-progress" className="w-64"><OriginProgress value={64}><OriginProgressLabel>Export</OriginProgressLabel><OriginProgressValue /><OriginProgressTrack><OriginProgressIndicator /></OriginProgressTrack></OriginProgress></div></Guard>
        <Guard name="origin-radio-group"><div id="proof-origin-radio-group"><OriginRadioGroup defaultValue="light" aria-label="Pane"><label className="flex items-center gap-2 text-sm"><OriginRadio value="light" />Light</label><label className="flex items-center gap-2 text-sm"><OriginRadio value="dark" />Dark</label></OriginRadioGroup></div></Guard>
        <Guard name="origin-scroll-area"><div id="proof-origin-scroll-area"><OriginScrollArea className="h-24 w-48 rounded-lg border"><div className="p-2 text-sm">{Array.from({ length: 10 }, (_, i) => <p key={i}>Token {i + 1}</p>)}</div></OriginScrollArea></div></Guard>
        <Guard name="origin-select"><div id="proof-origin-select" className="w-48"><OriginSelect defaultValue="neutral" items={[{ label: "Neutral", value: "neutral" }, { label: "RawBlock", value: "rawblock" }]}><OriginSelectTrigger aria-label="Preset"><OriginSelectValue /></OriginSelectTrigger><OriginSelectPopup><OriginSelectItem value="neutral">Neutral</OriginSelectItem><OriginSelectItem value="rawblock">RawBlock</OriginSelectItem></OriginSelectPopup></OriginSelect></div></Guard>
        <Guard name="origin-separator"><div id="proof-origin-separator" className="w-48"><OriginSeparator /></div></Guard>
        <Guard name="origin-sheet"><div id="proof-origin-sheet"><OriginSheet><OriginSheetTrigger render={<OriginButton variant="outline" />}>Open sheet</OriginSheetTrigger><OriginSheetPopup><OriginSheetHeader><OriginSheetTitle>Settings</OriginSheetTitle><OriginSheetDescription>Both panes.</OriginSheetDescription></OriginSheetHeader><OriginSheetClose render={<OriginButton variant="ghost" />}>Close</OriginSheetClose></OriginSheetPopup></OriginSheet></div></Guard>
        <Guard name="origin-sidebar"><div id="proof-origin-sidebar" className="h-64 w-[32rem] max-w-full overflow-hidden rounded-lg border [contain:layout]"><OriginSidebarProvider className="h-full min-h-0"><OriginSidebar className="absolute h-full"><OriginSidebarContent><OriginSidebarGroup><OriginSidebarGroupLabel>Library</OriginSidebarGroupLabel><OriginSidebarMenu><OriginSidebarMenuItem><OriginSidebarMenuButton isActive>Neutral</OriginSidebarMenuButton></OriginSidebarMenuItem><OriginSidebarMenuItem><OriginSidebarMenuButton>RawBlock</OriginSidebarMenuButton></OriginSidebarMenuItem></OriginSidebarMenu></OriginSidebarGroup></OriginSidebarContent></OriginSidebar><OriginSidebarInset className="p-3"><OriginSidebarTrigger /></OriginSidebarInset></OriginSidebarProvider></div></Guard>
        <Guard name="origin-skeleton"><div id="proof-origin-skeleton" className="flex w-48 flex-col gap-2"><OriginSkeleton className="h-4 w-full" /><OriginSkeleton className="h-4 w-2/3" /></div></Guard>
        <Guard name="origin-slider"><div id="proof-origin-slider" className="w-48"><OriginSlider defaultValue={40} aria-label="Density" /></div></Guard>
        <Guard name="origin-spinner"><div id="proof-origin-spinner"><OriginSpinner /></div></Guard>
        <Guard name="origin-switch"><label id="proof-origin-switch" className="flex items-center gap-2 text-sm"><OriginSwitch defaultChecked />Follow the OS</label></Guard>
        <Guard name="origin-table"><div id="proof-origin-table" className="w-80"><OriginTable><OriginTableHeader><OriginTableRow><OriginTableHead>Preset</OriginTableHead><OriginTableHead>Radius</OriginTableHead></OriginTableRow></OriginTableHeader><OriginTableBody><OriginTableRow><OriginTableCell>Neutral</OriginTableCell><OriginTableCell>0.625rem</OriginTableCell></OriginTableRow></OriginTableBody></OriginTable></div></Guard>
        <Guard name="origin-tabs"><div id="proof-origin-tabs"><OriginTabs defaultValue="a"><OriginTabsList><OriginTabsTab value="a">Roles</OriginTabsTab><OriginTabsTab value="b">Type</OriginTabsTab></OriginTabsList><OriginTabsPanel value="a">Both modes.</OriginTabsPanel><OriginTabsPanel value="b">Three fonts.</OriginTabsPanel></OriginTabs></div></Guard>
        <Guard name="origin-textarea"><div id="proof-origin-textarea" className="w-64"><OriginTextarea aria-label="Notes" placeholder="Notes" /></div></Guard>
        <Guard name="origin-toast"><div id="proof-origin-toast"><OriginToastProvider><OriginAnchoredToastProvider><span className="text-sm">The page's toast providers (the particles' toasts show here).</span></OriginAnchoredToastProvider></OriginToastProvider></div></Guard>
        <Guard name="origin-toggle"><div id="proof-origin-toggle"><OriginToggle aria-label="Bold">B</OriginToggle></div></Guard>
        <Guard name="origin-toggle-group"><div id="proof-origin-toggle-group"><OriginToggleGroup defaultValue={["l"]}><OriginToggleGroupItem value="l">Left</OriginToggleGroupItem><OriginToggleGroupItem value="r">Right</OriginToggleGroupItem></OriginToggleGroup></div></Guard>
        <Guard name="toolbar"><div id="proof-origin-toolbar"><OriginToolbar aria-label="Formatting"><OriginToolbarGroup><OriginToolbarButton render={<OriginButton size="sm" variant="ghost" />}>Bold</OriginToolbarButton></OriginToolbarGroup><OriginToolbarSeparator orientation="vertical" /><OriginToolbarGroup><OriginToolbarButton render={<OriginButton size="sm" />}>Save</OriginToolbarButton></OriginToolbarGroup></OriginToolbar></div></Guard>
        <Guard name="origin-tooltip"><div id="proof-origin-tooltip"><OriginTooltipProvider><OriginTooltip><OriginTooltipTrigger render={<OriginButton variant="outline" />}>Hover</OriginTooltipTrigger><OriginTooltipPopup>A tooltip</OriginTooltipPopup></OriginTooltip></OriginTooltipProvider></div></Guard>`;

const WIDE_FAMILIES = new Set(["table", "frame", "toolbar", "calendar", "date-picker"]);

/** The families, in the catalog's order. */
function originFamilies(): Map<string, string[]> {
  const families = new Map<string, string[]>();
  for (const p of originParticles()) families.set(p.family, [...(families.get(p.family) ?? []), p.name]);
  return families;
}

const familyTitle = (family: string) => family.charAt(0).toUpperCase() + family.slice(1).replace(/-/g, " ");

/**
 * The default page's Origin UI section (text): a specimen per primitive, then an index of the particle pages. The 510
 * particles are drawn on pages of their own, one per family (`?origin=<family>`, or `?origin=all` for every family on
 * one page): on the default page they made it four times larger and its audit (foundry check --states) run about 18
 * minutes per preset, past E10's five.
 */
export function originProofSection(): string {
  const links = [...originFamilies().entries()]
    .map(([family, names]) => `          <a id="proof-origin-family-${family}" className="underline" href="?origin=${family}">${familyTitle(family)} (${names.length})</a>`)
    .join("\n");
  return [
    `      <Section title="Origin UI: the whole set">${PRIMITIVES}\n      </Section>`,
    `      <Section title="Origin UI particles: one page per family">`,
    `        <nav id="proof-origin-families" aria-label="Origin UI particle families" className="flex flex-wrap gap-x-4 gap-y-1 text-sm">`,
    `          <a id="proof-origin-family-all" className="underline" href="?origin=all">All 510</a>`,
    links,
    `        </nav>`,
    `      </Section>`,
  ].join("\n");
}

/**
 * The particle pages (text): `OriginParticlesPage` draws the family a URL names (`?origin=<family>`, or `all`), each particle
 * whole, its root `proof-origin-<name>`, inside the page's toast providers (coss's toast particles show their toasts
 * through them). The proof's default export picks it when the URL asks.
 */
export function originParticlesPage(): string {
  const sections = [...originFamilies().entries()].map(([family, names]) => {
    const w = WIDE_FAMILIES.has(family) ? "w-full" : "w-80 max-w-full";
    const items = names.map((n) => `            <Guard name="${n}"><div id="proof-origin-${n}" className="${w}">{<${particleBinding(n)} />}</div></Guard>`).join("\n");
    return `        {(all || family === "${family}") && (\n          <Section title="Origin UI particles: ${familyTitle(family)}">\n${items}\n          </Section>\n        )}`;
  });
  return `
/** Origin UI's particles, one family per page (?origin=<family>, or all). */
function OriginParticlesPage({ family }: { family: string }) {
  const all = family === "all"
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-10 p-8">
      <ThemeFonts />
      <header className="flex flex-col gap-2">
        <h1 id="proof-origin-h1" className="text-h1">{THEME_NAME}: Origin UI particles</h1>
        <p id="proof-origin-body">{all ? "Every family" : family}, installed from this theme's registry. <a className="underline" href="?">Back to the proof page</a></p>
      </header>
      <OriginToastProvider>
        <OriginAnchoredToastProvider>
${sections.join("\n")}
        </OriginAnchoredToastProvider>
      </OriginToastProvider>
    </main>
  )
}
`;
}
