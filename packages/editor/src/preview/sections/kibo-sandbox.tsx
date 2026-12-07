// Kibo UI's sandbox (foundry-mnp), in a module of its own so Sandpack and CodeMirror load when the sink mounts this
// item, not with the rest of the Kibo set (./kibo.tsx, ./later.tsx; foundry-p8c). It runs no bundler: its preview
// needs CodeSandbox's network, so that tab shows a local panel. Its code editor starts with the specimen
// (`initMode="immediate"`): Sandpack's default swaps a static listing for CodeMirror only once the editor scrolls into
// view, so the sink was not the same without a scroll (foundry-6as). The root carries `foundry-kibo-sandbox`.
import {
  SandboxCodeEditor, SandboxConsole, SandboxFileExplorer, SandboxLayout, SandboxProvider, SandboxTabs, SandboxTabsContent,
  SandboxTabsList, SandboxTabsTrigger,
} from "@foundry/catalog/components/kibo-ui/sandbox/index";

const id = (item: string) => ({ "data-testid": `foundry-kibo-${item}` });

const SANDBOX_FILES = {
  "/App.tsx": `export default function App() {
  return <button className="theme-button">Switch theme</button>;
}`,
  "/styles.css": `.theme-button {
  background: var(--primary);
  color: var(--primary-foreground);
}`,
};

export function SandboxSpecimen() {
  return (
    <div className="h-72" {...id("sandbox")}>
      <SandboxProvider files={SANDBOX_FILES} options={{ autorun: false, activeFile: "/App.tsx" }} template="react-ts">
        <SandboxLayout>
          <SandboxTabs defaultValue="code">
            <SandboxTabsList>
              <SandboxTabsTrigger value="code">Code</SandboxTabsTrigger>
              <SandboxTabsTrigger value="preview">Preview</SandboxTabsTrigger>
              <SandboxTabsTrigger value="console">Console</SandboxTabsTrigger>
            </SandboxTabsList>
            <SandboxTabsContent value="code">
              <div className="flex h-full">
                <div className="w-40 shrink-0 border-r">
                  <SandboxFileExplorer />
                </div>
                <div className="min-w-0 flex-1">
                  <SandboxCodeEditor showTabs={false} initMode="immediate" />
                </div>
              </div>
            </SandboxTabsContent>
            <SandboxTabsContent value="preview">
              <div className="flex h-full items-center justify-center p-6 text-center text-muted-foreground text-sm">
                The preview runs in CodeSandbox's bundler, which needs the network. The studio stays offline, so the sandbox
                shows its code, files and console here.
              </div>
            </SandboxTabsContent>
            <SandboxTabsContent value="console">
              <SandboxConsole />
            </SandboxTabsContent>
          </SandboxTabs>
        </SandboxLayout>
      </SandboxProvider>
    </div>
  );
}
