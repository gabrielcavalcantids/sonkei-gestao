import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111315]/20 disabled:pointer-events-none disabled:opacity-45 cursor-pointer active:scale-[0.99]",
  {
    variants: {
      variant: {
        default: "bg-[#111315] text-white hover:bg-[#272A2E]",
        gold: "bg-[#A88332] text-white hover:bg-[#8F6F28]",
        secondary: "bg-[#F3F4F6] text-[#111315] hover:bg-[#E5E7EB]",
        success: "bg-[#15803D] text-white hover:bg-[#166534]",
        warning: "bg-[#B45309] text-white hover:bg-[#92400E]",
        destructive: "bg-[#DC2626] text-white hover:bg-[#B91C1C]",
        outline:
          "border border-[#E5E7EB] bg-white text-[#111315] hover:bg-[#F9FAFB]",
        ghost: "text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#111315]",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 px-3 text-xs rounded-lg",
        lg: "h-11 px-5 text-sm",
        icon: "h-9 w-9",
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
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
);
Button.displayName = "Button";
