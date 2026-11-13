import { useEffect, useRef, useState } from 'react'
import { ArrowRight, CalendarClock, Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { NodeVisual } from '@/components/NodeVisual'
import { NODES, STOPS, type DialState, type NodeKey, type Resolved, type Role, type TourKey } from '@/data/dial'
import { cn } from '@/lib/utils'

interface Props {
  dial: DialState
  resolved: Resolved
  setDial: (n: Partial<DialState>) => void
  onTour: (t: TourKey) => void
  onBook: () => void
}

// Product names as Envestnet styles them ("Envestnet | Tamarac"). Vestmark is shown by its own name until the deal closes.
const BRANDS: Record<NodeKey, { name: string; mark: string; standalone?: string }> = {
  planning: { name: 'MoneyGuide', mark: 'M' },
  trading: { name: 'Tamarac', mark: 'T' },
  reporting: { name: 'Tamarac', mark: 'T' },
  integrations: { name: 'Integrations', mark: 'I' },
  data: { name: 'Insights Engine', mark: 'IE' },
  managed: { name: 'PMC', mark: 'P' },
  uma: { name: 'UMA', mark: 'U' },
  strategy: { name: 'Vestmark', mark: 'V', standalone: 'pending close' },
}

// Bento spans on a 5-column grid: 3+2 on the first row, 2+3 on the second.
const SPANS = ['lg:col-span-3', 'lg:col-span-2', 'lg:col-span-2', 'lg:col-span-3']

// The "page that rebuilds": text and cards here are tagged data-swap, so a Dial change fades them in place.
// They are not Flip-morphed: resized cards mid-morph overlapped and were unreadable.
export function ForYou({ dial, resolved, setDial, onTour, onBook }: Props) {
  const activeNodes = resolved.flow.map((k) => NODES.find((n) => n.key === k)!)

  return (
    <section id="for-you" className="relative scroll-mt-20 px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="min-w-0 max-w-3xl">
          <p data-swap key={resolved.eyebrow} className="font-mono text-xs tracking-[0.08em] text-muted-foreground uppercase">
            {dial.client ? (
              resolved.eyebrow
            ) : (
              <>
                For{' '}
                <InlineMenu
                  label={dial.role === 'leader' ? 'firm leaders' : 'advisors'}
                  ariaLabel="Change who this page is for"
                  value={dial.role}
                  options={[{ value: 'advisor', label: 'Advisors' }, { value: 'leader', label: 'Firm leaders' }]}
                  onSelect={(v) => setDial({ role: v as Role })}
                />
                {dial.role === 'leader' ? ' · ' : ' who '}
                <InlineMenu
                  label={dial.role === 'leader' ? STOPS[dial.stop].tick.toLowerCase() : stopPhrase(dial.stop)}
                  ariaLabel="Change how much you want to run yourself"
                  value={String(dial.stop)}
                  options={STOPS.map((st, i) => ({ value: String(i), label: dial.role === 'leader' ? st.tick : sentenceCase(stopPhrase(i)) }))}
                  onSelect={(v) => setDial({ stop: Number(v) })}
                />
              </>
            )}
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
              Schedule a demo
            </Button>
          </div>
        </div>

        {/* The flow this answer runs through, in order, one card per step. */}
        <ol className="mt-14 grid gap-4 lg:grid-cols-5">
          {activeNodes.map((n, i) => (
            <li key={`${resolved.url}-${n.key}`} data-swap className={cn('min-w-0', SPANS[i])}>
              <button
                type="button"
                onClick={() => onTour(n.tour)}
                aria-label={`${n.title}: ${n.tourTitle}. Watch the tour.`}
                className="group grain grain-light relative block h-auto w-full lg:h-[26rem] overflow-hidden rounded-3xl border border-accent/15 bg-gradient-to-br from-accent/20 via-accent/10 to-accent/[0.04] p-7 text-left transition-all hover:border-accent/50 hover:shadow-lg focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <span className="relative block lg:h-full">
                <span className="flex items-start justify-between gap-4">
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
                      <span className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">Step {String(i + 1).padStart(2, '0')}</span>
                      {resolved.inUse.includes(n.key) && <span className="font-mono text-[11px] tracking-[0.08em] text-accent uppercase">In use at your firm</span>}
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
                <NodeVisual node={n.key} wide={i === 0 || i === 3} />
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

// "For advisors who build investment strategies" -> "build investment strategies"
const stopPhrase = (i: number) => STOPS[i].eyebrow.replace(/^For advisors who /, '')
const sentenceCase = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

// A dotted-underlined phrase that opens a small menu, so the eyebrow doubles as a quick way to change the answer.
export function InlineMenu({ label, ariaLabel, value, options, onSelect, up = false }: { label: string; ariaLabel: string; value: string; options: { value: string; label: string }[]; onSelect: (v: string) => void; up?: boolean }) {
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
    <span ref={root} className="relative inline-block">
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
      {open && (
        <ul role="listbox" aria-label={ariaLabel} className={`absolute left-0 z-20 min-w-48 rounded-lg ${up ? 'bottom-full mb-2' : 'top-full mt-2'} border bg-popover p-1 font-sans text-sm tracking-normal text-popover-foreground normal-case shadow-xl`}>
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
