import type * as React from "react"

import { cn } from "lib/utils"

/** A panel. Only the last panel among its siblings underlines its title. */
function Card({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      className={cn(
        "group/panel flex w-full max-w-(--breakpoint-md) flex-1 flex-col rounded-lg border bg-card text-card-foreground shadow-sm",
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("flex items-center gap-4 p-4", className)}
      {...props}
    />
  )
}

function CardTitle({ className, children, ...props }: React.ComponentProps<"h2">) {
  return (
    <h2
      className={cn(
        "mb-2 border-b-4 border-transparent pb-1 text-2xl font-bold tracking-tight group-last-of-type/panel:border-primary",
        className
      )}
      {...props}
    >
      {children}
    </h2>
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex flex-auto flex-col overflow-auto", className)} {...props} />
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn("p-4", className)}
      {...props}
    />
  )
}

export { Card, CardHeader, CardFooter, CardTitle, CardContent }
