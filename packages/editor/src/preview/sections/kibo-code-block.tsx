// Kibo UI's code block (foundry-mnp), in a module of its own so Shiki (and the filename logos) load when the sink
// mounts this item, not with the rest of the Kibo set (./kibo.tsx, ./later.tsx; foundry-p8c). Shiki loads one grammar
// per language shown (tsx, css). The root carries `foundry-kibo-code-block`; its language list `-popup`.
import {
  type BundledLanguage, CodeBlock, CodeBlockBody, CodeBlockContent, CodeBlockCopyButton, CodeBlockFilename, CodeBlockFiles,
  CodeBlockHeader, CodeBlockItem, CodeBlockSelect, CodeBlockSelectContent, CodeBlockSelectItem, CodeBlockSelectTrigger,
  CodeBlockSelectValue,
} from "@foundry/catalog/components/kibo-ui/code-block/index";

const id = (item: string) => ({ "data-testid": `foundry-kibo-${item}` });

const CODE = [
  {
    language: "tsx",
    filename: "theme-switch.tsx",
    code: `import { Button } from "@/components/ui/button"

// Every colour below is a token the theme sets.
export function ThemeSwitch({ onSwitch }: { onSwitch: () => void }) {
  const label = "Switch theme" // [!code highlight]
  return <Button onClick={onSwitch}>{label}</Button>
}`,
  },
  {
    language: "css",
    filename: "tokens.css",
    code: `:root {
  --radius: 0.625rem; /* the corner ladder starts here */
  --primary: var(--brand); // [!code ++]
  --primary: var(--brand-old); // [!code --]
}`,
  },
] as const;

export function CodeBlockSpecimen() {
  return (
    <div {...id("code-block")}>
      <CodeBlock data={[...CODE]} defaultValue="tsx">
        <CodeBlockHeader>
          <CodeBlockFiles>
            {(item) => (
              <CodeBlockFilename key={item.language} value={item.language}>
                {item.filename}
              </CodeBlockFilename>
            )}
          </CodeBlockFiles>
          <CodeBlockSelect>
            <CodeBlockSelectTrigger aria-label="Language">
              <CodeBlockSelectValue />
            </CodeBlockSelectTrigger>
            <CodeBlockSelectContent data-testid="foundry-kibo-code-block-popup">
              {(item) => (
                <CodeBlockSelectItem key={item.language} value={item.language}>
                  {item.language}
                </CodeBlockSelectItem>
              )}
            </CodeBlockSelectContent>
          </CodeBlockSelect>
          <CodeBlockCopyButton />
        </CodeBlockHeader>
        <CodeBlockBody>
          {(item) => (
            <CodeBlockItem key={item.language} value={item.language}>
              <CodeBlockContent language={item.language as BundledLanguage}>{item.code}</CodeBlockContent>
            </CodeBlockItem>
          )}
        </CodeBlockBody>
      </CodeBlock>
    </div>
  );
}
