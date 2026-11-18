import { CalendarClock, Check, FileText, Link2 } from 'lucide-react'
import { BRANDS } from '@/components/ForYou'
import { NINETY_DAYS, STORIES } from '@/data/content'
import { NODES, type DialState, type Resolved } from '@/data/dial'
import { cn } from '@/lib/utils'

// Mobile view: the RFP journey, told beside the phone. Each staged moment is one stage of Priya's journey (the research-informed
// RIA persona in the deck: Find, Explore, Evaluate, Deliberate, Decide). A short callout sits top left of the stage while its
// moment is in the phone. The last two moments also bring a panel to the right of the phone: the business case brief and the
// prefilled booking.

export type Moment = 'hero' | 'cards' | 'chat' | 'brief' | 'book'

export const JOURNEY: Record<Moment, { eyebrow: string; headline: string; body?: string }> = {
  hero: {
    eyebrow: '01 · Find to explore',
    headline: 'Priya tells us how she works, and the page answers.',
    body: 'She arrives from an AI answer comparing Tamarac and Orion. On the first screen she sets how much of the investing she runs herself, and the headline and platform pieces change to match, so she sees one connected platform in her first minute.',
  },
  cards: {
    eyebrow: '02 · Explore',
    headline: 'Her stack, in the order her work runs.',
  },
  chat: {
    eyebrow: '03 · Evaluate',
    headline: 'She gets her questions answered before she contacts sales.',
    body: 'Priya already researches vendors with AI assistants. Here she asks Envestnet directly about custodians and billing, gets a sourced answer, and can book time with a person when she’s ready.',
  },
  brief: {
    eyebrow: '04 · Deliberate',
    headline: 'She brings her team in with a brief they can read in a minute.',
    body: 'The assistant turns her answers into a short business case for her CEO and fractional CTO, with the switching plan and a story from a firm like hers. She shares it as a secure link or a PDF.',
  },
  book: {
    eyebrow: '05 · Decide',
    headline: 'She books 15 minutes, and we already know why she’s calling.',
    body: 'The form arrives filled in with her role and her answer from the Dial. She picks a time and sees what happens next, so the call can start with her firm’s setup.',
  },
}

const ORDER: Moment[] = ['hero', 'cards', 'chat', 'brief', 'book']
const STAGES = ['Find', 'Explore', 'Evaluate', 'Deliberate', 'Decide']

// The callout: eyebrow, headline and (except for the cards) a short body, with the five stages underneath and the current one lit.
export function JourneyCallout({ moment }: { moment: Moment }) {
  const c = JOURNEY[moment]
  const at = ORDER.indexOf(moment)
  return (
    <div key={moment} className="animate-in fade-in slide-in-from-left-4 duration-500 motion-reduce:animate-none">
      <p className="font-mono text-sm tracking-[0.06em] text-[#97a3af] uppercase">{c.eyebrow}</p>
      <h2 className="mt-3 font-display text-[clamp(1.5rem,2.2vw,2.1rem)] leading-[1.1] font-semibold text-balance text-[#e8ecf0]">{c.headline}</h2>
      {c.body && <p className="mt-4 text-[15px] leading-relaxed text-[#97a3af]">{c.body}</p>}
      <ol className="mt-6 flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs tracking-[0.04em] uppercase" aria-label="Priya’s journey">
        {STAGES.map((s, i) => {
          // The hero covers Find and Explore; every other moment is one stage.
          const to = [1, 1, 2, 3, 4][at]
          const from = at === 0 ? 0 : to
          const now = i >= from && i <= to
          return (
            <li key={s} aria-current={now ? 'step' : undefined} className={cn('transition-colors', now ? 'text-[#e8ecf0]' : i < from ? 'text-white/50' : 'text-white/25')}>
              {s}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

const panel = 'dark flex flex-col overflow-hidden rounded-2xl border border-white/15 bg-card text-foreground shadow-2xl shadow-black/50'
const tag = 'rounded-md border border-warn/40 px-1.5 py-0.5 font-mono text-[9px] tracking-wide text-warn uppercase'

// 04 · Deliberate: the business case the assistant drafts from her answers, ready to forward.
export function StageBrief({ dial, resolved, className }: { dial: DialState; resolved: Resolved; className?: string }) {
  const story = STORIES.find((s) => s.firm === 'LibertyFi')!
  return (
    <div role="region" aria-label="Business case brief, sample" className={cn(panel, className)}>
      <header className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <FileText className="size-4 text-accent" />
        <span className="text-sm font-medium">Business case · draft</span>
        <span className={tag}>Sample</span>
      </header>
      <div className="space-y-4 px-4 py-4 text-sm">
        <div>
          <p className="font-mono text-xs tracking-[0.06em] text-muted-foreground uppercase">For the CEO and fractional CTO</p>
          <p className="mt-1.5 font-display text-lg leading-snug font-semibold">One connected platform, without disrupting reporting or billing</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {dial.role === 'leader' ? 'Firm leader' : 'RIA advisor'} · {resolved.label}
          </p>
        </div>
        <div>
          <p className="font-mono text-xs tracking-[0.06em] text-muted-foreground uppercase">The setup</p>
          <ol className="mt-2 space-y-1.5">
            {resolved.flow.map((k, i) => {
              const n = NODES.find((x) => x.key === k)!
              return (
                <li key={k} className="flex items-center gap-2.5">
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-white/10 font-mono text-[10px]">{i + 1}</span>
                  <span className="text-foreground/90">{n.title}</span>
                  <span className="ml-auto text-xs text-muted-foreground">{BRANDS[k].name}</span>
                </li>
              )
            })}
          </ol>
        </div>
        <div>
          <p className="font-mono text-xs tracking-[0.06em] text-muted-foreground uppercase">Switching plan</p>
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {NINETY_DAYS.map((p) => (
              <div key={p.title} className="rounded-lg bg-white/[0.06] px-2 py-1.5">
                <p className="font-mono text-[10px] text-muted-foreground">{p.days.replace('Day ', '')}</p>
                <p className="mt-0.5 text-xs leading-tight font-medium">{p.title}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-lg border border-white/10 px-3 py-2.5">
          <p className="font-mono text-xs tracking-[0.06em] text-muted-foreground uppercase">A firm like yours · {story.firm}</p>
          <p className="mt-1 text-xs leading-relaxed text-foreground/80">{story.fact}</p>
        </div>
      </div>
      <footer className="flex items-center gap-2 border-t border-white/10 p-3">
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-cta px-3 py-1.5 text-xs font-medium text-cta-foreground">
          <Link2 className="size-3.5" /> Share a secure link
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium">
          <FileText className="size-3.5" /> PDF
        </span>
      </footer>
    </div>
  )
}

// 05 · Decide: the booking, already filled in from the Dial, with a time picked and what happens next.
export function StageBooking({ dial, resolved, onBook, className }: { dial: DialState; resolved: Resolved; onBook: () => void; className?: string }) {
  const slots = ['Tue 10:00', 'Tue 2:30', 'Wed 11:00']
  return (
    <div role="region" aria-label="Schedule a demo, sample" className={cn(panel, className)}>
      <header className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <CalendarClock className="size-4 text-accent" />
        <span className="text-sm font-medium">Schedule a 15-minute demo</span>
        <span className={tag}>Sample</span>
      </header>
      <div className="space-y-4 px-4 py-4 text-sm">
        <div className="space-y-2">
          {[
            ['Demo for', dial.role === 'leader' ? 'Firm leader' : 'RIA advisor'],
            ['How you work', resolved.label],
            ['Focus', NODES.find((n) => n.key === resolved.flow[0])!.title],
          ].map(([k, v]) => (
            <div key={k} className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2">
              <span className="text-xs text-muted-foreground">{k}</span>
              <span className="flex items-center gap-1.5 text-right text-xs font-medium">
                <Check className="size-3.5 text-cta" />
                {v}
              </span>
            </div>
          ))}
        </div>
        <div>
          <p className="font-mono text-xs tracking-[0.06em] text-muted-foreground uppercase">Pick a time</p>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {slots.map((s, i) => (
              <span key={s} className={cn('rounded-lg border px-2 py-2 text-center text-xs', i === 1 ? 'border-cta bg-cta/15 font-medium text-cta' : 'border-white/15 text-foreground/80')}>
                {s}
              </span>
            ))}
          </div>
        </div>
        <div className="rounded-lg bg-white/[0.05] px-3 py-2.5">
          <p className="font-mono text-xs tracking-[0.06em] text-muted-foreground uppercase">What happens next</p>
          <p className="mt-1 text-xs leading-relaxed text-foreground/80">You get a calendar invite and a short agenda built from your answers. The specialist joins already knowing your setup.</p>
        </div>
      </div>
      <footer className="border-t border-white/10 p-3">
        <button type="button" onClick={onBook} className="w-full rounded-lg bg-cta px-3 py-2 text-sm font-medium text-cta-foreground transition-colors hover:bg-cta/90">
          Schedule a demo
        </button>
      </footer>
    </div>
  )
}
