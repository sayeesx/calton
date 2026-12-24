import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-[#0D99FF]/30 bg-[#0D99FF]/12 text-[#38BDF8]",
        navy: "border-white/[0.12] bg-white/[0.06] text-neutral-200",
        neutral: "border-white/[0.1] bg-white/[0.05] text-neutral-300",
        success: "border-emerald-500/30 bg-emerald-500/12 text-emerald-400",
        warning: "border-amber-500/30 bg-amber-500/12 text-amber-300",
        danger: "border-red-500/30 bg-red-500/12 text-red-400",
        info: "border-[#0D99FF]/30 bg-[#0D99FF]/12 text-[#38BDF8]",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
