import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, CircleDot } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { NINETY_DAYS } from '@/data/content'
import { gsap, useReveal } from '@/lib/motion'
import { cn } from '@/lib/utils'

// The first 90 days: what moves when, who owns it, what keeps running.
export function NinetyDays({ reduced }: { reduced: boolean }) {
  const root = useRef<HTMLElement>(null)
  const timeline = useRef<HTMLDivElement>(null)
  useReveal(root, reduced)

  // Phones: the four phases are a swipe row. Touch swipes natively; dots jump; a mouse can drag (the Mobile presentation uses one).
  const track = useRef<HTMLOListElement>(null)
  const [slide, setSlide] = useState(0)
  const step = () => ((track.current?.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0) + 12
  const onTrackScroll = () => {
    const el = track.current
    if (el && step()) setSlide(Math.min(NINETY_DAYS.length - 1, Math.round(el.scrollLeft / step())))
  }
  const slideTo = (i: number) => track.current?.scrollTo({ left: i * step(), behavior: reduced ? ('instant' as ScrollBehavior) : 'smooth' })
  const drag = useRef<{ x: number; left: number } | null>(null)
  const onPointerDown = (e: React.PointerEvent<HTMLOListElement>) => {
    const el = track.current
    if (e.pointerType !== 'mouse' || !el) return
    drag.current = { x: e.clientX, left: el.scrollLeft }
    el.setPointerCapture(e.pointerId)
    el.style.scrollSnapType = 'none'
  }
  const onPointerMove = (e: React.PointerEvent<HTMLOListElement>) => {
    const d = drag.current
    if (d && track.current) track.current.scrollLeft = d.left - (e.clientX - d.x)
  }
  const endDrag = (e: React.PointerEvent<HTMLOListElement>) => {
    const el = track.current
    if (!drag.current || !el) return
    drag.current = null
    el.releasePointerCapture?.(e.pointerId)
    el.style.scrollSnapType = ''
  }

  // The line fills as you scroll through it (wide screens only: on a phone the phases sit in the swipe row).
  useLayoutEffect(() => {
    if (reduced || !timeline.current || !window.matchMedia('(min-width: 768px)').matches) return
    const ctx = gsap.context(() => {
      gsap.fromTo('[data-progress]', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: timeline.current, start: 'top 80%', end: 'bottom 45%', scrub: 0.6 } })
      gsap.utils.toArray<HTMLElement>('[data-phase]').forEach((el, i, all) => {
        gsap.from(el, { opacity: 0.25, scrollTrigger: { trigger: timeline.current, start: `top+=${(i / all.length) * 220} 75%`, end: '+=80', scrub: true } })
      })
    }, timeline)
    return () => ctx.revert()
  }, [reduced])

  return (
    <section ref={root} id="ninety-days" className="scroll-mt-20 border-t px-4 py-24 sm:px-6">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)]">
        <div data-reveal>
          <p className="font-mono text-sm tracking-[0.08em] text-muted-foreground uppercase">Switching</p>
          <h2 className="mt-4 text-[clamp(1.8rem,3.4vw,2.6rem)] leading-[1.05] font-semibold">The first 90 days</h2>
          <p className="mt-3 text-muted-foreground">What happens when, and what keeps running. No forced migrations.</p>
          <Button
            variant="accent"
            size="lg"
            className="mt-6"
            // Opens the assistant's business case builder: three questions, then a brief to share with your team.
            onClick={() => window.dispatchEvent(new CustomEvent('assistant:ask', { detail: 'brief' }))}
          >
            Build your brief <ArrowRight />
          </Button>
        </div>
        <div ref={timeline} className="relative min-w-0 lg:pt-10">
          <div className="absolute top-[11px] right-0 left-0 hidden h-px bg-border md:block lg:top-[51px]" />
          <div data-progress className="absolute top-[11px] right-0 left-0 hidden h-px origin-left bg-accent md:block lg:top-[51px]" />
          <ol
            ref={track}
            onScroll={onTrackScroll}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            className="-mx-4 flex cursor-grab snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 select-none active:cursor-grabbing sm:-mx-6 sm:scroll-px-6 sm:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:cursor-auto md:grid-cols-4 md:gap-6 md:overflow-visible md:px-0 md:pb-0 md:select-auto"
          >
            {NINETY_DAYS.map((p) => (
              <li
                key={p.title}
                data-phase
                className="relative flex w-[78%] shrink-0 snap-start flex-col gap-3 rounded-2xl border bg-card p-5 md:w-auto md:gap-0 md:rounded-none md:border-0 md:bg-transparent md:p-0"
              >
                <CircleDot className="relative z-10 size-6 shrink-0 rounded-full bg-background text-accent max-md:hidden" />
                <div className="md:mt-5">
                  <p className="font-mono text-[11px] text-muted-foreground">{p.days}</p>
                  <p className="mt-1 font-display text-lg font-semibold">{p.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{p.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-3 flex justify-center md:hidden">
            {NINETY_DAYS.map((p, i) => (
              <button key={p.title} type="button" aria-label={`Show: ${p.title}`} aria-current={i === slide} onClick={() => slideTo(i)} className="grid h-6 w-5 place-items-center">
                <span className={cn('h-1.5 rounded-full transition-all duration-300', i === slide ? 'w-5 bg-cta' : 'w-1.5 bg-foreground/20')} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
