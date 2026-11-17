import { useRef } from 'react'
import { Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { DialState, Resolved, TourKey } from '@/data/dial'
import { useReveal } from '@/lib/motion'

interface Props {
  dial: DialState
  resolved: Resolved
  reduced: boolean
  onBook: () => void
  onTour: (t: TourKey) => void
}

// Beat 6: one next step for everyone, schedule a demo. Who it's for is an optional field in the form.
export function NextStep({ reduced, onBook }: Props) {
  const root = useRef<HTMLElement>(null)
  useReveal(root, reduced)

  return (
    <section ref={root} id="next" className="dark grain grain-dark scroll-mt-20 bg-[radial-gradient(70%_70%_at_82%_100%,color-mix(in_oklch,var(--accent)_17%,transparent),transparent_75%)] px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-2xl">
          <p data-reveal className="font-mono text-sm tracking-[0.08em] text-muted-foreground uppercase">Next step</p>
          <h2 data-reveal className="mt-4 text-[clamp(2rem,4vw,3.2rem)] leading-[1.04] font-semibold">Let’s talk through your tech stack in a 15-minute demo.</h2>
          <ol data-reveal className="mt-8 space-y-3">
            {['5 min: how your firm runs today', '5 min: the parts of Envestnet that fit', '5 min: next steps, only if it makes sense'].map((x) => (
              <li key={x} className="flex items-start gap-3 text-[15px]"><Check className="mt-0.5 size-4 shrink-0 text-accent" />{x}</li>
            ))}
          </ol>
          <div data-reveal className="mt-8">
            <Button size="lg" variant="accent" onClick={onBook}>Schedule a demo</Button>
          </div>
          <p data-reveal className="mt-4 text-sm text-muted-foreground">It takes three fields. Already a client? <a href="#" className="text-foreground underline underline-offset-4">Go to support</a>.</p>
        </div>
      </div>
    </section>
  )
}
