import { forwardRef, type ButtonHTMLAttributes } from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

/** shadcn/ui-style button, restyled with the ledger tokens. */
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md text-[13px] font-medium select-none cursor-pointer " +
    "transition-[background-color,color,border-color,scale,box-shadow] duration-150 ease-out " +
    "active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 " +
    "focus-visible:outline-[1.5px] focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] no-underline",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--fg)] text-[var(--bg)] hover:bg-[color-mix(in_srgb,var(--fg)_85%,var(--bg))] shadow-[0_1px_0_rgb(0_0_0/0.08)]",
        accent:
          "btn-accent bg-[var(--ink)] text-[var(--on-ink)] hover:bg-[color-mix(in_srgb,var(--ink)_86%,var(--fg))] shadow-[0_1px_0_rgb(0_0_0/0.08),0_0_18px_color-mix(in_srgb,var(--ink)_25%,transparent)]",
      },
      size: {
        default: "h-8 px-3.5",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
)

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  },
)
Button.displayName = "Button"
