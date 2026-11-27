import { cn } from "cn"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("tile-lines rounded-md border border-border", className)}
      {...props}
    />
  )
}

export { Skeleton }
