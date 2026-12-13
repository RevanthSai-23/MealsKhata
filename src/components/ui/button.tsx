import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// Adapted from shadcn/ui to the MessKhata tokens: big tap targets (48px+), bold labels, press feedback.
const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-transparent font-bold whitespace-nowrap select-none outline-none transition-[transform,background-color,box-shadow,opacity] duration-150 ease-out-soft active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-ring/30 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-[0_12px_24px_-14px_rgb(11_56_67/0.9)] hover:bg-primary/90",
        turmeric: "bg-turmeric text-on-turmeric shadow-[0_14px_28px_-12px_rgb(224_162_27/0.7)] hover:bg-turmeric/90",
        outline: "border-border bg-card-2 text-foreground hover:bg-muted",
        secondary: "bg-primary-soft text-primary hover:bg-primary-soft/80",
        ghost: "text-foreground hover:bg-muted",
        destructive: "bg-unpaid-soft text-unpaid hover:bg-unpaid-soft/80",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-12 px-5 text-[15px]",
        sm: "h-11 rounded-xl px-4 text-sm",
        lg: "h-14 rounded-[20px] px-6 text-base",
        icon: "size-12",
        "icon-sm": "size-11 rounded-xl",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

function Button({ className, variant = "default", size = "default", ...props }: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return <ButtonPrimitive data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}

export { Button, buttonVariants };
