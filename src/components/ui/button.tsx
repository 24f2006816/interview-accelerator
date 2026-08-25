import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const buttonVariants = cva("inline-flex items-center justify-center rounded-xl font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50", {
  variants: {
    variant: { primary: "bg-brand-600 text-white hover:bg-brand-700", secondary: "bg-brand-50 text-brand-700 hover:bg-brand-100", outline: "border border-slate-200 bg-white text-ink hover:bg-slate-50", ghost: "text-muted hover:bg-slate-100" },
    size: { sm: "h-9 px-3 text-sm", md: "h-11 px-4", lg: "h-12 px-5 text-base" },
  }, defaultVariants: { variant: "primary", size: "md" },
});

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants> & { asChild?: boolean };
export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
