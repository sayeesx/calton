import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-[4px] border px-2 py-0.5 text-[11px] font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-[#2B59C3]/50 bg-[#2B59C3]/20 text-[#9BB8FF]",
        navy: "border-white/[0.16] bg-white/[0.06] text-[#EAE8F2]",
        neutral: "border-white/[0.14] bg-white/[0.05] text-[#D5D2E3]",
        success: "border-emerald-500/35 bg-emerald-500/15 text-emerald-300",
        warning: "border-amber-500/35 bg-amber-500/15 text-amber-300",
        danger: "border-red-500/35 bg-red-500/15 text-red-300",
        info: "border-[#2B59C3]/50 bg-[#2B59C3]/20 text-[#9BB8FF]",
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
