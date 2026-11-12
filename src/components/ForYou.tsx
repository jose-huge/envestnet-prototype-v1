import { ArrowRight, CalendarClock, Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { NodeVisual } from '@/components/NodeVisual'
import { NODES, type DialState, type Resolved, type TourKey } from '@/data/dial'
import { cn } from '@/lib/utils'

interface Props {
  dial: DialState
  resolved: Resolved
  onTour: (t: TourKey) => void
  onBook: () => void
}

// Bento spans on a 5-column grid: 3+2 on the first row, 2+3 on the second.
const SPANS = ['lg:col-span-3', 'lg:col-span-2', 'lg:col-span-2', 'lg:col-span-3']

// The "page that rebuilds": text and cards here are tagged data-swap, so a Dial change fades them in place.
// They are not Flip-morphed: resized cards mid-morph overlapped and were unreadable.
export function ForYou({ resolved, onTour, onBook }: Props) {
  const activeNodes = resolved.flow.map((k) => NODES.find((n) => n.key === k)!)

  return (
    <section id="for-you" className="relative scroll-mt-20 px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="min-w-0 max-w-3xl">
          <p data-swap key={resolved.eyebrow} className="font-mono text-xs tracking-[0.08em] text-muted-foreground uppercase">
            {resolved.eyebrow}
          </p>
          <h2 data-swap key={resolved.headline} className="mt-4 text-[clamp(2rem,4.4vw,3.6rem)] leading-[1.02] font-semibold">
            {resolved.headline}
          </h2>
          <p data-swap key={resolved.sub} className="mt-5 max-w-xl text-lg text-muted-foreground">
            {resolved.sub}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" variant="accent" onClick={() => onTour(resolved.tour)}>
              <Play className="fill-current" />
              <span data-swap key={resolved.primaryCta}>{resolved.primaryCta}</span>
            </Button>
            <Button size="lg" variant="outline" onClick={onBook}>
              <CalendarClock />
              Book 15 minutes
            </Button>
          </div>
        </div>

        {/* How it connects for you: the flow this answer runs through, in order, one card per step. */}
        <h3 className="mt-16 font-mono text-xs tracking-[0.08em] text-muted-foreground uppercase">How it connects for you</h3>
        <ol className="mt-4 grid gap-4 lg:grid-cols-5">
          {activeNodes.map((n, i) => (
            <li key={`${resolved.url}-${n.key}`} data-swap className={cn('min-w-0', SPANS[i])}>
              <button
                type="button"
                onClick={() => onTour(n.tour)}
                aria-label={`${n.title}: ${n.tourTitle}. Watch the tour.`}
                className="group relative block h-auto w-full lg:h-[26rem] overflow-hidden rounded-3xl border border-accent/15 bg-gradient-to-br from-accent/20 via-accent/10 to-accent/[0.04] p-7 text-left transition-all hover:border-accent/50 hover:shadow-lg focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <span className="relative block lg:h-full">
                <span className="flex items-start justify-between gap-4">
                  <span className="block min-w-0">
                    <span className="block font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
                      {String(i + 1).padStart(2, '0')} · {n.product}
                      {resolved.inUse.includes(n.key) && <span className="ml-2 text-accent">· in use at your firm</span>}
                    </span>
                    <span className="mt-3 block max-w-md font-display text-2xl leading-snug">
                      <span className="font-semibold text-foreground">{n.title}</span>{' '}
                      <span className="text-muted-foreground">{n.line}</span>
                    </span>
                  </span>
                  <span className="grid size-10 shrink-0 place-items-center rounded-full border border-accent/40 text-accent transition-colors group-hover:bg-foreground group-hover:text-background">
                    <ArrowRight className="size-4" />
                  </span>
                </span>
                <NodeVisual node={n.key} />
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
