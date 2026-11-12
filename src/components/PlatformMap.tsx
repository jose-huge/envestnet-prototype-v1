import { useMemo, useState } from 'react'
import { Play } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { EDGES, NODES, type NodeKey, type Resolved, type TourKey } from '@/data/dial'
import { cn } from '@/lib/utils'

const neighbors = (k: NodeKey) => EDGES.flatMap(([a, b]) => (a === k ? [b] : b === k ? [a] : []))

// Beat 4: every capability, grouped by job. Lit cards float to the front (Flip) when the Dial moves.
export function PlatformMap({ resolved, onTour }: { resolved: Resolved; onTour: (t: TourKey) => void }) {
  const [hover, setHover] = useState<NodeKey | null>(null)
  const ordered = useMemo(() => {
    const lit = resolved.flow.concat(resolved.active.filter((k) => !resolved.flow.includes(k)))
    return [...lit.map((k) => NODES.find((n) => n.key === k)!), ...NODES.filter((n) => !lit.includes(n.key))]
  }, [resolved])
  const near = hover ? neighbors(hover) : []

  return (
    <section id="platform" className="dark grain grain-dark scroll-mt-20 bg-[radial-gradient(80%_60%_at_50%_0%,color-mix(in_oklch,var(--accent)_7%,transparent),transparent)] px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs tracking-[0.08em] text-muted-foreground uppercase">The platform</p>
            <h2 className="mt-4 text-[clamp(2rem,4vw,3.2rem)] leading-[1.04] font-semibold">Use one piece or the whole platform. Every piece connects.</h2>
            <p className="mt-4 text-lg text-muted-foreground">Hover a capability to see what it connects to. Open any one for a 60-second tour of the real product.</p>
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
            <Legend className="border-accent bg-accent/20" label="Lit for your answer" />
            {resolved.inUse.length > 0 && <Legend className="border-foreground/60 bg-foreground/15" label="In use at your firm" />}
            <Legend className="border-border bg-card" label="Available" />
          </div>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ordered.map((n) => {
            const lit = resolved.active.includes(n.key)
            const used = resolved.inUse.includes(n.key)
            const step = resolved.flow.indexOf(n.key)
            const isNear = near.includes(n.key)
            return (
              <button
                key={n.key}
                type="button"
                data-flip={`node-${n.key}`}
                onMouseEnter={() => setHover(n.key)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(n.key)}
                onBlur={() => setHover(null)}
                onClick={() => onTour(n.tour)}
                className={cn(
                  'group relative flex min-h-40 flex-col rounded-2xl border p-5 text-left transition-[border-color,background-color,opacity,box-shadow] duration-300',
                  lit ? 'border-accent/45 bg-accent/[0.07] shadow-[0_0_0_1px_color-mix(in_oklch,var(--accent)_20%,transparent),0_20px_60px_-30px_var(--accent)]' : 'bg-card/40',
                  !lit && !used && 'opacity-60 hover:opacity-100',
                  isNear && 'border-accent/70 opacity-100',
                  hover === n.key && 'border-foreground/40',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <Badge variant="outline" className={cn('font-mono text-[10px] tracking-wide uppercase', lit && step >= 0 && !used && resolved.inUse.length === 0 && 'pl-1')}>
                      {lit && step >= 0 && !used && resolved.inUse.length === 0 && (
                        <span className="grid size-4 place-items-center rounded-full bg-accent text-[10px] font-semibold text-accent-foreground">{step + 1}</span>
                      )}
                      {n.job}
                    </Badge>
                    {used ? (
                      <Badge variant="secondary" className="text-[10px]">In use</Badge>
                    ) : resolved.inUse.length > 0 && lit ? (
                      <Badge variant="accent" className="text-[10px]">Turn on</Badge>
                    ) : null}
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-accent opacity-80 transition-opacity group-hover:opacity-100">
                    <Play className="size-3.5 fill-current" /> Tour
                  </span>
                </div>
                <h3 className="mt-5 text-xl leading-tight font-semibold">{n.title}</h3>
                <p className="mt-1 font-mono text-[11px] tracking-wide text-muted-foreground uppercase">{n.product}</p>
                <p className="mt-3 text-sm text-muted-foreground">{n.line}</p>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className={cn('size-3 rounded-[4px] border', className)} />
      {label}
    </span>
  )
}
