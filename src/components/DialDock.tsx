import { useLayoutEffect, useRef } from 'react'
import { StopSlider } from '@/components/DialControls'
import { type DialState, type Resolved } from '@/data/dial'
import { gsap } from '@/lib/motion'
import { cn } from '@/lib/utils'

// Once the hero Dial scrolls away, a compact copy docks at the bottom so the page can keep rebuilding as you read.
export function DialDock({ visible, dial, resolved, setDial }: { visible: boolean; dial: DialState; resolved: Resolved; setDial: (n: Partial<DialState>) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    gsap.to(ref.current, { y: visible ? 0 : 120, opacity: visible ? 1 : 0, duration: 0.5, ease: visible ? 'power3.out' : 'power2.in' })
  }, [visible])

  return (
    <div
      ref={ref}
      aria-hidden={!visible}
      className={cn('dark fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 text-foreground', !visible && 'pointer-events-none')}
      style={{ opacity: 0, transform: 'translateY(120px)' }}
    >
      <div className="flex w-full max-w-xl items-center gap-5 rounded-2xl border border-white/10 bg-card/90 px-5 py-3.5 shadow-2xl shadow-black/30 backdrop-blur-xl">
        <div className="hidden w-32 shrink-0 sm:block">
          <p className="font-mono text-[10px] tracking-wide text-muted-foreground uppercase">Your Dial</p>
          <p className="truncate text-sm font-medium">
            {/* Plain-text quick switch: click the role to flip between advisor and firm leader. */}
            <button
              type="button"
              onClick={() => setDial({ role: dial.role === 'leader' ? 'advisor' : 'leader' })}
              title={`Switch to ${dial.role === 'leader' ? 'advisor' : 'firm leader'}`}
              className="cursor-pointer rounded-sm underline decoration-white/30 decoration-dotted underline-offset-4 transition-colors hover:text-accent hover:decoration-accent focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              {dial.role === 'leader' ? 'Firm leader' : 'Advisor'}
            </button>
            <span data-swap key={resolved.key}> · {resolved.tick}</span>
          </p>
        </div>
        <div className="min-w-0 flex-1">
          <StopSlider dial={dial} setDial={setDial} compact />
        </div>
      </div>
    </div>
  )
}
