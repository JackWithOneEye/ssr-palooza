import type * as React from "react"

import { cn } from "lib/utils"

const fieldClassName =
  "rounded-md border border-input bg-background p-1 outline-hidden hover:bg-accent focus:border-ring"

function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(fieldClassName, className)} {...props} />
}

function Select({ className, ...props }: React.ComponentProps<"select">) {
  return <select className={cn(fieldClassName, className)} {...props} />
}

export { Input, Select, fieldClassName }
