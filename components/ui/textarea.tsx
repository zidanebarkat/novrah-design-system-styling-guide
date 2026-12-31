import * as React from "react"
import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-20 w-full rounded-input border border-outline bg-surface px-3.5 py-3 text-body-sm text-on-surface shadow-[inset_0_1px_2px_rgba(0,0,0,0.05)] transition-all duration-200 outline-none placeholder:text-on-surface-tertiary hover:border-outline-strong focus-visible:border-novrah-blue focus-visible:ring-4 focus-visible:ring-novrah-blue/15 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-4 aria-invalid:ring-destructive/15",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
