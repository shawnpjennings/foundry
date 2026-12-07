"use client";

// Kibo UI Sandbox — installed with shadcn@4.21.0 from @kibo-ui/sandbox (MIT). Foundry patch (foundry-mnp):
//   - Sandpack's unstyled build (`@codesandbox/sandpack-react/unstyled`, the same components): the styled build injects
//     its stitches stylesheet (a <style> holding Sandpack's own light theme, literal colours) at run time. The look is
//     drawn here instead: Sandpack's `--sp-*` theme variables (which its CodeMirror theme reads) are set from the
//     theme's roles on the provider — the editor on `code-background` / `code-foreground`, syntax on the code roles,
//     the active line on `muted`, the caret on `primary` — and its layout, file explorer and tabs are given classes.
//     CodeMirror itself, once its editor starts, adds one <style> with its base theme to the document head (it mounts
//     styles there for a document; it has no option to stop it): reported for E10 test 4, not patched.
//   - The preview runs in CodeSandbox's bundler (an iframe from the network). Offline, as the kitchen sink is, a
//     sandbox is its code, files and console; the sink's specimen shows a local panel in the preview's place.
//   - Tabs: the stock `data-[state=active]:shadow` → the theme's `--shadow-sm`.
//   - ./process-env is imported first: Sandpack reads `process.env` when it loads, which crashes under Vite.
import "./process-env";
import type {
  CodeEditorProps,
  PreviewProps,
  SandpackLayoutProps,
  SandpackProviderProps,
} from "@codesandbox/sandpack-react/unstyled";
import {
  SandpackCodeEditor,
  SandpackConsole,
  SandpackFileExplorer,
  SandpackLayout,
  SandpackPreview,
  SandpackProvider,
} from "@codesandbox/sandpack-react/unstyled";
import type {
  ButtonHTMLAttributes,
  ComponentProps,
  HTMLAttributes,
  ReactNode,
} from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { cn } from "@foundry/catalog/lib/utils";

/**
 * Sandpack's theme variables (read by its CodeMirror theme) and its parts' look, on the theme's roles. The unstyled
 * build defines none of them.
 */
const SANDPACK_THEME = cn(
  "[--sp-colors-surface1:var(--code-background)] [--sp-colors-surface2:var(--border)] [--sp-colors-surface3:var(--muted)]",
  "[--sp-colors-accent:var(--primary)] [--sp-colors-disabled:var(--dim)] [--sp-colors-errorSurface:var(--destructive-muted)]",
  "[--sp-syntax-color-plain:var(--code-foreground)] [--sp-border-radius:var(--radius-sm)]",
  "[--sp-font-mono:var(--font-mono)] [--sp-font-lineHeight:20px] [--sp-space-1:4px] [--sp-space-4:16px] [--sp-space-5:20px]",
  "[&_.sp-syntax-keyword]:text-code-keyword [&_.sp-syntax-tag]:text-code-keyword [&_.sp-syntax-static]:text-code-number",
  "[&_.sp-syntax-string]:text-code-string [&_.sp-syntax-comment]:text-code-comment [&_.sp-syntax-comment]:italic",
  "[&_.sp-syntax-definition]:text-code-function [&_.sp-syntax-property]:text-code-function",
  "[&_.sp-syntax-plain]:text-code-foreground [&_.sp-syntax-punctuation]:text-code-foreground",
  "[&_.sp-layout]:flex [&_.sp-layout]:h-full [&_.sp-layout]:items-stretch [&_.sp-layout]:bg-code-background",
  "[&_.sp-stack]:flex [&_.sp-stack]:h-full [&_.sp-stack]:min-w-0 [&_.sp-stack]:flex-1 [&_.sp-stack]:flex-col",
  "[&_.sp-code-editor]:relative [&_.sp-code-editor]:min-h-0 [&_.sp-code-editor]:flex-1 [&_.sp-code-editor]:overflow-auto [&_.sp-code-editor]:text-code-foreground",
  "[&_.sp-cm]:h-full [&_.cm-editor]:h-full [&_.cm-scroller]:py-2 [&_.cm-scroller]:text-[13px]",
  "[&_.sp-file-explorer]:h-full [&_.sp-file-explorer]:overflow-auto [&_.sp-file-explorer]:p-2 [&_.sp-file-explorer]:text-sm",
  "[&_.sp-explorer]:flex [&_.sp-explorer]:w-full [&_.sp-explorer]:items-center [&_.sp-explorer]:gap-1 [&_.sp-explorer]:rounded-sm [&_.sp-explorer]:px-2 [&_.sp-explorer]:py-1 [&_.sp-explorer]:text-left [&_.sp-explorer]:text-muted-foreground",
  "[&_.sp-explorer:hover]:bg-muted [&_.sp-explorer:hover]:text-foreground [&_.sp-explorer[data-active=true]]:text-foreground",
  "[&_.sp-explorer_svg]:size-4 [&_.sp-explorer_svg]:shrink-0",
  "[&_.sp-console]:h-full [&_.sp-console]:overflow-auto [&_.sp-console]:font-mono [&_.sp-console]:text-xs [&_.sp-console]:text-code-foreground"
);

export type SandboxProviderProps = SandpackProviderProps;

export const SandboxProvider = ({
  className,
  ...props
}: SandpackProviderProps): ReactNode => (
  <div className={cn("size-full", SANDPACK_THEME, className)}>
    <SandpackProvider className="!size-full !max-h-none" {...props} />
  </div>
);

export type SandboxLayoutProps = SandpackLayoutProps;

export const SandboxLayout = ({
  className,
  ...props
}: SandpackLayoutProps): ReactNode => (
  <SandpackLayout
    className={cn(
      "!rounded-none !border-none !bg-transparent !h-full",
      className
    )}
    {...props}
  />
);

export type SandboxTabsContextValue = {
  selectedTab: string | undefined;
  setSelectedTab: (value: string) => void;
};

const SandboxTabsContext = createContext<SandboxTabsContextValue | undefined>(
  undefined
);

const useSandboxTabsContext = () => {
  const context = useContext(SandboxTabsContext);

  if (!context) {
    throw new Error(
      "SandboxTabs components must be used within a SandboxTabsProvider"
    );
  }

  return context;
};

export type SandboxTabsProps = HTMLAttributes<HTMLDivElement> & {
  defaultValue?: string;
  value?: string;
  onValueChange?: (value: string) => void;
};

export const SandboxTabs = ({
  className,
  defaultValue,
  value,
  onValueChange,
  ...props
}: SandboxTabsProps): ReactNode => {
  const [selectedTab, setSelectedTabState] = useState(value || defaultValue);

  useEffect(() => {
    if (value !== undefined) {
      setSelectedTabState(value);
    }
  }, [value]);

  const setSelectedTab = useCallback(
    (newValue: string) => {
      if (value === undefined) {
        setSelectedTabState(newValue);
      }
      onValueChange?.(newValue);
    },
    [value, onValueChange]
  );

  return (
    <SandboxTabsContext.Provider value={{ selectedTab, setSelectedTab }}>
      <div
        className={cn(
          "group relative flex size-full flex-col overflow-hidden rounded-lg border text-sm",
          className
        )}
        {...props}
        data-selected={selectedTab}
      >
        {props.children}
      </div>
    </SandboxTabsContext.Provider>
  );
};

export type SandboxTabsListProps = HTMLAttributes<HTMLDivElement>;

export const SandboxTabsList = ({
  className,
  ...props
}: SandboxTabsListProps): ReactNode => (
  <div
    className={cn(
      "inline-flex w-full shrink-0 items-center justify-start border-b bg-secondary p-2 text-muted-foreground",
      className
    )}
    role="tablist"
    {...props}
  />
);

export type SandboxTabsTriggerProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "onClick"
> & {
  value: string;
};

export const SandboxTabsTrigger = ({
  className,
  value,
  ...props
}: SandboxTabsTriggerProps): ReactNode => {
  const { selectedTab, setSelectedTab } = useSandboxTabsContext();

  const handleClick = useCallback(() => {
    setSelectedTab(value);
  }, [setSelectedTab, value]);

  return (
    <button
      aria-selected={selectedTab === value}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1 font-medium text-sm ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-(--shadow-sm)",
        className
      )}
      data-state={selectedTab === value ? "active" : "inactive"}
      onClick={handleClick}
      role="tab"
      {...props}
    />
  );
};

export type SandboxTabsContentProps = HTMLAttributes<HTMLDivElement> & {
  value: string;
};

export const SandboxTabsContent = ({
  className,
  value,
  ...props
}: SandboxTabsContentProps): ReactNode => {
  const { selectedTab } = useSandboxTabsContext();

  return (
    <div
      aria-hidden={selectedTab !== value}
      className={cn(
        "flex-1 overflow-y-auto ring-offset-background transition-opacity duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        selectedTab === value
          ? "h-auto w-auto opacity-100"
          : "pointer-events-none absolute h-0 w-0 opacity-0",
        className
      )}
      data-state={selectedTab === value ? "active" : "inactive"}
      role="tabpanel"
      {...props}
    />
  );
};

export type SandboxCodeEditorProps = CodeEditorProps;

export const SandboxCodeEditor = ({
  showTabs = false,
  ...props
}: SandboxCodeEditorProps): ReactNode => (
  <SandpackCodeEditor showTabs={showTabs} {...props} />
);

export type SandboxConsoleProps = Parameters<typeof SandpackConsole>[0];

export const SandboxConsole = ({
  className,
  ...props
}: SandboxConsoleProps): ReactNode => (
  <SandpackConsole className={cn("h-full", className)} {...props} />
);

export type SandboxPreviewProps = PreviewProps & {
  className?: string;
};

export const SandboxPreview = ({
  className,
  showOpenInCodeSandbox = false,
  ...props
}: SandboxPreviewProps): ReactNode => (
  <SandpackPreview
    className={cn("h-full", className)}
    showOpenInCodeSandbox={showOpenInCodeSandbox}
    {...props}
  />
);

export type SandboxFileExplorerProps = ComponentProps<
  typeof SandpackFileExplorer
>;

export const SandboxFileExplorer = ({
  autoHiddenFiles = true,
  className,
  ...props
}: SandboxFileExplorerProps): ReactNode => (
  <SandpackFileExplorer
    autoHiddenFiles={autoHiddenFiles}
    className={cn("h-full", className)}
    {...props}
  />
);
