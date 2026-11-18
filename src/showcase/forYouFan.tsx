import type { ReactNode } from 'react'
import { ArrowRight, ArrowUpRight, BookOpen } from 'lucide-react'
import { BRANDS } from '@/components/ForYou'
import { NodeVisual } from '@/components/NodeVisual'
import { INSIGHTS, TOUR_READS } from '@/data/content'
import { NODES, type DialState, type NodeKey, type Resolved, type TourKey } from '@/data/dial'

// Mobile view: the prototype runs live in a phone, and while the "For [advisors] who…" section is on screen,
// steps 1–4 fan out of the phone, in order across the stage: 1 and 2 on the left, 3 and 4 on the right (the phone has them as a
// swipe carousel). Nothing else on the page is staged.

export interface Calls {
  setDial: (n: Partial<DialState>) => void
  openTour: (t: TourKey) => void
  openBook: () => void
}
export interface Ctx {
  dial: DialState
  resolved: Resolved
  calls: Calls
}

export interface FanCard {
  key: string
  side: -1 | 1 // -1 left of the phone, 1 right
  out: number // how far past the phone edge it lands, in card widths (0 = hugging the phone)
  y: number // vertical offset from the stage centre, as a fraction of the stage height
  rot: number // degrees at rest
  delay?: number // 0–1 stagger
  z?: number // stacking order among the fan cards (higher is in front)
  bleed?: boolean // may run past the edge of the screen instead of being kept inside it
  render: (c: Ctx, play: boolean) => ReactNode // play: the card has fanned out, so its data animates in
}

// The "Insights for your practice" strip (thought leadership) along the bottom of the card, as it renders in the phone. Same choice of read as ForYou's.
const STANDARDIZE = INSIGHTS.find((x) => x.title.startsWith('What firms should standardize'))!
function PointOfView({ node, tour }: { node: NodeKey; tour: TourKey }) {
  const read = node === 'strategy' ? { type: STANDARDIZE.type, title: STANDARDIZE.title, url: STANDARDIZE.url } : TOUR_READS[tour]
  const insight = INSIGHTS.find((x) => x.url === read.url)
  return (
    <div className="relative z-[1] mt-auto flex items-center gap-3 border-t border-accent/15 bg-white/55 px-5 py-4">
      {insight ? (
        <img src={insight.img} alt="" className="size-11 shrink-0 rounded-lg object-cover sm:size-12" />
      ) : (
        <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent sm:size-12"><BookOpen className="size-5" /></span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block font-mono text-xs tracking-normal text-muted-foreground uppercase sm:tracking-[0.06em]">Insights for your practice</span>
        <span className="mt-0.5 block text-[15px] leading-snug font-medium text-foreground">{read.title}</span>
      </span>
      <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" />
    </div>
  )
}

// The card exactly as it renders inside the phone (mobile spacing, hard-coded: this parent page is a wide viewport,
// so the responsive sm:/lg: classes the real card uses would otherwise switch on).
function StepCard({ step, ctx, play }: { step: number; ctx: Ctx; play: boolean }) {
  const n = NODES.find((x) => x.key === ctx.resolved.flow[step])!
  const brand = BRANDS[n.key]
  return (
    <div className="grain grain-light relative flex h-[600px] flex-col overflow-hidden rounded-3xl border border-accent/15 bg-background bg-gradient-to-br from-accent/20 via-accent/10 to-accent/[0.04] text-left shadow-2xl shadow-black/40">
      <div className="relative p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-sm tracking-normal text-muted-foreground uppercase sm:tracking-[0.04em]">Step {step + 1} | <span className="text-foreground">{brand.name}</span></span>
          <button
            type="button"
            onClick={() => ctx.calls.openTour(n.tour)}
            aria-label={`${n.title}: ${n.tourTitle}. Watch the tour.`}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-cta/40 px-3.5 text-sm font-medium text-cta transition-colors hover:bg-foreground hover:text-background"
          >
            Tour <ArrowRight className="size-4" />
          </button>
        </div>
        <p className="mt-4 font-display text-2xl leading-snug">
          <span className="font-semibold text-foreground">{n.title}</span> <span className="text-muted-foreground">{n.line}</span>
        </p>
        {/* NodeVisual switches to an absolute desktop layout at lg: and has an sm: margin; pin the phone's values. */}
        <div className="[&>div]:static! [&>div]:inset-auto! [&>div]:mt-6! [&>div]:-mx-5! [&>div]:-mb-5! [&>div]:h-64!">
          <NodeVisual node={n.key} play={play} />
        </div>
      </div>
      <PointOfView node={n.key} tour={n.tour} />
    </div>
  )
}

// A fan, like a deck of cards spread from behind the phone, mirrored on both sides and in order across the stage: Steps 1 and 2
// on the left (Step 2 in front, Step 1 behind it and further out), Steps 3 and 4 on the right (Step 3 in front, Step 4 behind it).
// The outer cards run off the edge of the screen. All are one height.
export const FOR_YOU_CARDS: FanCard[] = [
  { key: 's2', side: -1, out: 0.05, y: 0.09, rot: -6, z: 4, render: (c, play) => <StepCard step={1} ctx={c} play={play} /> },
  { key: 's3', side: 1, out: 0.05, y: 0.09, rot: 6, delay: 0.1, z: 4, render: (c, play) => <StepCard step={2} ctx={c} play={play} /> },
  { key: 's1', side: -1, out: 0.62, y: 0.15, rot: -11, delay: 0.25, z: 2, bleed: true, render: (c, play) => <StepCard step={0} ctx={c} play={play} /> },
  { key: 's4', side: 1, out: 0.62, y: 0.15, rot: 11, delay: 0.25, z: 2, bleed: true, render: (c, play) => <StepCard step={3} ctx={c} play={play} /> },
]
