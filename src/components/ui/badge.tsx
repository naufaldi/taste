import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1.5 rounded-[var(--radius-control)] border border-transparent text-xs leading-none font-medium whitespace-nowrap [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default: "bg-surface text-text",
        secondary: "bg-surface text-text-muted",
        destructive: "text-error",
        outline: "border-line text-text",
        dot: "border-line text-text before:size-1.5 before:rounded-full before:bg-text-muted before:content-['']",
        ghost: "px-0! text-text-muted",
        link: "text-text underline-offset-4 hover:underline",
      },
      size: {
        default: "min-h-6 px-2.5",
        compact: "min-h-5 px-2",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant, size }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
