import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "bg-[#A88332]/12 text-[#856522]",
        secondary: "bg-[#F4F4F5] text-[#27272A]",
        success: "bg-emerald-50 text-emerald-700 border border-emerald-200/70",
        warning: "bg-amber-50 text-amber-700 border border-amber-200/70",
        danger: "bg-red-50 text-red-700 border border-red-200/70",
        outline: "border border-[#E5E7EB] text-[#71717A] bg-white",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
