"use client";

import {
  Panel,
  PanelGroup,
  PanelResizeHandle,
} from "react-resizable-panels";
import { cn } from "@/lib/utils";

export const ResizablePanelGroup = PanelGroup;
export const ResizablePanel = Panel;

export function ResizableHandle({
  withHandle = false,
  className,
  ...props
}: React.ComponentProps<typeof PanelResizeHandle> & {
  withHandle?: boolean;
}) {
  return (
    <PanelResizeHandle
      className={cn(
        "relative flex w-px items-center justify-center bg-stone-200 data-[panel-group-direction=vertical]:h-px data-[panel-group-direction=vertical]:w-full",
        className,
      )}
      {...props}
    >
      {withHandle ? (
        <div className="z-10 flex h-8 w-3 items-center justify-center rounded-sm border border-stone-300 bg-stone-50">
          <span className="h-4 w-0.5 rounded-full bg-stone-400" />
        </div>
      ) : null}
    </PanelResizeHandle>
  );
}
