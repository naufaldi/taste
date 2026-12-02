import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"
import "./button.css"

const buttonVariants = cva(
  "taste-button inline-flex min-h-11 min-w-11 items-center justify-center gap-2 text-sm font-[number:var(--weight-strong)] whitespace-nowrap select-none [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "taste-button-primary",
        outline: "taste-button-outline",
        secondary: "taste-button-secondary",
        ghost: "taste-button-ghost",
        destructive: "taste-button-danger",
        link: "underline-offset-4 hover:underline",
      },
      size: {
        default: "px-4",
        xs: "px-2",
        sm: "px-3",
        lg: "px-5",
        icon: "size-11",
        "icon-xs": "size-11",
        "icon-sm": "size-11",
        "icon-lg": "size-11 [&_svg]:size-5",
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
  asChild = false,
  type = "button",
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      type={asChild ? undefined : type}
      {...props}
    />
  )
}

export { Button, buttonVariants }
