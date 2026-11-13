import { useEffect, useRef, useState } from 'react'
import { ArrowRight, CalendarClock, Check } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { AUDIENCES, audienceFor, type AudienceKey } from '@/data/content'
import type { DialState, Resolved, TourKey } from '@/data/dial'
import { useReveal } from '@/lib/motion'
import { cn } from '@/lib/utils'

interface Props {
  dial: DialState
  resolved: Resolved
  reduced: boolean
  onBook: () => void
  onTour: (t: TourKey) => void
}

// Beat 6: one clear, low-friction next step per audience. The Dial picks the default.
export function NextStep({ dial, resolved, reduced, onBook, onTour }: Props) {
  const root = useRef<HTMLElement>(null)
  const fromDial = audienceFor(dial)
  const [picked, setPicked] = useState<AudienceKey | null>(null)
  // A new Dial answer resets the tab to the matching audience.
  useEffect(() => setPicked(null), [fromDial])
  const current = picked ?? fromDial
  const a = AUDIENCES.find((x) => x.key === current)!
  useReveal(root, reduced)

  const primary = () => {
    if (current === 'advisor') onTour(resolved.tour)
    else if (current === 'browse') document.getElementById('explainer')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
    else if (current === 'client') document.getElementById('platform')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
    else onBook()
  }
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
  const secondary = () => {
    if (/peer stories/i.test(a.secondary)) go('proof')
    else if (/subscribe/i.test(a.secondary)) go('insights')
    else if (/book/i.test(a.secondary)) onBook()
    // Log in, overviews and parent story are real destinations on the live site.
  }

  return (
    <section ref={root} id="next" className="dark grain grain-dark scroll-mt-20 bg-[radial-gradient(70%_70%_at_82%_100%,color-mix(in_oklch,var(--accent)_17%,transparent),transparent_75%)] px-4 py-24 sm:px-6">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-20">
        <div className="min-w-0">
          <p data-reveal className="font-mono text-xs tracking-[0.08em] text-muted-foreground uppercase">Next step</p>
          <h2 data-reveal className="mt-4 text-[clamp(2rem,4vw,3.2rem)] leading-[1.04] font-semibold">Schedule a 15-minute demo. Here’s the agenda.</h2>
          <ol data-reveal className="mt-8 space-y-3">
            {['5 min: how your firm runs today', '5 min: the parts of Envestnet that fit', '5 min: next steps, only if it makes sense'].map((x) => (
              <li key={x} className="flex items-start gap-3 text-[15px]"><Check className="mt-0.5 size-4 shrink-0 text-accent" />{x}</li>
            ))}
          </ol>
          <div data-reveal className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" variant="accent" onClick={onBook}><CalendarClock />Schedule a demo</Button>
            <Button size="lg" variant="ghost" onClick={() => onTour(resolved.tour)}>Not ready? Watch a tour</Button>
          </div>
          <p data-reveal className="mt-4 text-sm text-muted-foreground">Three fields, no blank forms. Already a client? <a href="#" className="text-foreground underline underline-offset-4">Go to support</a>.</p>
        </div>

        {/* Every audience has a door and a next step. No dead ends. */}
        <div data-reveal className="min-w-0 rounded-2xl border bg-card/50 p-2">
          <div className="flex flex-wrap gap-1 p-2" role="tablist" aria-label="I am">
            {AUDIENCES.map((x) => (
              <button
                key={x.key}
                role="tab"
                aria-selected={current === x.key}
                onClick={() => setPicked(x.key)}
                className={cn('rounded-md px-3 py-1.5 text-sm transition-colors', current === x.key ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground')}
              >
                {x.label}
                {x.key === fromDial && <span className="ml-1.5 inline-block size-1.5 rounded-full bg-accent align-middle" title="From your Dial" />}
              </button>
            ))}
          </div>
          <div className="m-2 rounded-xl border bg-background/50 p-6" role="tabpanel">
            <div className="flex items-center gap-2">
              <p className="font-display text-2xl font-semibold" data-swap key={a.key}>{a.label}</p>
              {current === fromDial && <Badge variant="accent" className="text-[10px]">From your Dial</Badge>}
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button type="button" onClick={primary} className="group flex flex-col gap-2 rounded-xl border border-accent/40 bg-accent/10 p-4 text-left transition-colors hover:bg-accent/15">
                <span className="font-mono text-[10px] tracking-wide text-accent uppercase">Primary</span>
                <span className="font-medium">{a.primary}</span>
                <ArrowRight className="mt-auto size-4 text-accent transition-transform group-hover:translate-x-1" />
              </button>
              <button type="button" onClick={secondary} className="group flex flex-col gap-2 rounded-xl border p-4 text-left transition-colors hover:border-foreground/30">
                <span className="font-mono text-[10px] tracking-wide text-muted-foreground uppercase">Secondary</span>
                <span className="font-medium">{a.secondary}</span>
                <ArrowRight className="mt-auto size-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
              </button>
            </div>
            <p className="mt-4 font-mono text-[11px] text-muted-foreground">Goes to: {a.dest}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
