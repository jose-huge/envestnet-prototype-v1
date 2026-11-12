import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { STORIES, type Segment } from '@/data/content'
import { STOPS, type DialState } from '@/data/dial'
import { Flip, gsap, useReveal } from '@/lib/motion'
import { cn } from '@/lib/utils'

type Filter = 'Like you' | 'All' | Segment
const FILTERS: Filter[] = ['Like you', 'All', 'RIA under $1B', 'RIA $1B+', 'Enterprise']

// Firms like yours: defaults to stories matching the Dial and resets when the Dial changes.
export function Stories({ dial, reduced }: { dial: DialState; reduced: boolean }) {
  const root = useRef<HTMLElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const flip = useRef<Flip.FlipState | null>(null)
  const [filter, setFilter] = useState<Filter>('Like you')
  useReveal(root, reduced)

  const stopKey = STOPS[dial.stop].key
  useEffect(() => setFilter('Like you'), [stopKey, dial.role])

  const stories = useMemo(
    () =>
      STORIES.filter((s) =>
        filter === 'Like you'
          ? s.stops.includes(stopKey) && (dial.role !== 'leader' || s.segment !== 'RIA under $1B')
          : filter === 'All' || s.segment === filter,
      ),
    [filter, stopKey, dial.role],
  )

  const pick = (f: Filter) => {
    if (!reduced && grid.current) flip.current = Flip.getState(grid.current.querySelectorAll('[data-story]'))
    setFilter(f)
  }

  useLayoutEffect(() => {
    if (!flip.current) return
    Flip.from(flip.current, {
      duration: 0.6,
      ease: 'power3.inOut',
      absolute: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.45 }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.92, duration: 0.3 }),
    })
    flip.current = null
  }, [stories])

  return (
    <section ref={root} id="stories" className="scroll-mt-20 border-t bg-surface px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div data-reveal>
            <p className="font-mono text-xs tracking-[0.08em] text-muted-foreground uppercase">Stories</p>
            <h2 className="mt-4 text-[clamp(1.8rem,3.4vw,2.6rem)] leading-[1.05] font-semibold">Firms like yours</h2>
            <p className="mt-3 text-muted-foreground">Showing firms that work the way you do. Each story names the products used.</p>
          </div>
          <div data-reveal className="flex flex-wrap gap-2" role="group" aria-label="Filter stories">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => pick(f)}
                className={cn('rounded-full border px-3.5 py-1.5 text-sm transition-colors', filter === f ? 'border-accent bg-accent/15 text-accent' : 'bg-card text-muted-foreground hover:text-foreground')}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        {/* Testimonials: the first match is featured; each card pairs a quote with the numbers behind it */}
        <div ref={grid} className="mt-8 grid gap-4 lg:grid-cols-2">
          {stories.map((s, i) => {
            // First card is featured; an odd card left over at the end also goes full width so the grid never has a hole.
            const featured = i === 0 || (i === stories.length - 1 && (stories.length - 1) % 2 === 1)
            const match = s.stops.includes(stopKey)
            return (
              <figure
                key={s.firm}
                data-story
                data-flip
                data-flip-id={s.firm}
                className={cn(
                  'relative flex flex-col overflow-hidden rounded-2xl border bg-card',
                  featured && 'lg:col-span-2 lg:grid lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]',
                  match && 'border-accent/35',
                )}
              >
                <div className={cn('flex flex-col p-6 sm:p-8', featured && 'lg:p-10')}>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="outline" className="font-mono text-[10px] uppercase">{s.segment}</Badge>
                    <div className="flex gap-1.5">
                      {match && <Badge variant="accent" className="text-[10px]">Like you</Badge>}
                      <Badge variant="warn" className="font-mono text-[10px] uppercase">Illustrative</Badge>
                    </div>
                  </div>
                  <span aria-hidden className="mt-6 font-display text-6xl leading-none text-accent/40">“</span>
                  <blockquote className={cn('-mt-4 font-display font-medium text-balance', featured ? 'text-[clamp(1.4rem,2.4vw,2rem)] leading-snug' : 'text-lg leading-relaxed')}>
                    {s.quote}
                  </blockquote>
                  <figcaption className="mt-8 flex items-center gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent/12 font-mono text-xs font-medium text-accent">{s.initials}</span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium">{s.person}</span>
                      <span className="block text-sm text-muted-foreground">{s.firm}</span>
                    </span>
                  </figcaption>
                  <div className="mt-6 flex flex-wrap gap-1.5">
                    {s.tools.map((t) => (
                      <a key={t} href="#platform" className="rounded-md border px-2 py-1 text-xs text-muted-foreground transition-colors hover:border-accent/50 hover:text-accent">{t}</a>
                    ))}
                  </div>
                </div>
                {/* The numbers behind the quote */}
                <dl
                  className={cn(
                    'grid grid-cols-3 border-t bg-surface',
                    featured && 'lg:grid-cols-1 lg:content-center lg:border-t-0 lg:border-l',
                  )}
                >
                  {s.stats.map((st, j) => (
                    <div key={st.label} className={cn('flex flex-col gap-1 p-5', j > 0 && 'border-l', featured && 'lg:border-l-0 lg:px-10 lg:py-6', featured && j > 0 && 'lg:border-t')}>
                      <dd className={cn('order-1 font-display font-semibold tracking-tight text-accent tabular-nums', featured ? 'text-3xl lg:text-4xl' : 'text-2xl')}>{st.value}</dd>
                      <dt className="order-2 text-xs text-muted-foreground">{st.label}</dt>
                    </div>
                  ))}
                </dl>
              </figure>
            )
          })}
        </div>
      </div>
    </section>
  )
}
