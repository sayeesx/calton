import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      className={cn(
        "flex h-9 w-full rounded-lg border border-white/[0.12] bg-[#090B10] px-3 py-1.5 text-sm text-white placeholder:text-neutral-500 focus-visible:outline-none focus-visible:border-[#0D99FF] focus-visible:ring-1 focus-visible:ring-[#0D99FF] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  )
);
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    className={cn(
      "flex min-h-[84px] w-full rounded-lg border border-white/[0.12] bg-[#090B10] px-3 py-2 text-sm text-white placeholder:text-neutral-500 focus-visible:outline-none focus-visible:border-[#0D99FF] focus-visible:ring-1 focus-visible:ring-[#0D99FF] disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    ref={ref}
    {...props}
  />
));
Textarea.displayName = "Textarea";

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, ...props }, ref) => (
  <select
    className={cn(
      "flex h-9 w-full rounded-lg border border-white/[0.12] bg-[#090B10] px-3 py-1.5 text-sm text-white focus-visible:outline-none focus-visible:border-[#0D99FF] focus-visible:ring-1 focus-visible:ring-[#0D99FF] disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    ref={ref}
    {...props}
  />
));
Select.displayName = "Select";

export const Label = React.forwardRef<HTMLLabelElement, React.LabelHTMLAttributes<HTMLLabelElement>>(
  ({ className, ...props }, ref) => (
    <label
      ref={ref}
      className={cn("block text-[11px] font-medium uppercase tracking-wider text-neutral-400 mb-1.5", className)}
      {...props}
    />
  )
);
Label.displayName = "Label";
