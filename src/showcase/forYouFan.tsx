import type { ReactNode } from 'react'
import { ArrowRight, ArrowUpRight, BookOpen } from 'lucide-react'
import { BRANDS } from '@/components/ForYou'
import { NodeVisual } from '@/components/NodeVisual'
import { INSIGHTS, TOUR_READS } from '@/data/content'
import { NODES, type DialState, type NodeKey, type Resolved, type TourKey } from '@/data/dial'

// Mobile view: the prototype runs live in a phone, and while the "For [advisors] who…" section is on screen,
// steps 2–4 fan out of the phone on either side. Step 1 stays in the phone. Nothing else on the page is staged.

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
  render: (c: Ctx) => ReactNode
}

// The "Go deeper" strip along the bottom of the card, as it renders in the phone. Same choice of read as ForYou's.
const STANDARDIZE = INSIGHTS.find((x) => x.title.startsWith('What firms should standardize'))!
function GoDeeper({ node, tour }: { node: NodeKey; tour: TourKey }) {
  const read = node === 'strategy' ? { type: STANDARDIZE.type, title: STANDARDIZE.title, url: STANDARDIZE.url } : TOUR_READS[tour]
  const insight = INSIGHTS.find((x) => x.url === read.url)
  return (
    <div className="relative z-[1] flex items-center gap-3 border-t border-accent/15 bg-white/55 px-5 py-4">
      {insight ? (
        <img src={insight.img} alt="" className="size-12 shrink-0 rounded-lg object-cover" />
      ) : (
        <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent"><BookOpen className="size-5" /></span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">Go deeper · {read.type}</span>
        <span className="mt-0.5 block text-[15px] leading-snug font-medium text-foreground">{read.title}</span>
      </span>
      <ArrowUpRight className="size-4 shrink-0 text-muted-foreground" />
    </div>
  )
}

// The card exactly as it renders inside the phone (mobile spacing, hard-coded: this parent page is a wide viewport,
// so the responsive sm:/lg: classes the real card uses would otherwise switch on).
function StepCard({ step, ctx }: { step: number; ctx: Ctx }) {
  const n = NODES.find((x) => x.key === ctx.resolved.flow[step])!
  const brand = BRANDS[n.key]
  return (
    <div className="grain grain-light relative flex flex-col overflow-hidden rounded-3xl border border-accent/15 bg-background bg-gradient-to-br from-accent/20 via-accent/10 to-accent/[0.04] text-left shadow-2xl shadow-black/40">
      <div className="relative p-5">
        <div className="flex items-center justify-between gap-4">
          <span className="font-mono text-[11px] tracking-[0.08em] whitespace-nowrap text-muted-foreground uppercase">Step {step + 1} | <span className="text-foreground">{brand.name}</span></span>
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
          <NodeVisual node={n.key} />
        </div>
      </div>
      <GoDeeper node={n.key} tour={n.tour} />
    </div>
  )
}

// A fan, like a deck of cards spread from behind the phone. The left card sets the pose; the first right card mirrors it,
// and the second right card sits behind that one, tilted further and partly off the screen.
export const FOR_YOU_CARDS: FanCard[] = [
  { key: 's2', side: 1, out: 0.05, y: 0.04, rot: 6, z: 3, render: (c) => <StepCard step={1} ctx={c} /> },
  { key: 's3', side: -1, out: 0.05, y: 0.04, rot: -6, delay: 0.15, z: 2, render: (c) => <StepCard step={2} ctx={c} /> },
  { key: 's4', side: 1, out: 0.24, y: 0.16, rot: 13, delay: 0.3, z: 1, render: (c) => <StepCard step={3} ctx={c} /> },
]
