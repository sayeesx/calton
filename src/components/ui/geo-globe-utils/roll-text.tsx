"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function RollText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-block tabular-nums transition-transform duration-200",
        className,
      )}
    >
      {text}
    </span>
  );
}
