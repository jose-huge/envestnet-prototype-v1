import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowRight, Plus } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { EXPLAINER } from '@/data/content'
import { gsap, useReveal } from '@/lib/motion'
import { cn } from '@/lib/utils'

// Beat 3: answer "what does Envestnet do?" before anyone has to ask sales.
export function Explainer({ reduced }: { reduced: boolean }) {
  const root = useRef<HTMLElement>(null)
  const diagram = useRef<SVGSVGElement>(null)
  const [open, setOpen] = useState<number | null>(1)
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

  return (
    <section ref={root} id="explainer" className="scroll-mt-20 border-y bg-surface px-4 py-24 sm:px-6">
      <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-20">
        <div className="min-w-0">
          <p data-reveal className="font-mono text-xs tracking-[0.08em] text-muted-foreground uppercase">Envestnet in 60 seconds</p>
          <ol className="mt-6 flex flex-col gap-6">
            {EXPLAINER.lines.map((l, i) => (
              <li data-reveal key={l} className="flex gap-5">
                <span className="mt-1.5 font-mono text-xs text-accent">0{i + 1}</span>
                <p className="font-display text-[clamp(1.35rem,2.4vw,1.9rem)] leading-snug font-medium text-balance">{l}</p>
              </li>
            ))}
          </ol>
          <a data-reveal href="#" className="mt-8 inline-flex items-center gap-2 font-medium text-accent">
            What is Envestnet <ArrowRight className="size-4" />
          </a>
        </div>

        <div className="flex min-w-0 flex-col gap-8">
          {/* Simple diagram: the jobs, connected. Same diagram ships on the explainer page. */}
          <svg ref={diagram} viewBox="0 0 560 300" className="w-full" role="img" aria-label="Plan connects to invest, invest to report; run the firm underpins all three; hand off branches from invest.">
            <defs>
              <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 z" fill="var(--accent)" />
              </marker>
            </defs>
            <g fill="none" stroke="var(--accent)" strokeWidth="1.5" markerEnd="url(#arr)">
              <path data-draw d="M150 70 H205" />
              <path data-draw d="M335 70 H390" />
              <path data-draw d="M270 100 V150" />
              <path data-draw d="M85 220 V105" opacity="0.5" markerEnd="none" />
              <path data-draw d="M465 220 V105" opacity="0.5" markerEnd="none" />
            </g>
            {[
              { x: 20, y: 40, w: 130, t: 'Plan', s: 'MoneyGuide' },
              { x: 205, y: 40, w: 130, t: 'Invest', s: 'Tamarac · models' },
              { x: 390, y: 40, w: 150, t: 'Report', s: 'Reports · portal' },
              { x: 195, y: 150, w: 150, t: 'Hand off', s: 'Managed solutions' },
            ].map((b) => (
              <g key={b.t} data-box>
                <rect x={b.x} y={b.y} width={b.w} height="60" rx="12" fill="var(--card)" stroke="var(--border)" />
                <text x={b.x + 16} y={b.y + 27} fill="var(--foreground)" fontSize="16" fontWeight="600" fontFamily="var(--font-display)">{b.t}</text>
                <text x={b.x + 16} y={b.y + 46} fill="var(--muted-foreground)" fontSize="11" fontFamily="var(--font-mono)">{b.s}</text>
              </g>
            ))}
            <g data-box>
              <rect x="20" y="220" width="520" height="56" rx="12" fill="color-mix(in oklch, var(--accent) 10%, transparent)" stroke="color-mix(in oklch, var(--accent) 35%, transparent)" />
              <text x="36" y="246" fill="var(--foreground)" fontSize="15" fontWeight="600" fontFamily="var(--font-display)">Run the firm</text>
              <text x="36" y="264" fill="var(--muted-foreground)" fontSize="11" fontFamily="var(--font-mono)">Data &amp; AI · your CRM and custodian, connected</text>
            </g>
          </svg>

          {/* Comparison FAQ: the same structured answers feed llms.txt and FAQ markup */}
          <div data-reveal className="rounded-2xl border bg-card/40">
            <div className="flex items-center justify-between gap-3 border-b px-5 py-3">
              <p className="text-sm font-medium">Straight answers</p>
              <Badge variant="warn" className="font-mono text-[10px] uppercase">Draft · compliance review</Badge>
            </div>
            {EXPLAINER.faq.map((f, i) => {
              const isOpen = open === i
              return (
                <div key={f.q} className="border-b last:border-0">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-medium hover:text-accent"
                  >
                    {f.q}
                    <Plus className={cn('size-4 shrink-0 transition-transform duration-300', isOpen && 'rotate-45')} />
                  </button>
                  <div className={cn('grid transition-[grid-template-rows] duration-300 ease-out', isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
                    <p className="overflow-hidden px-5 text-sm text-muted-foreground">
                      <span className="block pb-4">{f.a}</span>
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
