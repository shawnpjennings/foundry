"use client";

// Kibo UI Snippet — installed with shadcn@4.21.0 from @kibo-ui/snippet (MIT). Foundry patch (foundry-mnp): Button and
// Tabs re-pointed at the catalog's core files (J12; the CLI turned the content's `asChild` into Base UI's `render`);
// the command sits on the code surface (`code-background` / `code-foreground`, the bundle's code theme) instead of
// `background`; copy / check → the catalog Icon; the copy button also shows on keyboard focus, not only on hover.
import {
  type ComponentProps,
  cloneElement,
  type HTMLAttributes,
  type ReactElement,
  useState,
} from "react";
import { Icon } from "@foundry/catalog/components/icon";
import { Button } from "@foundry/catalog/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@foundry/catalog/components/ui/tabs";
import { cn } from "@foundry/catalog/lib/utils";

export type SnippetProps = ComponentProps<typeof Tabs>;

export const Snippet = ({ className, ...props }: SnippetProps) => (
  <Tabs
    className={cn(
      "group w-full gap-0 overflow-hidden rounded-md border",
      className
    )}
    {...props}
  />
);

export type SnippetHeaderProps = HTMLAttributes<HTMLDivElement>;

export const SnippetHeader = ({ className, ...props }: SnippetHeaderProps) => (
  <div
    className={cn(
      "flex flex-row items-center justify-between border-b bg-secondary p-1",
      className
    )}
    {...props}
  />
);

export type SnippetCopyButtonProps = ComponentProps<typeof Button> & {
  asChild?: boolean;
  value: string;
  onCopy?: () => void;
  onError?: (error: Error) => void;
  timeout?: number;
};

export const SnippetCopyButton = ({
  asChild,
  value,
  onCopy,
  onError,
  timeout = 2000,
  children,
  ...props
}: SnippetCopyButtonProps) => {
  const [isCopied, setIsCopied] = useState(false);

  const copyToClipboard = () => {
    if (
      typeof window === "undefined" ||
      !navigator.clipboard.writeText ||
      !value
    ) {
      return;
    }

    navigator.clipboard.writeText(value).then(() => {
      setIsCopied(true);
      onCopy?.();

      setTimeout(() => setIsCopied(false), timeout);
    }, onError);
  };

  if (asChild) {
    return cloneElement(children as ReactElement, {
      // @ts-expect-error - we know this is a button
      onClick: copyToClipboard,
    });
  }

  const icon = (
    <Icon
      data-foundry-icon="functional"
      name={isCopied ? "check" : "copy"}
      size={14}
    />
  );

  return (
    <Button
      aria-label={isCopied ? "Copied" : "Copy"}
      className="opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100"
      onClick={copyToClipboard}
      size="icon"
      variant="ghost"
      {...props}
    >
      {children ?? icon}
    </Button>
  );
};

export type SnippetTabsListProps = ComponentProps<typeof TabsList>;

export const SnippetTabsList = TabsList;

export type SnippetTabsTriggerProps = ComponentProps<typeof TabsTrigger>;

export const SnippetTabsTrigger = ({
  className,
  ...props
}: SnippetTabsTriggerProps) => (
  <TabsTrigger className={cn("gap-1.5", className)} {...props} />
);

export type SnippetTabsContentProps = ComponentProps<typeof TabsContent>;

export const SnippetTabsContent = ({
  className,
  children,
  ...props
}: SnippetTabsContentProps) => (
  <TabsContent
    className={cn(
      "mt-0 bg-code-background p-4 text-code-foreground text-sm",
      className
    )}
    {...props}
    render={<pre className="truncate" />}
  >
    {children}
  </TabsContent>
);
