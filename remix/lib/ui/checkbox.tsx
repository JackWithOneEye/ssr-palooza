import type * as React from "react"

import { cn } from "lib/utils"

/** A native checkbox, so that forms also work without JavaScript. */
function Checkbox({ className, ...props }: Omit<React.ComponentProps<"input">, "type">) {
  return (
    <input
      type="checkbox"
      className={cn(
        "h-8 w-8 accent-primary enabled:cursor-pointer",
        className
      )}
      {...props}
    />
  )
}

export { Checkbox }
