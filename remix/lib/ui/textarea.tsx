import type * as React from "react"

import { cn } from "lib/utils"
import { fieldClassName } from "./input"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea className={cn(fieldClassName, "resize-none", className)} {...props} />
  )
}

export { Textarea }
