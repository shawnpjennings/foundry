// assistant-ui, the owner's set (foundry-d16): what the Renderers specimens share (./aui-specimens-6.tsx, ./aui-shiki.tsx,
// ./aui-mermaid.tsx): one assistant message on the static local runtime, its text drawn by MarkdownText.
import type { ComponentProps } from "react";
import {
  MessagePrimitive, StaticRuntime, ThreadPrimitive, done, type ThreadMessageLike,
} from "@foundry/catalog/components/assistant-ui/static-runtime";
import { MarkdownText } from "@foundry/catalog/components/assistant-ui/elements/markdown-text";

export const id = (slug: string) => ({ "data-testid": `foundry-aui-${slug}` });
export type MarkdownComponents = NonNullable<ComponentProps<typeof MarkdownText>["components"]>;

/** One assistant message on the static runtime, its text drawn by MarkdownText with these components. */
export function Rendered({ slug, markdown, components }: { slug?: string; markdown: string; components?: MarkdownComponents }) {
  const initial: readonly ThreadMessageLike[] = [{ id: "rendered-a", role: "assistant", content: markdown, metadata: done() }];
  return (
    <div {...(slug ? id(slug) : {})} className="rounded-xl border border-border bg-background p-3 text-sm text-foreground">
      <StaticRuntime initial={initial}>
        <ThreadPrimitive.Root>
          <ThreadPrimitive.Viewport autoScroll={false}>
            <ThreadPrimitive.Messages>
              {() => (
                <MessagePrimitive.Root>
                  <MessagePrimitive.Parts components={{ Text: () => <MarkdownText components={components} /> }} />
                </MessagePrimitive.Root>
              )}
            </ThreadPrimitive.Messages>
          </ThreadPrimitive.Viewport>
        </ThreadPrimitive.Root>
      </StaticRuntime>
    </div>
  );
}

export const TS = "```ts\nconst ratio = (a: number, b: number) =>\n  (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);\n// 4.5 or more passes for body text\nexport const passes = ratio(1, 0.18) >= 4.5;\n```";
