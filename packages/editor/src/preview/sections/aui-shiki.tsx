// assistant-ui's Shiki highlighter (foundry-d16), in a module of its own so Shiki loads when the sink mounts this
// element, not with the other Renderers (./aui.tsx, ./later.tsx; foundry-p8c). Shiki loads one grammar per language
// shown (ts, css). The root carries `foundry-aui-shiki-highlighter`. Nothing here names a colour.
import { SyntaxHighlighter as ShikiAui } from "@foundry/catalog/components/assistant-ui/elements/shiki-highlighter.aui";
import { SyntaxHighlighter as Shiki } from "@foundry/catalog/components/assistant-ui/elements/shiki-highlighter";
import { Rendered, TS, id } from "./aui-rendered";

export function ShikiHighlighterSpecimen() {
  return (
    <div {...id("shiki-highlighter")} className="flex flex-col gap-3">
      <Rendered markdown={`Shiki, in the theme's code roles:\n\n${TS}`} components={{ SyntaxHighlighter: ShikiAui }} />
      <Shiki language="css" code={":root {\n  --primary: oklch(0.45 0.2 264);\n  --radius: 0.625rem;\n}"} />
    </div>
  );
}
