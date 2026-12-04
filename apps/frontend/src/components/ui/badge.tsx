import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit items-center rounded-full border px-2.5 py-1 text-xs font-medium leading-none whitespace-nowrap",
  {
    variants: {
      variant: {
        neutral: "border-border bg-surface-inset text-muted-foreground",

        primary: "border-primary/30 bg-primary/10 text-primary-bright",

        info: "border-info/30 bg-info-soft text-info",

        success: "border-success/30 bg-success/10 text-success",

        warning: "border-caution/30 bg-caution/10 text-caution",

        destructive: "border-destructive/30 bg-destructive/10 text-destructive",

        outline: "border-border bg-transparent text-foreground",
      },

      size: {
        sm: "px-2 py-0.5 text-[11px]",
        default: "px-2.5 py-1 text-xs",
        lg: "px-3 py-1.5 text-sm",
      },
    },

    defaultVariants: {
      variant: "neutral",
      size: "default",
    },
  },
);

type BadgeProps = ComponentProps<"span"> & VariantProps<typeof badgeVariants>;

const Badge = ({ className, variant, size, ...props }: BadgeProps) => {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant, size }), className)}
      {...props}
    />
  );
};

export { Badge, badgeVariants };
