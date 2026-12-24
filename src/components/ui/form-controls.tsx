import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      className={cn(
        "flex h-9 w-full rounded-[4px] border border-white/[0.18] bg-[#151129] px-3 py-1.5 text-sm text-white placeholder:text-[#767091] focus-visible:outline-none focus-visible:border-[#5B82E6] focus-visible:ring-1 focus-visible:ring-[#2B59C3] disabled:cursor-not-allowed disabled:opacity-50",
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
      "flex min-h-[84px] w-full rounded-[4px] border border-white/[0.18] bg-[#151129] px-3 py-2 text-sm text-white placeholder:text-[#767091] focus-visible:outline-none focus-visible:border-[#5B82E6] focus-visible:ring-1 focus-visible:ring-[#2B59C3] disabled:cursor-not-allowed disabled:opacity-50",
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
      "flex h-9 w-full rounded-[4px] border border-white/[0.18] bg-[#151129] px-3 py-1.5 text-sm text-white focus-visible:outline-none focus-visible:border-[#5B82E6] focus-visible:ring-1 focus-visible:ring-[#2B59C3] disabled:cursor-not-allowed disabled:opacity-50",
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
      className={cn("block text-[11px] font-medium uppercase tracking-wider text-[#A8A3C2] mb-1.5", className)}
      {...props}
    />
  )
);
Label.displayName = "Label";
