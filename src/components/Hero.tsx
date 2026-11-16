import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'

// three.js is ~1MB; load it after the first paint so the headline and Dial show immediately.
const Constellation = lazy(() => import('@/components/Constellation').then((m) => ({ default: m.Constellation })))
import { RoleToggle, StopSlider } from '@/components/DialControls'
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
  const [showConstellation, setShowConstellation] = useState(() => typeof window === 'undefined' || window.matchMedia('(min-width: 768px)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    const on = () => setShowConstellation(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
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
    <section ref={root} id="top" className="dark grain grain-dark relative isolate flex min-h-[90svh] flex-col overflow-hidden pt-16">
      {/* Atmosphere under the canvas: layered colour fields, a faint fading grid, with the shared film grain on top, so black never reads flat. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20 bg-[linear-gradient(180deg,#06182a,#020f1c_55%,#020f1c)]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20 bg-[radial-gradient(55%_60%_at_78%_32%,oklch(0.55_0.1_185/0.28),transparent_70%),radial-gradient(45%_55%_at_92%_85%,oklch(0.46_0.18_268/0.28),transparent_70%),radial-gradient(40%_50%_at_8%_95%,oklch(0.5_0.09_200/0.14),transparent_70%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20 opacity-[0.07] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(70%_60%_at_70%_40%,black,transparent_75%)]" />
      {/* The 3D constellation is desktop and tablet only; phones get the atmosphere without it (and skip loading three.js). */}
      {showConstellation && (
        <Suspense fallback={null}>
          <Constellation resolved={resolved} reduced={reduced} />
        </Suspense>
      )}
      {/* Legibility wash over the canvas, heavier on the text side */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-0 bg-[radial-gradient(110%_90%_at_0%_45%,color-mix(in_oklab,var(--background)_78%,transparent)_20%,transparent_65%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-background to-transparent" />

      <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 pt-10 pb-8 sm:px-6">
        <div className="max-w-2xl">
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
          className="grid gap-4 rounded-2xl border border-border bg-card/80 p-4 shadow-2xl shadow-black/40 backdrop-blur-xl sm:gap-6 sm:p-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1.4fr)_minmax(0,1fr)] lg:items-center lg:gap-10"
        >
          <div className="min-w-0">
            <p className="hidden font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase sm:block">How much do you want to run yourself?</p>
            <p className="font-display text-xl font-semibold sm:mt-2 sm:text-2xl" data-swap key={stop.key}>
              {stop.label}
            </p>
          </div>
          <div className="min-w-0">
            <StopSlider dial={dial} setDial={setDial} />
            <div className="mt-2 hidden justify-between font-mono text-[10px] tracking-wide text-muted-foreground uppercase sm:flex">
              <span>I do it all</span>
              <span>Handle it for me</span>
            </div>
          </div>
          <div className="min-w-0">
            <RoleToggle dial={dial} setDial={setDial} className="max-sm:[&_button]:h-8 max-sm:[&_button]:text-sm" />
          </div>
        </div>
      </div>
    </section>
  )
}
