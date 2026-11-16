import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ChevronRight } from 'lucide-react'
import { STORIES } from '@/data/content'
import type { DialState } from '@/data/dial'
import { useReveal } from '@/lib/motion'
import { cn } from '@/lib/utils'

// Placeholder art: one calm gradient per card with a faint grid. Swap for real photography or client brand art later.
const ART = [
  'from-[oklch(0.32_0.08_200)] via-[oklch(0.24_0.06_215)] to-[oklch(0.16_0.03_250)]',
  'from-[oklch(0.34_0.12_275)] via-[oklch(0.25_0.09_270)] to-[oklch(0.16_0.04_255)]',
  'from-[oklch(0.36_0.09_165)] via-[oklch(0.26_0.06_190)] to-[oklch(0.16_0.03_240)]',
  'from-[oklch(0.3_0.07_235)] via-[oklch(0.22_0.05_250)] to-[oklch(0.15_0.02_265)]',
]

// Firms like yours: RIAs only, LibertyFi first (a simple, small-firm story). Enterprise stories stay in content.ts for later.
const stories = STORIES.filter((s) => s.segment === 'RIAs')

export function Stories({ reduced }: { dial: DialState; reduced: boolean }) {
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  useReveal(root, reduced)

  const measure = useCallback(() => {
    const el = track.current
    if (!el) return
    setEdge({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 })
  }, [])

  useEffect(() => measure(), [measure])

  useEffect(() => {
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [measure])

  const page = (dir: 1 | -1) => {
    const el = track.current
    if (!el) return
    const card = el.querySelector('figure')
    const step = (card?.getBoundingClientRect().width ?? el.clientWidth) + 24
    el.scrollBy({ left: dir * step, behavior: reduced ? ('instant' as ScrollBehavior) : 'smooth' })
  }

  const arrow = 'grid size-11 place-items-center rounded-lg border bg-card transition-colors hover:border-accent/50 hover:text-accent disabled:pointer-events-none disabled:opacity-40'

  return (
    <section ref={root} id="stories" className="scroll-mt-20 border-t bg-surface px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div data-reveal>
            <h2 className="text-[clamp(1.8rem,3.4vw,2.6rem)] leading-[1.05] font-semibold">Firms like yours</h2>
          </div>
          <div data-reveal className="flex gap-2 sm:hidden" role="group" aria-label="Scroll stories">
            <button type="button" aria-label="Previous stories" disabled={edge.start} onClick={() => page(-1)} className={arrow}>
              <ArrowLeft className="size-4" />
            </button>
            <button type="button" aria-label="Next stories" disabled={edge.end} onClick={() => page(1)} className={arrow}>
              <ArrowRight className="size-4" />
            </button>
          </div>
        </div>

        <div
          ref={track}
          onScroll={measure}
          role="region"
          aria-roledescription="carousel"
          aria-label="Customer stories"
          tabIndex={0}
          className="mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-2 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent [&::-webkit-scrollbar]:hidden"
        >
          {stories.map((s, i) => (
            <figure key={s.firm} className="group w-[84%] shrink-0 snap-start sm:w-[calc((100%-1.5rem)/2)]">
              <div className={cn('grain grain-color relative aspect-[4/5] sm:aspect-[4/3] overflow-hidden rounded-2xl bg-gradient-to-br', ART[i % ART.length])}>
                <div
                  aria-hidden
                  className="absolute inset-0 opacity-[0.09] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:40px_40px] [mask-image:radial-gradient(80%_70%_at_50%_45%,black,transparent)]"
                />
                {s.place && <p className="absolute top-5 left-6 font-mono text-[11px] tracking-wide text-white/70 uppercase">{s.place}</p>}
                <div className="absolute inset-0 grid place-items-center px-6 text-center">
                  <p className="font-display text-[clamp(2rem,3.6vw,3rem)] leading-[1.05] font-semibold tracking-tight text-balance text-white">{s.firm}</p>
                </div>
                <p className="absolute right-6 bottom-5 left-6 text-sm font-medium text-white/85">{s.fact}</p>
              </div>
              <p className="mt-5 font-display text-xl leading-snug font-medium text-balance">{s.outcome}</p>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1 font-medium text-accent underline-offset-4 hover:underline">
                Read {s.firm.endsWith('s') ? `${s.firm}’` : `${s.firm}’s`} story <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </a>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
