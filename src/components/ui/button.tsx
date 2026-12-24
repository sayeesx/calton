import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full text-xs sm:text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D99FF] focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-[#0D99FF] text-white hover:bg-[#007BE5]",
        white: "bg-white text-black hover:bg-neutral-200",
        secondary: "bg-[#161B24] text-white border border-white/[0.1] hover:bg-[#1F2530]",
        outline: "border border-white/[0.15] bg-transparent text-white hover:bg-white/[0.07] hover:border-white/25",
        "outline-dark": "border border-white/[0.18] bg-white/[0.04] text-white hover:bg-white/[0.1]",
        ghost: "text-neutral-300 hover:bg-white/[0.07] hover:text-white",
        destructive: "bg-red-600 text-white hover:bg-red-700",
        link: "text-[#0D99FF] underline-offset-4 hover:underline rounded-none",
      },
      size: {
        default: "h-9 px-4 py-1.5",
        sm: "h-8 px-3 text-xs",
        lg: "h-10 px-5 text-sm",
        icon: "h-8 w-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  }
);
Button.displayName = "Button";
