// Skeleton — installed with shadcn@4.21.0 (base-vega), unpatched (foundry-77j): a pulse on the muted role, on the
// radius ladder.
import { cn } from "cn"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse rounded-md bg-muted", className)}
      {...props}
    />
  )
}

export { Skeleton }
