import { useEffect, useLayoutEffect, useRef } from 'react'
import { RoleToggle, StopSlider } from '@/components/DialControls'
import { HeroGraphic, HeroGraphicMini } from '@/components/HeroGraphic'
import { IS_SHOWCASE } from '@/lib/showcase'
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
    <section ref={root} id="top" className="dark grain grain-dark relative isolate flex min-h-[90svh] flex-col overflow-hidden pt-16">
      {/* Atmosphere under the canvas: layered colour fields, a faint fading grid, with the shared film grain on top, so black never reads flat. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20 bg-[linear-gradient(180deg,#1b2127,#12161a_55%,#12161a)]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20 bg-[radial-gradient(55%_60%_at_78%_32%,oklch(0.6_0.02_250/0.22),transparent_70%),radial-gradient(45%_55%_at_92%_85%,oklch(0.5_0.03_255/0.2),transparent_70%),radial-gradient(40%_50%_at_8%_95%,oklch(0.55_0.02_250/0.12),transparent_70%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-20 opacity-[0.07] max-sm:hidden [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(70%_60%_at_70%_40%,black,transparent_75%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-background to-transparent" />

      <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 pt-10 pb-8 sm:px-6">
        {/* Wide desktop only: the platform as tiles, lit by the Dial. Smaller screens get the atmosphere alone. */}
        <div data-hero-in className="pointer-events-none absolute top-1/2 -right-8 z-10 hidden w-[clamp(26rem,46vw,46rem)] -translate-y-1/2 xl:block">
          <HeroGraphic resolved={resolved} />
        </div>
        <div className="max-w-2xl">
          <h1 data-hero-in className="text-[clamp(2.6rem,6.2vw,5rem)] leading-[0.98] font-semibold lg:text-[clamp(2.08rem,4.96vw,4rem)]">
            <span data-swap key={stop.key}>{stop.hero}</span>
          </h1>
          <p data-hero-in className={`mt-6 max-w-xl text-lg text-muted-foreground sm:block sm:text-xl ${IS_SHOWCASE ? '' : 'hidden'}`}>
            Envestnet puts planning, trading, reporting and managed solutions on one platform, so nothing gets re-keyed. Use all of it, or just the piece you need.
          </p>
          {/* Below wide desktop: every piece as a tile, the ones in use on top and the rest faded below. They reorganise as the Dial moves. */}
          <div data-hero-in className={`max-w-lg xl:hidden ${IS_SHOWCASE ? 'mt-5' : 'mt-6 sm:mt-8'}`}>
            <HeroGraphicMini resolved={resolved} compact={IS_SHOWCASE} />
          </div>
        </div>
      </div>

      {/* Beat 2: the Dial. No question picker, just a control. */}
      <div id="dial" className="relative mx-auto w-full max-w-7xl scroll-mt-24 px-4 pb-10 sm:px-6">
        <div
          ref={panel}
          className="grid gap-3 rounded-2xl border border-border bg-card/80 p-3.5 shadow-2xl shadow-black/40 backdrop-blur-xl sm:gap-6 sm:p-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1.4fr)_minmax(0,1fr)] lg:items-center lg:gap-10"
        >
          <div className="min-w-0">
            <p className="font-mono text-sm tracking-normal text-muted-foreground uppercase sm:tracking-[0.06em]">How much do you want to run yourself?</p>
            {/* Phones skip the answer line: the lit tick under the slider already says it. */}
            <p className="mt-2 hidden font-display text-2xl font-semibold sm:block" data-swap key={stop.key}>
              {stop.label}
            </p>
          </div>
          <div className="min-w-0">
            <StopSlider dial={dial} setDial={setDial} />
            <div className="mt-2 hidden justify-between font-mono text-sm tracking-wide text-muted-foreground uppercase sm:flex">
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
