import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, BookOpen, ChevronDown } from 'lucide-react'
import { NodeVisual } from '@/components/NodeVisual'
import { INSIGHTS, TOUR_READS } from '@/data/content'
import { NODES, STOPS, type DialState, type NodeKey, type Resolved, type Role, type TourKey } from '@/data/dial'
import { IS_SHOWCASE } from '@/lib/showcase'
import { cn } from '@/lib/utils'

interface Props {
  dial: DialState
  resolved: Resolved
  setDial: (n: Partial<DialState>) => void
  onTour: (t: TourKey) => void
  onBook: () => void
}

// Product names as Envestnet styles them ("Envestnet | Tamarac"). Vestmark is styled the same way, as part of Envestnet.
export const BRANDS: Record<NodeKey, { name: string; mark: string; standalone?: string }> = {
  planning: { name: 'MoneyGuide', mark: 'M' },
  trading: { name: 'Tamarac', mark: 'T' },
  reporting: { name: 'Tamarac', mark: 'T' },
  integrations: { name: 'Integrations', mark: 'I' },
  data: { name: 'Insights Engine', mark: 'IE' },
  managed: { name: 'PMC', mark: 'P' },
  uma: { name: 'UMA', mark: 'U' },
  strategy: { name: 'Vestmark', mark: 'V' },
}

// Bento spans on a 5-column grid: 3+2 on the first row, 2+3 on the second.
// Bento spans on a 5-column grid for any number of cards: rows alternate 3+2 and 2+3; a lone last card spans the row.
function spanFor(i: number, count: number) {
  if (i === count - 1 && count % 2 === 1) return { cls: 'lg:col-span-5', wide: true }
  const row = Math.floor(i / 2)
  const first = i % 2 === 0
  const wide = row % 2 === 0 ? first : !first
  return { cls: wide ? 'lg:col-span-3' : 'lg:col-span-2', wide }
}

// The "page that rebuilds": text and cards here are tagged data-swap, so a Dial change fades them in place.
// They are not Flip-morphed: resized cards mid-morph overlapped and were unreadable.
export function ForYou({ dial, resolved, setDial, onTour }: Props) {
  // The four steps this Dial answer runs through, numbered 1–4 on the cards.
  const flowNodes = resolved.flow.map((k) => NODES.find((n) => n.key === k)!)
  // In the Mobile presentation the phone shows only the first card; the rest fan out beside the phone.
  const activeNodes = IS_SHOWCASE ? flowNodes.slice(0, 1) : flowNodes

  return (
    <section id="for-you" className="relative scroll-mt-20 px-4 pt-10 pb-24 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="min-w-0 max-w-5xl">
          {/* One headline: the Dial answer as a sentence, with big dropdowns to change it. The body below changes with it. */}
          {dial.client && <p className="mb-4 font-mono text-xs tracking-[0.08em] text-muted-foreground uppercase">{resolved.eyebrow}</p>}
          <h2 className="relative z-10 text-[clamp(1.9rem,3.8vw,3.2rem)] leading-[1.08] font-semibold text-balance">
            For{' '}
            <InlineMenu
              size="lg"
              label={dial.role === 'leader' ? 'firm leaders' : 'advisors'}
              ariaLabel="Change who this page is for"
              value={dial.role}
              options={[{ value: 'advisor', label: 'Advisors' }, { value: 'leader', label: 'Firm leaders' }]}
              onSelect={(v) => setDial({ role: v as Role })}
            />
            {dial.role === 'leader' ? ' whose advisors ' : ' who '}
            <InlineMenu
              size="lg"
              label={stopPhrase(dial.stop)}
              ariaLabel="Change how much you want to run yourself"
              value={String(dial.stop)}
              options={STOPS.map((_, i) => ({ value: String(i), label: sentenceCase(stopPhrase(i)) }))}
              onSelect={(v) => setDial({ stop: Number(v) })}
            />
          </h2>
          <p data-swap key={resolved.sub} className="mt-5 max-w-3xl text-2xl leading-snug text-muted-foreground">
            {resolved.sub}
          </p>
        </div>

        {/* The flow this answer runs through, in order, one card per step. */}
        <ol className="mt-14 grid gap-4 lg:grid-cols-5">
          {activeNodes.map((n, i) => (
            <li key={`${resolved.url}-${n.key}`} data-swap className={cn('min-w-0', spanFor(i, activeNodes.length).cls)}>
              {/* Card = tour (primary, most of the card) + one related read along the bottom (secondary). */}
              <div className="grain grain-light relative flex h-full flex-col overflow-hidden rounded-3xl border border-accent/15 bg-gradient-to-br from-accent/20 via-accent/10 to-accent/[0.04] transition-all hover:border-accent/50 hover:shadow-lg">
              <button
                type="button"
                onClick={() => onTour(n.tour)}
                aria-label={`${n.title}: ${n.tourTitle}. Watch the tour.`}
                className="group relative block h-auto w-full overflow-hidden p-5 text-left sm:p-7 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none focus-visible:ring-inset lg:h-[26rem]"
              >
                <span className="relative block lg:h-full">
                <span className="flex items-center justify-between gap-4">
                  <span className="block min-w-0">
                    {/* Product lockup: makes it obvious which Envestnet product each step is */}
                    <span className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex items-center rounded-full border border-foreground/10 bg-white/80 px-3 py-1">
                        <span className="text-sm whitespace-nowrap">
                          {BRANDS[n.key].standalone ? (
                            <><span className="font-semibold text-foreground">{BRANDS[n.key].name}</span> <span className="text-muted-foreground">· {BRANDS[n.key].standalone}</span></>
                          ) : (
                            <><span className="text-muted-foreground">Envestnet |</span> <span className="font-semibold text-foreground">{BRANDS[n.key].name}</span></>
                          )}
                        </span>
                      </span>
                      <span className="hidden font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase sm:inline">Step {String(i + 1).padStart(2, '0')}</span>
                      {resolved.inUse.includes(n.key) && <span className="font-mono text-[11px] tracking-[0.08em] text-accent uppercase">In use at your firm</span>}
                    </span>
                  </span>
                  <span className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-accent/40 px-3.5 text-sm sm:h-10 sm:px-4 font-medium text-accent transition-colors group-hover:bg-foreground group-hover:text-background">
                    Tour <ArrowRight className="size-4" />
                  </span>
                </span>
                {/* Phones: the step number moves here so the lockup + Tour row stays on one line */}
                <span className="mt-4 block font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase sm:hidden">Step {String(i + 1).padStart(2, '0')}</span>
                {/* Title sits under the lockup + Tour row, so it can use the full card width */}
                <span className="mt-1 block font-display text-2xl leading-snug sm:mt-3 lg:max-w-md">
                  <span className="font-semibold text-foreground">{n.title}</span>{' '}
                  <span className="text-muted-foreground">{n.line}</span>
                </span>
                <NodeVisual node={n.key} wide={spanFor(i, activeNodes.length).wide} />
                </span>
              </button>
              <GoDeeper node={n.key} tour={n.tour} />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

// The same read the tour ends on ("Go deeper"), so the card and the tour point to one article.
// Strategy build shares its tour with Models & UMA, so it gets its own read to avoid a duplicate in the Build flow.
const STANDARDIZE = INSIGHTS.find((x) => x.title.startsWith('What firms should standardize'))!
function GoDeeper({ node, tour }: { node: NodeKey; tour: TourKey }) {
  const read = node === 'strategy' ? { type: STANDARDIZE.type, title: STANDARDIZE.title, url: STANDARDIZE.url } : TOUR_READS[tour]
  const insight = INSIGHTS.find((x) => x.url === read.url)
  return (
    <div
      className="group/read relative z-[1] mt-auto flex items-center gap-3 border-t border-accent/15 bg-white/55 px-5 py-4 sm:gap-4 sm:px-7 transition-colors hover:bg-white/85"
    >
      {insight ? (
        <img src={insight.img} alt="" loading="lazy" className="size-12 shrink-0 rounded-lg object-cover" />
      ) : (
        <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent"><BookOpen className="size-5" /></span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">Go deeper · {read.type}{insight?.date && <span className="hidden sm:inline"> · {insight.date}</span>}</span>
        <span className="mt-0.5 block text-[15px] leading-snug font-medium text-foreground group-hover/read:text-accent">{read.title}</span>
      </span>
      <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-colors group-hover/read:text-accent" />
    </div>
  )
}

// "For advisors who build investment strategies" -> "build investment strategies"
const stopPhrase = (i: number) => STOPS[i].eyebrow.replace(/^For advisors who /, '')
const sentenceCase = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

// A dotted-underlined phrase that opens a small menu, so the eyebrow doubles as a quick way to change the answer.
export function InlineMenu({ label, ariaLabel, value, options, onSelect, up = false, size = 'sm', suffix }: { label: string; ariaLabel: string; value: string; options: { value: string; label: string }[]; onSelect: (v: string) => void; up?: boolean; size?: 'sm' | 'lg'; suffix?: string }) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!open) return
    const away = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', away)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc) }
  }, [open])

  return (
    <span ref={root} className={size === 'lg' ? 'relative' : 'relative inline-block'}>
      {size === 'lg' ? (
        // Headline size: teal, with a chevron. A span (not a button) so a long phrase wraps with the sentence.
        <span
          role="button"
          tabIndex={0}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={`${ariaLabel}: ${label}`}
          onClick={() => setOpen((o) => !o)}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen((o) => !o) } }}
          className="cursor-pointer rounded-sm text-accent underline decoration-accent/40 decoration-dotted decoration-2 underline-offset-[0.14em] transition-colors hover:decoration-accent focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          {/* Last word, chevron and any trailing punctuation stay on one line */}
          {label.split(' ').slice(0, -1).join(' ')}{label.includes(' ') ? ' ' : ''}
          <span className="whitespace-nowrap">
            {label.split(' ').pop()}
            <ChevronDown aria-hidden className="ml-1 inline size-[0.55em] align-middle" strokeWidth={2.5} />
            {suffix && <span className="text-foreground">{suffix}</span>}
          </span>
        </span>
      ) : (
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={`${ariaLabel}: ${label}`}
          onClick={() => setOpen((o) => !o)}
          className="cursor-pointer rounded-sm text-foreground underline decoration-dotted decoration-from-font underline-offset-[5px] transition-colors hover:text-accent focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          {label}
        </button>
      )}
      {open && (
        <ul role="listbox" aria-label={ariaLabel} className={`absolute left-0 z-20 w-max max-w-[calc(100vw-2rem)] min-w-48 font-normal rounded-lg ${up ? 'bottom-full mb-2' : 'top-full mt-2'} border bg-popover p-1 font-sans text-sm tracking-normal text-popover-foreground normal-case shadow-xl`}>
          {options.map((o) => (
            <li key={o.value} role="option" aria-selected={o.value === value}>
              <button
                type="button"
                onClick={() => { onSelect(o.value); setOpen(false) }}
                className={`w-full rounded-md px-3 py-2 text-left transition-colors hover:bg-secondary ${o.value === value ? 'font-medium text-accent' : ''}`}
              >
                {o.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </span>
  )
}
