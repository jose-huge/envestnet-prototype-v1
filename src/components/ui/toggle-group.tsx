import * as React from 'react'
import * as ToggleGroupPrimitive from '@radix-ui/react-toggle-group'
import { cn } from '@/lib/utils'

function ToggleGroup({ className, children, ...props }: React.ComponentProps<typeof ToggleGroupPrimitive.Root>) {
  return (
    <ToggleGroupPrimitive.Root data-slot="toggle-group" className={cn('bg-foreground/10 border-foreground/15 grid w-full auto-cols-fr grid-flow-col gap-1 rounded-lg border p-1', className)} {...props}>
      {children}
    </ToggleGroupPrimitive.Root>
  )
}

function ToggleGroupItem({ className, children, ...props }: React.ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  return (
    <ToggleGroupPrimitive.Item
      data-slot="toggle-group-item"
      className={cn(
        'text-foreground/75 hover:bg-foreground/10 hover:text-foreground data-[state=on]:bg-background data-[state=on]:text-foreground inline-flex h-8 items-center justify-center rounded-md px-3 text-sm font-medium transition-all data-[state=on]:shadow-sm focus-visible:ring-[3px] focus-visible:ring-ring/50 outline-none',
        className,
      )}
      {...props}
    >
      {children}
    </ToggleGroupPrimitive.Item>
  )
}

export { ToggleGroup, ToggleGroupItem }
