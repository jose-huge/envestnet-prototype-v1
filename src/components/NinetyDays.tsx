import { useLayoutEffect, useRef } from 'react'
import { ArrowRight, CircleDot, ShieldCheck } from 'lucide-react'
import { NINETY_DAYS } from '@/data/content'
import { gsap, useReveal } from '@/lib/motion'

// The first 90 days: what moves when, who owns it, what keeps running.
export function NinetyDays({ reduced }: { reduced: boolean }) {
  const root = useRef<HTMLElement>(null)
  const timeline = useRef<HTMLDivElement>(null)
  useReveal(root, reduced)

  // The line fills as you scroll through it.
  useLayoutEffect(() => {
    if (reduced || !timeline.current) return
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
          <p className="font-mono text-xs tracking-[0.08em] text-muted-foreground uppercase">Switching</p>
          <h2 className="mt-4 text-[clamp(1.8rem,3.4vw,2.6rem)] leading-[1.05] font-semibold">The first 90 days</h2>
          <p className="mt-3 text-muted-foreground">What moves when, who owns it, and what keeps running. No forced migrations.</p>
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-accent/30 bg-accent/[0.06] p-4 text-sm">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-accent" />
            <p><span className="font-medium">Nothing goes dark.</span> Clients keep their portal and reports through the switch.</p>
          </div>
          <a href="#next" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-accent">Get a draft plan for your firm <ArrowRight className="size-4" /></a>
        </div>
        <div ref={timeline} className="relative min-w-0 lg:pt-10">
          <div className="absolute top-[11px] right-0 left-0 hidden h-px bg-border md:block lg:top-[51px]" />
          <div data-progress className="absolute top-[11px] right-0 left-0 hidden h-px origin-left bg-accent md:block lg:top-[51px]" />
          <ol className="grid gap-6 md:grid-cols-4">
            {NINETY_DAYS.map((p) => (
              <li key={p.title} data-phase className="relative flex gap-4 md:flex-col md:gap-0">
                <CircleDot className="relative z-10 size-6 shrink-0 rounded-full bg-background text-accent" />
                <div className="md:mt-5">
                  <p className="font-mono text-[11px] text-muted-foreground">{p.days}</p>
                  <p className="mt-1 font-display text-lg font-semibold">{p.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{p.body}</p>
                  <span className="mt-3 inline-flex rounded-full border px-2.5 py-1 text-[11px]">{p.owner}</span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
