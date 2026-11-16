import { useLayoutEffect, useRef } from 'react'
import { ArrowRight } from 'lucide-react'
import { EXPLAINER } from '@/data/content'
import { STATS } from '@/components/Proof'
import { gsap, useReveal } from '@/lib/motion'

// Beat 3: answer "what does Envestnet do?" before anyone has to ask sales.
export function Explainer({ reduced }: { reduced: boolean }) {
  const root = useRef<HTMLElement>(null)
  const diagram = useRef<HTMLDivElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  useReveal(root, reduced)

  // Draw the diagram's connections as it scrolls into view.
  useLayoutEffect(() => {
    if (reduced || !diagram.current) return
    const ctx = gsap.context(() => {
      const paths = gsap.utils.toArray<SVGPathElement>('[data-draw]')
      paths.forEach((p) => {
        const len = p.getTotalLength()
        gsap.set(p, { strokeDasharray: len, strokeDashoffset: len })
      })
      gsap.timeline({ scrollTrigger: { trigger: diagram.current, start: 'top 75%', once: true } })
        .from('[data-box]', { opacity: 0, y: 16, duration: 0.6, stagger: 0.12, ease: 'power3.out' })
        .to(paths, { strokeDashoffset: 0, duration: 0.9, stagger: 0.15, ease: 'power2.inOut' }, '-=0.4')
    }, diagram)
    return () => ctx.revert()
  }, [reduced])

  // The hero's grid, carried into this panel: it is revealed top-down as the panel scrolls through the viewport.
  useLayoutEffect(() => {
    const el = grid.current
    if (!el || !diagram.current) return
    if (reduced) {
      el.style.setProperty('--r', '100')
      return
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(el, { '--r': -35 }, { '--r': 100, ease: 'none', scrollTrigger: { trigger: diagram.current, start: 'top 85%', end: 'bottom 45%', scrub: true } })
    }, diagram)
    return () => ctx.revert()
  }, [reduced])

  return (
    <section ref={root} id="explainer" className="scroll-mt-20 border-y bg-surface px-4 py-24 sm:px-6">
      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-20">
        <div className="min-w-0">
          <h2 data-reveal className="text-[clamp(2.2rem,4.8vw,4rem)] leading-[1] font-semibold text-balance">{EXPLAINER.headline}</h2>
          <p data-reveal className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground">{EXPLAINER.body}</p>
          <a data-reveal href="#" className="mt-8 inline-flex items-center gap-2 font-medium text-accent">
            What is Envestnet <ArrowRight className="size-4" />
          </a>
          {/* Proof: the four sourced stats, as a 2x2 grid under the copy */}
          <dl data-reveal className="mt-12 grid max-w-lg grid-cols-2 gap-x-8 gap-y-8 border-t pt-8">
            {STATS.map((s) => (
              <div key={s.label} className="flex flex-col gap-1.5">
                <dd className="order-1 font-display text-4xl font-semibold tracking-tight tabular-nums">{s.value}</dd>
                <dt className="order-2 text-sm leading-snug">{s.label}</dt>
                <p className="order-3 font-mono text-[10px] tracking-wide text-muted-foreground uppercase">
                  {s.url ? (
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline decoration-dotted underline-offset-4 transition-colors hover:text-accent">{s.meta}</a>
                  ) : (
                    s.meta
                  )}
                </p>
              </div>
            ))}
          </dl>
        </div>

        {/* The jobs, connected: sample cards floating along one flowing line. */}
        <div
          ref={diagram}
          role="img"
          aria-label="Plan flows into invest, then report; hand off and run the firm sit underneath. One connected platform."
          className="grain grain-light [--grain:0.16] relative mx-auto aspect-[5/8] w-full max-w-xl sm:aspect-[4/5] overflow-hidden rounded-3xl border border-accent/15 bg-gradient-to-br from-accent/20 via-accent/10 to-accent/[0.04]"
        >
          <div
            ref={grid}
            aria-hidden
            style={{ '--r': -35 } as React.CSSProperties}
            className="absolute inset-0 opacity-[0.1] [background-image:linear-gradient(to_right,var(--accent)_1px,transparent_1px),linear-gradient(to_bottom,var(--accent)_1px,transparent_1px)] [background-size:44px_44px] [mask-image:linear-gradient(to_bottom,#000_calc(var(--r)*1%),transparent_calc(var(--r)*1%+35%))]"
          />
          <svg viewBox="0 0 400 500" preserveAspectRatio="none" className="absolute inset-0 size-full" fill="none" aria-hidden>
            <defs>
              <linearGradient id="ribbon" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--accent)" stopOpacity="0.6" />
                <stop offset="0.5" stopColor="var(--accent)" stopOpacity="0.95" />
                <stop offset="1" stopColor="var(--accent)" stopOpacity="0.6" />
              </linearGradient>
            </defs>
            {[-10, -5, 0, 5, 10].map((dx) => (
              <path
                key={dx}
                data-draw
                transform={`translate(${dx} 0)`}
                d="M120 -30 L120 70 C120 130 260 120 260 190 S130 260 130 320 S260 380 260 440 L260 530"
                stroke="url(#ribbon)"
                strokeWidth="1"
                opacity={dx === 0 ? 1 : 0.55}
              />
            ))}
          </svg>
          <Card box="left-[4%] top-[5%] w-[78%] sm:left-[5%] sm:w-[56%]" kicker="Plan · MoneyGuide" title="Plan on track" meta="87% probability of success" ring />
          <Card box="left-[18%] top-[27%] w-[78%] sm:left-[39%] sm:w-[56%]" kicker="Invest · Tamarac" title="Model rebalanced in one pass" meta="Losses harvested · ready to trade" />
          <Card box="left-[4%] top-[49%] w-[78%] sm:left-[5%] sm:w-[56%]" kicker="Report · Portal" title="Q3 report shared" meta="Interactive report in the client portal" />
          <Card box="left-[18%] top-[72%] w-[78%] sm:left-[39%] sm:w-[56%]" kicker="Hand off · Run the firm" title="Managed, with one view" meta="CRM and custodian connected" />
        </div>
      </div>
    </section>
  )
}

function Card({ box, kicker, title, meta, ring }: { box: string; kicker: string; title: string; meta: string; ring?: boolean }) {
  return (
    <div
      data-box
      className={`absolute ${box} rounded-2xl border border-white/70 bg-white p-4 shadow-[0_10px_30px_-12px_rgba(20,60,70,0.3)] ring-4 ring-white/40`}
    >
      <p className="font-mono text-[10px] tracking-wide text-muted-foreground uppercase">{kicker}</p>
      <div className="mt-2 flex items-center gap-3">
        {ring && (
          <span className="grid size-9 shrink-0 place-items-center rounded-full" style={{ background: 'conic-gradient(var(--accent) 0 87%, color-mix(in oklch, var(--accent) 15%, transparent) 87% 100%)' }}>
            <span className="size-6 rounded-full bg-white" />
          </span>
        )}
        <div className="min-w-0">
          <p className="font-display text-[15px] leading-tight font-semibold text-foreground">{title}</p>
          <p className="mt-0.5 text-xs text-accent">{meta}</p>
        </div>
      </div>
    </div>
  )
}
