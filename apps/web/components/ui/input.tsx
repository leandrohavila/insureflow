import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-9 w-full min-w-0 rounded-lg border border-[var(--commercial-border)] bg-[var(--commercial-card)] px-3 py-1 text-base text-[var(--commercial-ink)] shadow-none outline-none transition-[border-color,background-color,box-shadow] duration-200 file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-[var(--commercial-muted)] focus-visible:border-[var(--avila-navy-900)] focus-visible:ring-3 focus-visible:ring-[var(--avila-navy-900)]/20 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:border-input/80 dark:bg-input/25 dark:text-foreground dark:placeholder:text-muted-foreground/80 dark:focus-visible:border-primary/40 dark:focus-visible:ring-primary/20 dark:disabled:bg-input/15 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

export { Input }
