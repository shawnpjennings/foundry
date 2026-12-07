// The chat thread of the Registries gallery (K4 AC 3, foundry-mwz; foundry-d16): assistant-ui's own `thread` item
// (components/assistant-ui/elements/thread.aui.tsx) on the static local runtime (components/assistant-ui/static-runtime): a user message, an
// assistant message with a code block, a tool call waiting for approval, and the composer with a draft in it. The code
// block is coloured with the bundle's code roles (components/assistant-ui/code-highlighter) and the tool call's UI is
// the approval card, registered for `run_command` and shown on its own (outside the tool group). The contract's ids
// (CONTRACT § Studio → Registries, ./aui-ids.ts) sit on the thread's parts. Rendered with the gallery (not after it):
// K4's specs read it as soon as the gallery is on screen.
import { useMemo, useState, type ComponentProps, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { ApprovalCard, type ApprovalState } from "@foundry/catalog/components/assistant-ui/elements/approval-card";
import { MarkdownText } from "@foundry/catalog/components/assistant-ui/elements/markdown-text";
import { Thread } from "@foundry/catalog/components/assistant-ui/elements/thread.aui";
import { makeSyntaxHighlighter } from "@foundry/catalog/components/assistant-ui/code-highlighter";
import { AI_IDS } from "./aui-ids";
import {
  StaticRuntime, done, type TextMessagePartComponent, type ThreadMessageLike, type ToolCallMessagePartComponent,
} from "@foundry/catalog/components/assistant-ui/static-runtime";

export { AI_IDS };

export const K4_MESSAGES: readonly ThreadMessageLike[] = [
  {
    id: "user-1",
    role: "user",
    content: "Does the send button follow my accent colour? Show me where it comes from.",
  },
  {
    id: "assistant-1",
    role: "assistant",
    content: [
      {
        type: "text",
        text:
          "Yes. It is the catalog's primary button, so its fill is the theme's `--primary`, like every primary action:\n\n" +
          "```ts\n" +
          "const send = document.querySelector('[data-slot=\"button\"]');\n" +
          "// the fill is whatever the theme calls primary\n" +
          "const fill = getComputedStyle(send).backgroundColor;\n" +
          "export const radius = 8;\n" +
          "```\n\n" +
          "I can export the theme so your app reads the same tokens.",
      },
      {
        type: "tool-call",
        toolCallId: "call-export",
        toolName: "run_command",
        args: { command: "foundry export theme.foundry.json --out ." },
        argsText: JSON.stringify({ command: "foundry export theme.foundry.json --out ." }),
      },
    ],
    metadata: done(),
  },
];

const CodeFence = makeSyntaxHighlighter({ "data-testid": AI_IDS.code } as ComponentPropsWithoutRef<"pre">);
const MARKDOWN = { SyntaxHighlighter: CodeFence };
const Text: TextMessagePartComponent = () => <MarkdownText components={MARKDOWN} />;

/** run_command's UI: the approval card, answered locally. */
const RunCommand: ToolCallMessagePartComponent<{ command: string }> = ({ args }) => {
  const [state, setState] = useState<ApprovalState>("request");
  return (
    <ApprovalCard
      data-testid={AI_IDS.approval}
      className="my-3"
      state={state}
      title="Run a command"
      subtitle="The assistant asks before it touches your project"
      command={args?.command ?? ""}
      onDeny={() => setState("denied")}
      onAllowOnce={() => setState("done")}
    />
  );
};

const TOOLS = { run_command: RunCommand as ToolCallMessagePartComponent };

/** The K4 chat: assistant-ui's thread on the static runtime, the contract's ids on its parts. */
export function K4Thread() {
  const components = useMemo(() => ({ Text }), []);
  return (
    <div data-testid="foundry-aui-thread" className="flex max-h-[60rem] flex-col overflow-hidden rounded-xl border border-border">
      <StaticRuntime initial={K4_MESSAGES} draft="Make the chart use my five series colours" tools={TOOLS}>
        <Thread autoFocus={false} components={components} testIds={{ thread: AI_IDS.thread, composer: AI_IDS.composer, send: AI_IDS.send }} />
      </StaticRuntime>
    </div>
  );
}

/**
 * An AUI connected item in its place: assistant-ui's thread on the static runtime, with the item wired into the
 * thread's slots (`components`) or rendered above it (`children`, inside the same runtime). Height follows the
 * conversation (no scrolling viewport), so both panes stay the same height.
 */
export function AuiThreadDemo({
  slug,
  initial,
  components,
  draft,
  tools,
  threads,
  suggestions,
  voice,
  attachments,
  children,
}: {
  /** the owner's slug when the demo is the specimen's root (its test id); none when it sits inside one. */
  slug?: string;
  initial: readonly ThreadMessageLike[];
  components?: ComponentProps<typeof Thread>["components"];
  draft?: string;
  tools?: Readonly<Record<string, ToolCallMessagePartComponent>>;
  threads?: readonly (readonly [string, string])[];
  suggestions?: readonly string[];
  voice?: ComponentProps<typeof StaticRuntime>["voice"];
  attachments?: boolean;
  children?: ReactNode;
}) {
  return (
    <div data-testid={slug ? `foundry-aui-${slug}` : undefined} className="flex max-h-[48rem] flex-col gap-2 overflow-hidden">
      <StaticRuntime initial={initial} draft={draft} tools={tools} threads={threads} suggestions={suggestions} voice={voice} attachments={attachments}>
        {children}
        <div className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-border">
          <Thread autoFocus={false} components={components} />
        </div>
      </StaticRuntime>
    </div>
  );
}
