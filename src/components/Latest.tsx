import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { INSIGHTS } from '@/data/content'
import { STOPS, type DialState } from '@/data/dial'

// Thought leadership right under the hero: horizontal cards (image left, text right) in a carousel.
// Three cards per view on desktop, two on tablets, one on phones. The piece that fits the Dial answer comes first.
export function Latest({ dial, reduced }: { dial: DialState; reduced: boolean }) {
  const track = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  const stopKey = STOPS[dial.stop].key
  const leader = dial.role === 'leader'

  const items = useMemo(() => {
    const fit = (x: (typeof INSIGHTS)[number]) => (leader ? !!x.leader : x.stops.length < 4 && x.stops.includes(stopKey))
    return [...INSIGHTS].sort((a, b) => Number(fit(b)) - Number(fit(a)))
  }, [stopKey, leader])

  const measure = useCallback(() => {
    const el = track.current
    if (el) setEdge({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 })
  }, [])

  useEffect(() => {
    track.current?.scrollTo({ left: 0, behavior: 'instant' as ScrollBehavior })
    measure()
  }, [items, measure])

  useEffect(() => {
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [measure])

  const page = (dir: 1 | -1) => {
    const el = track.current
    if (!el) return
    const card = el.querySelector('a')
    const step = (card?.getBoundingClientRect().width ?? el.clientWidth) + 16
    el.scrollBy({ left: dir * step, behavior: reduced ? ('instant' as ScrollBehavior) : 'smooth' })
  }

  const arrow = 'grid size-9 place-items-center rounded-lg border bg-card transition-colors hover:border-accent/50 hover:text-accent disabled:pointer-events-none disabled:opacity-40'

  return (
    <section id="latest" aria-label="Thought leadership" className="scroll-mt-20 border-b px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-[clamp(1.4rem,2.4vw,1.9rem)] leading-tight font-semibold">Thought leadership</h2>
          <div className="flex gap-2" role="group" aria-label="Browse latest">
            <button type="button" aria-label="Previous" disabled={edge.start} onClick={() => page(-1)} className={arrow}><ArrowLeft className="size-4" /></button>
            <button type="button" aria-label="Next" disabled={edge.end} onClick={() => page(1)} className={arrow}><ArrowRight className="size-4" /></button>
          </div>
        </div>

        <div
          ref={track}
          onScroll={measure}
          role="region"
          aria-roledescription="carousel"
          aria-label="Thought leadership"
          className="mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((x) => (
            <a
              key={x.title}
              href={x.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex w-[85%] shrink-0 snap-start flex-col overflow-hidden sm:flex-row rounded-2xl border bg-card transition-colors hover:border-accent/50 md:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]"
            >
              <div className="relative h-36 w-full shrink-0 overflow-hidden sm:h-auto sm:w-2/5">
                <img src={x.img} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col p-5">
                <p className="font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">{[x.type, x.date].join(' · ')}</p>
                <p className="mt-2 font-display text-lg leading-snug font-semibold text-balance group-hover:text-accent">{x.title}</p>
                <span className="mt-auto flex items-center gap-2 pt-4 text-xs text-muted-foreground">
                  {x.byline ? (
                    <img src={x.byline.photo} alt="" loading="lazy" className="size-6 shrink-0 rounded-full object-cover" />
                  ) : (
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-foreground font-display text-[10px] font-bold text-background">E</span>
                  )}
                  {x.byline?.name ?? x.author}
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
