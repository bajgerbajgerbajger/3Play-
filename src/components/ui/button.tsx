"use client"

import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-xl border border-transparent bg-clip-padding text-sm font-semibold whitespace-nowrap transition-all duration-300 outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "border-red-500/60 bg-gradient-to-r from-red-700 via-red-600 to-red-500 text-white shadow-[0_12px_30px_rgba(220,38,38,0.28)] hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(220,38,38,0.36)] [a]:hover:text-white",
        outline:
          "border-red-500/30 bg-black/70 text-zinc-100 hover:border-red-400/60 hover:bg-zinc-950 hover:text-white aria-expanded:border-red-400/60 aria-expanded:bg-zinc-950 aria-expanded:text-white dark:border-red-500/30 dark:bg-black/60 dark:hover:bg-zinc-950",
        secondary:
          "border border-zinc-800 bg-zinc-900 text-zinc-100 hover:border-zinc-700 hover:bg-zinc-800 aria-expanded:border-zinc-700 aria-expanded:bg-zinc-800",
        ghost:
          "text-zinc-300 hover:bg-red-500/10 hover:text-white aria-expanded:bg-red-500/10 aria-expanded:text-white dark:hover:bg-red-500/10",
        destructive:
          "border border-red-500/40 bg-red-950/70 text-red-100 hover:bg-red-900/80 focus-visible:border-red-400 focus-visible:ring-red-500/30 dark:bg-red-950/70 dark:hover:bg-red-900/80",
        link: "text-red-400 underline-offset-4 hover:text-red-300 hover:underline",
      },
      size: {
        default:
          "h-10 gap-1.5 px-4 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        xs: "h-7 gap-1 rounded-lg px-2.5 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-9 gap-1 rounded-xl px-3 text-[0.8rem] in-data-[slot=button-group]:rounded-xl has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-12 gap-2 px-5 text-sm has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        icon: "size-8",
        "icon-xs":
          "size-7 rounded-lg in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8 rounded-xl in-data-[slot=button-group]:rounded-xl",
        "icon-lg": "size-10 rounded-xl",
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
