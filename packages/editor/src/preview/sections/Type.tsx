// Type specimen (K3 AC 6): the bundle's scale — heading steps are the base size times the ratio to a
// power (H1 = base × ratio⁴, U2 AC 14) in the heading font (U2 AC 6) — body, secondary text, the label
// treatment, a link, K2's Blockquote (`foundry-cmp-blockquote`: the bundle's components.blockquote) and code in
// the code roles. The H1 is `foundry-specimen-h1`. shadcn core's Kbd and Direction (foundry-77j) close it: key caps in
// the body font, and a right-to-left block under Base UI's direction provider.
import type { ReactNode } from "react";
import { Blockquote, BlockquoteCaption, Label } from "@foundry/catalog";
import { SinkSection } from "./parts";
import { DirectionSpecimen, KbdSpecimen } from "./shadcn-core";

function Spec({ name, detail, children }: { name: string; detail: string; children: ReactNode }) {
  return (
    <div className="fks-spec">
      <p className="fks-spec__meta">
        <span className="fks-swatch__label">{name}</span>
        <code className="fks-key">{detail}</code>
      </p>
      {children}
    </div>
  );
}

export function Type() {
  return (
    <SinkSection id="type" title="Type specimen" lede="The heading, body and mono faces on the bundle's scale: base size times the ratio, step by step.">
      <div className="fks-specimen">
        <Spec name="H1" detail="font-heading · base × ratio⁴">
          <p className="fks-type fks-type--h1" data-testid="foundry-specimen-h1">
            Themes you can take with you
          </p>
        </Spec>
        <Spec name="H2" detail="font-heading · base × ratio³">
          <p className="fks-type fks-type--h2">Paired light and dark</p>
        </Spec>
        <Spec name="H3" detail="font-heading · base × ratio²">
          <p className="fks-type fks-type--h3">Every state, held still</p>
        </Spec>
        <Spec name="H4" detail="font-heading · base × ratio">
          <p className="fks-type fks-type--h4">Tokens, variants and rules</p>
        </Spec>
        <Spec name="Body" detail="font-body · base">
          <p className="fks-type fks-type--body">
            A theme is more than colours. It is how a button answers a press, how a field shows focus, how much room a
            list gives its items. The preview shows all of it, in both modes, from the same tokens the export writes.
          </p>
        </Spec>
        <Spec name="Small" detail="font-body · base × 0.875 · muted-foreground">
          <p className="fks-type fks-type--small">Secondary text: captions, helper lines and timestamps.</p>
        </Spec>
        <Spec name="Dim" detail="font-body · base × 0.875 · dim">
          <p className="fks-type fks-type--dim">Placeholders and disabled text.</p>
        </Spec>
        <Spec name="Label" detail="label case · label font · tracking-label">
          <Label>Email address</Label>
        </Spec>
        <Spec name="Link" detail="link">
          <p className="fks-type fks-type--body">
            Read the{" "}
            <a className="fks-link" href="#type-specimen" onClick={(e) => e.preventDefault()}>
              export guide
            </a>{" "}
            before handing the folder to an agent.
          </p>
        </Spec>
        <Spec name="Blockquote" detail="components.blockquote · rule width and colour, italic, size">
          <Blockquote data-testid="foundry-cmp-blockquote">
            Write down what a button does when it is pressed, and the theme travels with its behaviour.
            <BlockquoteCaption>Foundry design notes</BlockquoteCaption>
          </Blockquote>
        </Spec>
        <Spec name="Code" detail="font-mono · code roles">
          <pre className="fks-code">
            <code>
              <span className="fks-code__comment">{"// the theme, as the export writes it"}</span>
              {"\n"}
              <span className="fks-code__keyword">const</span> theme = <span className="fks-code__function">loadBundle</span>(
              <span className="fks-code__string">"design/bundle.foundry.json"</span>);{"\n"}
              <span className="fks-code__keyword">export</span> <span className="fks-code__keyword">const</span> radius ={" "}
              <span className="fks-code__number">8</span>;
            </code>
          </pre>
        </Spec>
        <Spec name="Kbd" detail="key caps · muted roles, body font">
          <KbdSpecimen />
        </Spec>
        <Spec name="Direction" detail="DirectionProvider · right to left">
          <DirectionSpecimen />
        </Spec>
      </div>
    </SinkSection>
  );
}
