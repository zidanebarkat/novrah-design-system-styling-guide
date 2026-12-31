"use client"

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { cn } from "@/lib/utils"
import { CheckIcon } from "lucide-react"

function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
 "peer relative flex size-[18px] shrink-0 items-center justify-center rounded-[6px] border border-outline-strong bg-surface transition-all duration-200 outline-none group-has-disabled/field:opacity-50 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-outline-strong after:absolute after:-inset-x-3 after:-inset-y-2 hover:border-novrah-blue focus-visible:border-novrah-blue focus-visible:ring-4 focus-visible:ring-novrah-blue/20 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-4 aria-invalid:ring-destructive/20 data-checked:border-royal-violet data-checked:bg-royal-violet data-checked:text-white-pure data-checked: group-has-[:focus-visible]/field-label:data-checked:border-royal-violet",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none [&>svg]:size-3.5 [&>svg]:stroke-[3]"
      >
        <CheckIcon />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
