import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button relative inline-flex shrink-0 items-center justify-center gap-2 overflow-hidden border border-transparent bg-clip-padding text-label-lg whitespace-nowrap transition-colors duration-150 ease-out outline-none select-none focus-visible:ring-2 focus-visible:ring-ring/70 focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:pointer-events-none disabled:opacity-40 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "btn-ink btn-sheen rounded-button",
        inverted: "btn-ink btn-sheen rounded-button",
        active: "btn-active btn-sheen rounded-button text-white-pure",
        royal: "btn-active btn-sheen rounded-button text-white-pure",
        secondary:
          "rounded-button border-outline-subtle bg-surface-tertiary text-on-surface hover:bg-surface-hover",
        outline:
          "rounded-control border-outline bg-surface-secondary text-on-surface hover:border-outline-strong hover:bg-surface-tertiary",
        ghost:
          "rounded-control text-on-surface-secondary hover:bg-surface-tertiary hover:text-on-surface",
        destructive:
          "rounded-control border-error/20 bg-error-soft text-on-error-soft hover:bg-error-soft/80",
        danger:
          "rounded-control border-error/20 bg-error-soft text-on-error-soft hover:bg-error-soft/80",
        link: "text-novrah-blue underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-5",
        sm: "h-8 gap-1.5 px-3.5 text-label-sm",
        xs: "h-6 gap-1 px-2.5 text-label-sm",
        lg: "h-12 px-6 text-body-md",
        icon: "size-10 rounded-control",
        "icon-sm": "size-8 rounded-control",
        "icon-xs": "size-6 rounded-control",
        "icon-lg": "size-11 rounded-control",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
