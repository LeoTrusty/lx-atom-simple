"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/** Lightweight accordion via native details/summary (keyboard + a11y). */

export function Accordion({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div className={cn("divide-y divide-stone-200", className)} {...props}>
      {children}
    </div>
  );
}

export function AccordionItem({
  className,
  title,
  children,
  defaultOpen = false,
}: {
  className?: string;
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details className={cn("group py-3", className)} open={defaultOpen}>
      <summary className="cursor-pointer list-none font-medium text-stone-900 marker:content-none [&::-webkit-details-marker]:hidden">
        <span className="flex items-center justify-between gap-4">
          {title}
          <span
            aria-hidden
            className="text-stone-400 transition group-open:rotate-45"
          >
            +
          </span>
        </span>
      </summary>
      <div className="pt-2 text-sm leading-relaxed text-stone-600">
        {children}
      </div>
    </details>
  );
}
