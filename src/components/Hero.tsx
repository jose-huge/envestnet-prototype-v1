import { lazy, Suspense, useEffect, useLayoutEffect, useRef } from 'react'
import { Badge } from '@/components/ui/badge'

// three.js is ~1MB; load it after the first paint so the headline and Dial show immediately.
const Constellation = lazy(() => import('@/components/Constellation').then((m) => ({ default: m.Constellation })))
import { ClientSwitch, RoleToggle, StopSlider } from '@/components/DialControls'
import { STOPS, type DialState, type Resolved } from '@/data/dial'
import { gsap } from '@/lib/motion'

interface Props {
  dial: DialState
  resolved: Resolved
  setDial: (n: Partial<DialState>) => void
  reduced: boolean
  onPanelVisible: (visible: boolean) => void
}

export function Hero({ dial, resolved, setDial, reduced, onPanelVisible }: Props) {
  const root = useRef<HTMLElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const stop = STOPS[dial.stop]

  // Entrance: headline lines rise in, then the Dial bar.
  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      gsap.from('[data-hero-in]', { y: 28, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.09, delay: 0.15 })
      gsap.from(panel.current, { y: 40, opacity: 0, duration: 1, ease: 'power3.out', delay: 0.55 })
    }, root)
    return () => ctx.revert()
  }, [reduced])

  useEffect(() => {
    const el = panel.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => onPanelVisible(e.isIntersecting), { threshold: 0, rootMargin: '-64px 0px 0px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [onPanelVisible])

  return (
    <section ref={root} id="top" className="dark relative isolate flex min-h-svh flex-col overflow-hidden pt-16">
      <Suspense fallback={null}>
        <Constellation resolved={resolved} reduced={reduced} />
      </Suspense>
      {/* Legibility wash over the canvas, heavier on the text side */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-0 bg-[radial-gradient(120%_90%_at_0%_40%,var(--background)_25%,transparent_70%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-background to-transparent" />

      <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 pt-10 pb-8 sm:px-6">
        <div className="max-w-2xl">
          <Badge data-hero-in variant="outline" className="mb-6 gap-2 rounded-full bg-background/50 px-3 py-1 font-mono text-[11px] tracking-wide uppercase backdrop-blur">
            <span className="size-1.5 rounded-full bg-accent" />
            Wealth management technology
          </Badge>
          <h1 data-hero-in className="text-[clamp(2.6rem,6.2vw,5rem)] leading-[0.98] font-semibold">
            Everything your practice runs on, connected.
          </h1>
          <p data-hero-in className="mt-6 max-w-xl text-lg text-muted-foreground sm:text-xl">
            Planning, trading, reporting and managed solutions on one platform. Data moves from the plan to the portfolio to the client report without re-keying. Use all of it or just the piece you need.
          </p>
        </div>
      </div>

      {/* Beat 2: the Dial. No question picker, just a control. */}
      <div id="dial" className="relative mx-auto w-full max-w-7xl scroll-mt-24 px-4 pb-10 sm:px-6">
        <div
          ref={panel}
          className="grid gap-6 rounded-2xl border border-white/15 bg-[oklch(0.25_0.006_260/0.85)] p-5 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1.4fr)_minmax(0,1fr)] lg:items-center lg:gap-10"
        >
          <div className="min-w-0">
            <p className="text-sm font-medium">Tell us how you work. We’ll show you the parts that fit.</p>
            <p className="mt-3 font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">How much do you want to run yourself?</p>
            <p className="mt-2 font-display text-2xl font-semibold" data-swap key={stop.key}>
              {stop.label}
            </p>
            <Badge variant={stop.source === 'envestnet' ? 'accent' : 'warn'} className="mt-2 font-mono text-[10px] uppercase">
              {stop.source === 'envestnet' ? 'Mapping from Envestnet' : 'Huge hypothesis'}
            </Badge>
          </div>
          <div className="min-w-0">
            <StopSlider dial={dial} setDial={setDial} />
            <div className="mt-2 flex justify-between font-mono text-[10px] tracking-wide text-muted-foreground uppercase">
              <span>I do it all</span>
              <span>Handle it for me</span>
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-4">
            <RoleToggle dial={dial} setDial={setDial} />
            <ClientSwitch dial={dial} setDial={setDial} />
          </div>
        </div>
      </div>
    </section>
  )
}
