// Kibo UI's editor (foundry-mnp), in a module of its own so TipTap and lowlight load when the sink mounts this item,
// not with the rest of the Kibo set (./kibo.tsx, ./later.tsx; foundry-p8c). The root carries `foundry-kibo-editor`.
import {
  EditorBubbleMenu, EditorCharacterCount, EditorClearFormatting, EditorFloatingMenu, EditorFormatBold, EditorFormatCode,
  EditorFormatItalic, EditorFormatStrike, EditorFormatUnderline, EditorLinkSelector, EditorNodeBulletList, EditorNodeCode,
  EditorNodeHeading1, EditorNodeHeading2, EditorNodeOrderedList, EditorNodeQuote, EditorNodeTaskList, EditorNodeText,
  EditorProvider, EditorSelector,
} from "@foundry/catalog/components/kibo-ui/editor/index";

const id = (item: string) => ({ "data-testid": `foundry-kibo-${item}` });

const EDITOR_CONTENT = `<h2>Release notes</h2><p>The registry export now carries <strong>every</strong> Kibo item, <em>read through the theme</em>.</p><ul><li>Select text for the bubble menu.</li><li>Type <code>/</code> on an empty line for blocks.</li></ul><pre><code class="language-ts">const theme = "neutral"</code></pre>`;

export function EditorSpecimen() {
  return (
    <div className="relative" {...id("editor")}>
      <EditorProvider
        className="h-56 w-full overflow-y-auto rounded-lg border bg-background p-4 text-sm"
        content={EDITOR_CONTENT}
        placeholder="Start typing…"
      >
        <EditorFloatingMenu>
          <EditorNodeHeading1 hideName />
          <EditorNodeBulletList hideName />
          <EditorNodeQuote hideName />
          <EditorNodeCode hideName />
        </EditorFloatingMenu>
        <EditorBubbleMenu>
          <EditorSelector title="Text">
            <EditorNodeText />
            <EditorNodeHeading1 />
            <EditorNodeHeading2 />
            <EditorNodeBulletList />
            <EditorNodeOrderedList />
            <EditorNodeTaskList />
            <EditorNodeQuote />
            <EditorNodeCode />
          </EditorSelector>
          <EditorSelector title="Format">
            <EditorFormatBold />
            <EditorFormatItalic />
            <EditorFormatUnderline />
            <EditorFormatStrike />
            <EditorFormatCode />
          </EditorSelector>
          <EditorLinkSelector />
          <EditorClearFormatting />
        </EditorBubbleMenu>
        <EditorCharacterCount.Words>Words: </EditorCharacterCount.Words>
      </EditorProvider>
    </div>
  );
}
