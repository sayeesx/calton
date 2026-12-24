import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-[4px] text-xs sm:text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B59C3] focus-visible:ring-offset-2 focus-visible:ring-offset-[#100C21] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-[#2B59C3] border border-[#2B59C3] text-white hover:bg-[#3867D6] hover:border-[#3867D6]",
        white: "bg-white border border-white text-[#100C21] hover:bg-[#EAE8F2]",
        secondary: "bg-[#1B2A38] border border-white/80 text-white hover:bg-white hover:text-[#100C21]",
        outline: "border border-white/75 bg-[#1B2A38]/80 text-white hover:bg-white hover:text-[#100C21]",
        "outline-dark": "border border-white/75 bg-[#1B2A38]/80 text-white hover:bg-white hover:text-[#100C21]",
        ghost: "text-[#D5D2E3] hover:bg-white/[0.08] hover:text-white",
        destructive: "bg-red-600 border border-red-600 text-white hover:bg-red-700",
        link: "text-[#7BA4FF] underline-offset-4 hover:underline rounded-none",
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
