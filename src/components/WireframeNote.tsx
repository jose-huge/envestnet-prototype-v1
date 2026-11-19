import { TriangleAlert } from 'lucide-react'
import { cn } from '@/lib/utils'

// The "High-fi wireframe" alert: the label and the explanation together. Shared by the prototype's toolbar
// (PrototypeFrame) and the showcase (DemosShell), so both always say the same thing.
export function WireframeNote({ className }: { className?: string }) {
  return (
    <div role="note" className={cn('flex min-w-0 flex-1 items-center gap-2.5 rounded-lg border border-warn/30 bg-warn/12 px-3 py-1.5', className)}>
      <TriangleAlert className="size-3.5 shrink-0 text-warn" aria-hidden />
      <p className="min-w-0 text-xs leading-snug text-[#4d5a67]">
        <span className="mr-1.5 font-mono text-[10px] font-semibold tracking-wide text-warn uppercase">High-fi wireframe</span>
        Shows structure, content and flow. This is not a design, and it does not recommend changes to Envestnet’s new brand or design.
      </p>
    </div>
  )
}
