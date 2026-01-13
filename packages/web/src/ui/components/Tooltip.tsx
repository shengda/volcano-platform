import { cn } from "../../lib/utils";
import { TooltipPosition } from "./Tooltip.types";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import React from "react";

const TooltipProvider = TooltipPrimitive.Provider;

const TooltipRoot = TooltipPrimitive.Root;

const TooltipTrigger = TooltipPrimitive.Trigger;

const TooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(({ className, sideOffset = 4, ...props }, ref) => (
  <TooltipPrimitive.Content
    ref={ref}
    sideOffset={sideOffset}
    className={cn(
      "text-popover-foreground animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 overflow-hidden rounded-md border bg-popover px-3 py-1.5 text-sm shadow-md",
      className,
    )}
    {...props}
  />
));
TooltipContent.displayName = TooltipPrimitive.Content.displayName;

export const Tooltip = ({
  title,
  description,
  children,
  className,
  triggerClassName,
}: Readonly<
  React.PropsWithChildren & {
    /** Tooltip title (smaller text with light contrast) */
    title?: string;
    /** Tooltip des (smaller text with light contrast) */
    description?: React.ReactNode;
    /** @deprecated Position on which the tooltip will render relative to the passed children */
    position?: TooltipPosition;
    className?: string;
    triggerClassName?: string;
  }
>) => {
  return (
    <TooltipProvider delayDuration={100}>
      <TooltipRoot open={title || description ? undefined : false}>
        <TooltipTrigger className={cn("cursor-default", triggerClassName)}>
          {children}
        </TooltipTrigger>
        <TooltipContent className={className}>
          {title !== undefined && (
            <p className="text-heading text-sm font-medium">{title}</p>
          )}
          <div className="mt-1 text-sm text-body">{description}</div>
        </TooltipContent>
      </TooltipRoot>
    </TooltipProvider>
  );
};
