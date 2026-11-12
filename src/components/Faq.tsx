import { useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { EXPLAINER } from '@/data/content'
import { useReveal } from '@/lib/motion'
import { cn } from '@/lib/utils'

// Comparison FAQ: the same structured answers feed llms.txt and FAQ markup.
export function Faq({ reduced }: { reduced: boolean }) {
  const root = useRef<HTMLElement>(null)
  const [open, setOpen] = useState<number | null>(0)
  useReveal(root, reduced)

  return (
    <section ref={root} id="faq" className="scroll-mt-20 border-t bg-surface px-4 py-24 sm:px-6">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-20">
        <div data-reveal>
          <p className="font-mono text-xs tracking-[0.08em] text-muted-foreground uppercase">FAQ</p>
          <h2 className="mt-4 text-[clamp(1.8rem,3.4vw,2.6rem)] leading-[1.05] font-semibold">Straight answers</h2>
          <p className="mt-3 max-w-sm text-muted-foreground">The questions advisors and firm leaders ask us most.</p>
        </div>
        <div data-reveal className="rounded-2xl border bg-card/40">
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
    </section>
  )
}
