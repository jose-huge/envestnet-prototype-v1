import type { ReactNode } from 'react'
import { ArrowRight, CalendarClock, Play, ShieldCheck, User2, Building2, Sparkles } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { NODES, type DialState, type Resolved, type TourKey } from '@/data/dial'

interface Props {
  dial: DialState
  resolved: Resolved
  onTour: (t: TourKey) => void
  onBook: () => void
}

// The "page that rebuilds": every block here is tagged data-flip / data-swap, so a Dial change morphs it.
export function ForYou({ dial, resolved, onTour, onBook }: Props) {
  const leader = dial.role === 'leader'
  const activeNodes = resolved.flow.map((k) => NODES.find((n) => n.key === k)!)

  return (
    <section id="for-you" className="relative scroll-mt-20 px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div data-flip="url" className="mb-10 flex w-fit max-w-full items-center gap-3 rounded-full border bg-card/60 py-1.5 pr-4 pl-1.5 text-xs">
          <span className="rounded-full bg-accent/15 px-2.5 py-1 font-mono text-[10px] tracking-wide text-accent uppercase">Rebuilt for you</span>
          <span data-swap key={resolved.url} className="truncate font-mono text-muted-foreground">
            {resolved.url}
          </span>
        </div>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16">
          <div data-flip="intro" className="min-w-0">
            <p data-swap key={resolved.eyebrow} className="font-mono text-xs tracking-[0.08em] text-muted-foreground uppercase">
              {resolved.eyebrow}
            </p>
            <h2 data-swap key={resolved.headline} className="mt-4 text-[clamp(2rem,4.4vw,3.6rem)] leading-[1.02] font-semibold">
              {resolved.headline}
            </h2>
            <p data-swap key={resolved.sub} className="mt-5 max-w-xl text-lg text-muted-foreground">
              {resolved.sub}
            </p>
            <div data-flip="ctas" className="mt-8 flex flex-wrap gap-3">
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

          {/* The flow this answer runs through, in order. Reorders with Flip. */}
          <div data-flip="flow" className="min-w-0 rounded-2xl border bg-card/50 p-5">
            <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">How it connects for you</p>
            <ol className="mt-4 flex flex-col">
              {activeNodes.map((n, i) => (
                <li key={n.key} data-flip={`flow-${n.key}`} className="relative flex gap-4 pb-5 last:pb-0">
                  {i < activeNodes.length - 1 && <span aria-hidden className="absolute top-8 bottom-0 left-[15px] w-px bg-gradient-to-b from-accent/60 to-accent/10" />}
                  <span className="grid size-8 shrink-0 place-items-center rounded-full border border-accent/40 bg-accent/10 font-mono text-xs text-accent">{i + 1}</span>
                  <div className="min-w-0">
                    <p className="font-medium">{n.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {n.product}
                      {resolved.inUse.includes(n.key) && <span className="ml-2 text-accent">· in use at your firm</span>}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Block flip="you" icon={<User2 />} label={leader ? 'What you do as a firm leader' : 'What you do'} text={resolved.you} />
          <Block flip="us" icon={<Sparkles />} label="What Envestnet does" text={resolved.us} accent />
          <Block flip="proof" icon={<ShieldCheck />} label="Proof" text={resolved.proof} note={resolved.proofNote} />
          {leader ? (
            <Block flip="firm" icon={<Building2 />} label="Across the firm" text="One data model, one reporting standard and one view of every advisor’s book. Built to absorb acquisitions." />
          ) : (
            <button
              data-flip="tour-card"
              type="button"
              onClick={() => onTour(resolved.tour)}
              className="group flex min-h-40 flex-col justify-between rounded-2xl border bg-card/50 p-5 text-left transition-colors hover:border-accent/50"
            >
              <span className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">See it work · 60s</span>
              <span data-swap key={resolved.tour} className="font-display text-xl font-semibold">
                {NODES.find((n) => n.tour === resolved.tour)?.tourTitle}
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm text-accent">
                Real UI, sample data <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  )
}

function Block({ flip, icon, label, text, note, accent }: { flip: string; icon: ReactNode; label: string; text: string; note?: string; accent?: boolean }) {
  return (
    <div data-flip={flip} className={`flex min-h-40 flex-col gap-3 rounded-2xl border p-5 ${accent ? 'border-accent/30 bg-accent/[0.06]' : 'bg-card/50'}`}>
      <span className={`flex items-center gap-2 font-mono text-[11px] tracking-[0.08em] uppercase [&_svg]:size-3.5 ${accent ? 'text-accent' : 'text-muted-foreground'}`}>
        {icon}
        {label}
      </span>
      <p data-swap key={text} className="text-[15px] leading-relaxed">
        {text}
      </p>
      {note && (
        <Badge variant="warn" className="mt-auto font-mono text-[10px] uppercase" data-swap key={note}>
          {note}
        </Badge>
      )}
    </div>
  )
}
