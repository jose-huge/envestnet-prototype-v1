import { useRef } from 'react'
import { PROOF_BAND, SCORES } from '@/data/content'
import { useReveal } from '@/lib/motion'
import { cn } from '@/lib/utils'

// Proof stats: one CMS entry feeds every page; every number dated. Shown as a 2x2 grid in the Explainer.
export const STATS = [
  // Four stats only. The platform-assets figure is still to lock, so it stays in the data but off the page until Envestnet confirms it.
  ...PROOF_BAND.filter((p) => p.status !== 'lock').map((p) => ({ value: p.value, label: p.label, meta: p.status === 'lock' ? 'Figure to lock' : `${p.source} · ${p.asOf}`, lock: p.status === 'lock', url: p.url })),
  ...SCORES.map((s) => ({ value: s.score, label: s.label, meta: s.source, lock: false, url: undefined as string | undefined })),
]

export function Proof({ reduced }: { reduced: boolean }) {
  const root = useRef<HTMLElement>(null)
  useReveal(root, reduced)

  return (
    <section ref={root} id="proof" aria-label="Proof" className="scroll-mt-20 border-b px-4 py-12 sm:px-6">
      <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-y-8 md:grid-cols-4">
        {STATS.map((s, i) => (
          <div data-reveal key={s.label} className={cn('flex flex-col gap-1.5 pr-6', i > 0 && 'md:border-l md:pl-6')}>
            <dd className={cn('order-1 font-display text-4xl font-semibold tracking-tight tabular-nums', s.lock && 'text-muted-foreground')}>{s.value}</dd>
            <dt className="order-2 text-sm leading-snug">{s.label}</dt>
            <p className="order-3 font-mono text-[10px] tracking-wide text-muted-foreground uppercase">
              {s.url ? (
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline decoration-dotted underline-offset-4 transition-colors hover:text-accent">{s.meta}</a>
              ) : (
                s.meta
              )}
            </p>
          </div>
        ))}
      </dl>
    </section>
  )
}
