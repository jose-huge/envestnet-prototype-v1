import { useEffect, useMemo, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '@/lib/motion'
import { ArrowLeft, ArrowRight, ChevronDown, ChevronRight, Mail, Megaphone } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { INSIGHTS, PROMOS } from '@/data/content'
import { STOPS, type DialState } from '@/data/dial'
import { useReveal } from '@/lib/motion'
import { cn } from '@/lib/utils'

// Beat 7: catch the visitors who didn't book, serve the ones who came to log in.
export function Close({ dial, reduced }: { dial: DialState; reduced: boolean }) {
  const root = useRef<HTMLElement>(null)
  const [subscribed, setSubscribed] = useState(false)
  useReveal(root, reduced)
  const who = dial.client ? 'client' : dial.role === 'leader' ? 'leader' : 'advisor'
  const promo = PROMOS[who][STOPS[dial.stop].key]

  return (
    <section ref={root} id="insights" className="scroll-mt-20 border-t px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-7xl">
        {/* Promotion container: marketing edits it in the CMS; the Dial answer picks which version shows */}
        <div data-reveal data-flip="promo" className="relative overflow-hidden rounded-2xl border border-accent/30 bg-gradient-to-br from-accent/15 via-card to-card p-6 sm:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Megaphone className="size-4 text-accent" />
                <span className="font-mono text-[11px] tracking-wide text-accent uppercase" data-swap key={promo.kicker}>{promo.kicker}</span>
                <Badge variant="outline" className="font-mono text-[10px] uppercase">Promotion container · set by your Dial</Badge>
              </div>
              <p className="mt-3 font-display text-[clamp(1.4rem,2.6vw,2rem)] leading-tight font-semibold" data-swap key={promo.title}>{promo.title}</p>
            </div>
            <Button variant="accent" size="lg" className="shrink-0">
              <span data-swap key={promo.cta}>{promo.cta}</span> <ArrowRight />
            </Button>
          </div>
        </div>

        {/* Related, dated thought leadership: a Stripe-style gallery. One story open, the rest as slivers. */}
        <InsightsGallery dial={dial} />

        {/* Subscribe: email + role, nothing else */}
        <div data-reveal className="mt-20 grid gap-6 rounded-2xl border bg-card/50 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-center">
          <div>
            <p className="flex items-center gap-2 font-display text-2xl font-semibold"><Mail className="size-5 text-accent" />One email a quarter</p>
            <p className="mt-2 text-muted-foreground">What shipped, the latest Envestnet research, and one client story.</p>
          </div>
          {subscribed ? (
            <p className="text-accent" role="status">You’re in. First issue lands in early December.</p>
          ) : (
            <form className="flex flex-col gap-3 sm:flex-row" onSubmit={(e) => { e.preventDefault(); setSubscribed(true) }}>
              <label className="sr-only" htmlFor="sub-email">Work email</label>
              <Input id="sub-email" type="email" required placeholder="Work email" className="h-11" />
              <label className="sr-only" htmlFor="sub-role">Role</label>
              <div className="relative shrink-0 sm:w-44">
                <select id="sub-role" className="h-11 w-full appearance-none rounded-md border border-input bg-transparent pr-9 pl-3 text-sm" defaultValue={dial.role === 'leader' ? 'leader' : 'advisor'}>
                <option value="advisor" className="bg-card">Advisor</option>
                <option value="leader" className="bg-card">Firm leader</option>
                <option value="ops" className="bg-card">Operations</option>
                <option value="enterprise" className="bg-card">Enterprise</option>
              </select>
                <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
              </div>
              <Button type="submit" size="lg" className="h-11">Subscribe</Button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}

const CTA: Record<string, string> = { Research: 'Read the findings', Article: 'Read the article', Whitepaper: 'Read the whitepaper' }

function InsightsGallery({ dial }: { dial: DialState }) {
  const [active, setActive] = useState(0)
  const reduced = usePrefersReducedMotion()
  // The read that fits the Dial answer opens first; the rest keep their order.
  const stopKey = STOPS[dial.stop].key
  const leader = dial.role === 'leader'
  const items = useMemo(() => {
    const fit = (x: (typeof INSIGHTS)[number]) => (leader ? !!x.leader : x.stops.length < 4 && x.stops.includes(stopKey))
    return [...INSIGHTS].sort((a, b) => Number(fit(b)) - Number(fit(a)))
  }, [stopKey, leader])
  useEffect(() => setActive(0), [items])
  const item = items[active] ?? items[0]
  const go = (d: number) => setActive((a) => (a + d + items.length) % items.length)
  // Phone slider: which card is in view drives the dots; a new Dial answer starts from the first card.
  const track = useRef<HTMLDivElement>(null)
  const [slide, setSlide] = useState(0)
  const [edge, setEdge] = useState({ start: true, end: false })
  const step = () => ((track.current?.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0) + 16
  const onTrackScroll = () => {
    const el = track.current
    if (!el || !step()) return
    setSlide(Math.min(items.length - 1, Math.round(el.scrollLeft / step())))
    setEdge({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 })
  }
  useEffect(() => { track.current?.scrollTo({ left: 0 }); setSlide(0); setEdge({ start: true, end: false }) }, [items])
  const slideTo = (i: number) => track.current?.scrollTo({ left: Math.max(0, i) * step(), behavior: reduced ? ('instant' as ScrollBehavior) : 'smooth' })
  // Touch swipes natively. A mouse can't scroll a horizontal strip, so let it drag (the Mobile presentation is used with one).
  const drag = useRef<{ x: number; left: number } | null>(null)
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = track.current
    if (e.pointerType !== 'mouse' || !el) return
    drag.current = { x: e.clientX, left: el.scrollLeft }
    el.setPointerCapture(e.pointerId)
    el.style.scrollSnapType = 'none'
  }
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (d && track.current) track.current.scrollLeft = d.left - (e.clientX - d.x)
  }
  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = track.current
    if (!drag.current || !el) return
    drag.current = null
    el.releasePointerCapture?.(e.pointerId)
    el.style.scrollSnapType = '' // snaps back to the nearest card
  }
  const arrow = 'grid size-11 place-items-center rounded-lg border bg-card transition-colors hover:border-accent/50 hover:text-accent disabled:pointer-events-none disabled:opacity-40'

  return (
    <div className="mt-20">
      <div className="flex items-end justify-between gap-4">
        <div data-reveal>
          <h2 className="text-[clamp(1.8rem,3.4vw,2.6rem)] leading-[1.05] font-semibold">The latest from Envestnet</h2>
        </div>
        <div data-reveal className="flex gap-2 md:hidden" role="group" aria-label="Scroll insights">
          <button type="button" aria-label="Previous insights" disabled={edge.start} onClick={() => slideTo(slide - 1)} className={arrow}><ArrowLeft className="size-4" /></button>
          <button type="button" aria-label="Next insights" disabled={edge.end} onClick={() => slideTo(slide + 1)} className={arrow}><ArrowRight className="size-4" /></button>
        </div>
        <div data-reveal className="hidden gap-2 md:flex" role="group" aria-label="Browse insights">
          <button type="button" aria-label="Previous insight" onClick={() => go(-1)} className={arrow}><ArrowLeft className="size-4" /></button>
          <button type="button" aria-label="Next insight" onClick={() => go(1)} className={arrow}><ArrowRight className="size-4" /></button>
        </div>
      </div>

      {/* Phones: a standard swipe slider. The accordion below needs width to work. */}
      <div data-reveal className="md:hidden">
        <div
          ref={track}
          onScroll={onTrackScroll}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          role="region"
          aria-roledescription="carousel"
          aria-label="The latest from Envestnet"
          className="-mx-4 mt-6 flex cursor-grab snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-1 select-none active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((x) => (
            // Not a link: the prototype never sends the visitor to the real articles.
            <div key={x.title} className="group flex w-[85%] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border bg-card">
              <img src={x.img} alt="" loading="lazy" draggable={false} className="aspect-[4/3] w-full object-cover" />
              <span className="flex flex-1 flex-col p-5">
                <span className="font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">{[x.type, x.date].filter(Boolean).join(' · ')}</span>
                <span className="mt-2 font-display text-xl leading-snug font-semibold text-balance">{x.title}</span>
                <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-medium text-accent">{CTA[x.type]} <ChevronRight className="size-4" /></span>
              </span>
            </div>
          ))}
        </div>
        <div className="mt-3 flex justify-center">
          {items.map((x, i) => (
            <button key={x.title} type="button" aria-label={`Show: ${x.title}`} aria-current={i === slide} onClick={() => slideTo(i)} className="grid h-6 w-5 place-items-center">
              <span className={cn('h-1.5 rounded-full transition-all duration-300', i === slide ? 'w-5 bg-accent' : 'w-1.5 bg-foreground/20')} />
            </button>
          ))}
        </div>
      </div>

      <div data-reveal className="mt-8 hidden h-[30rem] gap-3 [--sliver:4rem] md:flex">
        {items.map((x, i) => {
          const on = i === active
          return (
            <button
              key={x.title}
              type="button"
              onClick={() => setActive(i)}
              aria-label={on ? x.title : `Show: ${x.title}`}
              aria-current={on}
              style={{ flexGrow: on ? 1 : 0, flexShrink: 0, flexBasis: 'var(--sliver)' }}
              className={cn(
                'group relative min-w-0 overflow-hidden rounded-2xl text-left',
                !reduced && 'transition-[flex-grow] duration-700 ease-[cubic-bezier(0.65,0,0.2,1)]',
                !on && 'cursor-pointer',
              )}
            >
              <img
                src={x.img}
                alt=""
                loading="lazy"
                className={cn('absolute inset-0 size-full object-cover transition-transform duration-700', on ? 'scale-100' : 'scale-110 group-hover:scale-[1.15]')}
              />
              <div aria-hidden className={cn('absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent transition-opacity duration-500', on ? 'opacity-100' : 'opacity-0')} />
              <div aria-hidden className={cn('absolute inset-0 bg-black/30 transition-opacity duration-300 group-hover:opacity-0', on ? 'opacity-0' : 'opacity-100')} />
              <div className={cn('absolute inset-x-0 bottom-0 p-6 transition-opacity duration-500 sm:p-8', on ? 'opacity-100 delay-200' : 'pointer-events-none opacity-0')}>
                <p className="font-display text-[clamp(1.8rem,3.6vw,3rem)] leading-[1.02] font-medium text-white text-balance">{x.title}</p>
              </div>
            </button>
          )
        })}
      </div>

      <div className="mt-6 hidden gap-5 md:flex md:items-start md:justify-between" aria-live="polite">
        <p className="max-w-3xl text-lg leading-snug" key={item.title}>
          <span className="font-medium text-foreground">{item.lead}</span> <span className="text-muted-foreground">{item.desc}</span>
          <span className="mt-3 block font-mono text-[11px] tracking-wide text-muted-foreground uppercase">{[item.date, item.read, item.author].filter(Boolean).join(' · ')}</span>
        </p>
        {/* Not a link: the prototype never sends the visitor to the real articles. */}
        <Button variant="outline" size="lg" className="shrink-0 cursor-default" aria-disabled="true" onClick={(e) => e.preventDefault()}>
          {CTA[item.type]} <ChevronRight />
        </Button>
      </div>
    </div>
  )
}
