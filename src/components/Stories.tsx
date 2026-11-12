import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { STORIES, type Segment } from '@/data/content'
import { STOPS, type DialState } from '@/data/dial'
import { useReveal } from '@/lib/motion'
import { cn } from '@/lib/utils'

type Filter = 'Like you' | 'All' | Segment
const FILTERS: Filter[] = ['Like you', 'All', 'RIA under $1B', 'RIA $1B+', 'Enterprise']

// Firms like yours: defaults to stories matching the Dial and resets when the Dial changes.
export function Stories({ dial, reduced }: { dial: DialState; reduced: boolean }) {
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const [filter, setFilter] = useState<Filter>('Like you')
  const [index, setIndex] = useState(0)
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

  // A new filter or Dial answer starts the slider from the first story.
  useEffect(() => {
    setIndex(0)
    track.current?.scrollTo({ left: 0, behavior: 'instant' as ScrollBehavior })
  }, [stories])

  const goTo = useCallback(
    (i: number) => {
      const el = track.current
      if (!el) return
      const n = Math.max(0, Math.min(stories.length - 1, i))
      el.scrollTo({ left: n * el.clientWidth, behavior: reduced ? ('instant' as ScrollBehavior) : 'smooth' })
    },
    [stories.length, reduced],
  )

  const onScroll = () => {
    const el = track.current
    if (el) setIndex(Math.round(el.scrollLeft / el.clientWidth))
  }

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
                onClick={() => setFilter(f)}
                className={cn('rounded-full border px-3.5 py-1.5 text-sm transition-colors', filter === f ? 'border-accent bg-accent/15 text-accent' : 'bg-card text-muted-foreground hover:text-foreground')}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        {/* Slider: one story per slide, each pairs a quote with the numbers behind it */}
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Customer stories"
          className="mt-8"
        >
          <div
            ref={track}
            onScroll={onScroll}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') { e.preventDefault(); goTo(index + 1) }
              if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(index - 1) }
            }}
            className="flex snap-x snap-mandatory overflow-x-auto rounded-2xl [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent [&::-webkit-scrollbar]:hidden"
          >
            {stories.map((s, i) => {
              const match = s.stops.includes(stopKey)
              return (
                <figure
                  key={s.firm}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${i + 1} of ${stories.length}`}
                  aria-hidden={i !== index}
                  className={cn(
                    'relative flex w-full shrink-0 snap-center flex-col overflow-hidden rounded-2xl border bg-card lg:grid lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]',
                    match && 'border-accent/35',
                  )}
                >
                <div className={'flex flex-col p-6 sm:p-8 lg:p-10'}>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="outline" className="font-mono text-[10px] uppercase">{s.segment}</Badge>
                    <div className="flex gap-1.5">
                      {match && <Badge variant="accent" className="text-[10px]">Like you</Badge>}
                      <Badge variant="warn" className="font-mono text-[10px] uppercase">Illustrative</Badge>
                    </div>
                  </div>
                  <span aria-hidden className="mt-6 font-display text-6xl leading-none text-accent/40">“</span>
                  <blockquote className={cn('-mt-4 font-display font-medium text-balance', 'text-[clamp(1.4rem,2.4vw,2rem)] leading-snug')}>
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
                  className={'grid grid-cols-3 border-t bg-surface lg:grid-cols-1 lg:content-center lg:border-t-0 lg:border-l'}
                >
                  {s.stats.map((st, j) => (
                    <div key={st.label} className={cn('flex flex-col gap-1 p-5 lg:border-l-0 lg:px-10 lg:py-6', j > 0 && 'border-l lg:border-t')}>
                      <dd className={cn('order-1 font-display font-semibold tracking-tight text-accent tabular-nums', 'text-2xl lg:text-4xl')}>{st.value}</dd>
                      <dt className="order-2 text-xs text-muted-foreground">{st.label}</dt>
                    </div>
                  ))}
                </dl>
                </figure>
              )
            })}
          </div>
          <div className="mt-5 flex items-center justify-between gap-4">
            <p className="font-mono text-xs text-muted-foreground tabular-nums" aria-live="polite">
              {stories.length ? `${index + 1} / ${stories.length}` : ''}
            </p>
            <div className="flex items-center gap-1.5" role="group" aria-label="Choose story">
              {stories.map((s, i) => (
                <button
                  key={s.firm}
                  type="button"
                  aria-label={`Story ${i + 1}: ${s.firm}`}
                  aria-current={i === index}
                  onClick={() => goTo(i)}
                  className="grid size-6 place-items-center"
                >
                  <span className={cn('h-1.5 rounded-full transition-all', i === index ? 'w-6 bg-accent' : 'w-1.5 bg-muted-foreground/40')} />
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button type="button" aria-label="Previous story" disabled={index === 0} onClick={() => goTo(index - 1)} className="grid size-10 place-items-center rounded-full border bg-card transition-colors hover:border-accent/50 hover:text-accent disabled:opacity-40">
                <ChevronLeft className="size-4" />
              </button>
              <button type="button" aria-label="Next story" disabled={index >= stories.length - 1} onClick={() => goTo(index + 1)} className="grid size-10 place-items-center rounded-full border bg-card transition-colors hover:border-accent/50 hover:text-accent disabled:opacity-40">
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
