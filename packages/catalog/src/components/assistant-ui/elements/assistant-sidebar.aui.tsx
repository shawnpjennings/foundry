import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@foundry/catalog/components/ui/resizable";
import type { FC, PropsWithChildren } from "react";

import { Thread } from "@foundry/catalog/components/assistant-ui/elements/thread.aui";

export const AssistantSidebar: FC<PropsWithChildren> = ({ children }) => {
  return (
    <ResizablePanelGroup orientation="horizontal">
      <ResizablePanel>{children}</ResizablePanel>
      <ResizableHandle />
      <ResizablePanel>
        <Thread />
      </ResizablePanel>
    </ResizablePanelGroup>
  );
};
