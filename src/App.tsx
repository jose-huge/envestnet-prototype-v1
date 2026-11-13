import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { resolve, type DialState, type TourKey } from '@/data/dial'
import { Flip, gsap, usePrefersReducedMotion } from '@/lib/motion'
import { SiteHeader } from '@/components/SiteHeader'
import { Hero } from '@/components/Hero'
import { ForYou } from '@/components/ForYou'
import { PlatformMap } from '@/components/PlatformMap'
import { AiDock } from '@/components/AiDock'
import { TourDialog } from '@/components/tours/TourDialog'
import { BookDialog } from '@/components/BookDialog'
import { Explainer } from '@/components/Explainer'
import { Latest } from '@/components/Latest'
import { NinetyDays } from '@/components/NinetyDays'
import { Stories } from '@/components/Stories'
import { NextStep } from '@/components/NextStep'
import { Close } from '@/components/Close'
import { Faq } from '@/components/Faq'
import { SiteFooter } from '@/components/SiteFooter'
import { ScrollTrigger } from '@/lib/motion'

// Review hook: a page can set window.__PREVIEW to open a specific state (used for screenshots and pitch links).
type Preview = Partial<DialState> & { scrollTo?: string; tour?: TourKey }
const PREVIEW: Preview = (typeof window !== 'undefined' && (window as unknown as { __PREVIEW?: Preview }).__PREVIEW) || {}

export default function App() {
  const [dial, setDialRaw] = useState<DialState>({ stop: PREVIEW.stop ?? 1, role: PREVIEW.role ?? 'advisor', client: PREVIEW.client ?? false })
  const [tour, setTour] = useState<TourKey | null>(PREVIEW.tour ?? null)

  useLayoutEffect(() => {
    if (!PREVIEW.scrollTo) return
    const go = () => document.getElementById(PREVIEW.scrollTo!)?.scrollIntoView({ behavior: 'instant' as ScrollBehavior })
    go()
    // Again after ScrollTrigger and the lazy 3D chunk settle the layout.
    const t = window.setTimeout(go, 400)
    return () => window.clearTimeout(t)
  }, [])
  const [bookOpen, setBookOpen] = useState(false)
  const [dockVisible, setDockVisible] = useState(false)
  const reduced = usePrefersReducedMotion()
  const flipState = useRef<Flip.FlipState | null>(null)
  const resolved = useMemo(() => resolve(dial), [dial])

  // Capture layout before the change, so the page can morph into its new version.
  const dialRef = useRef(dial)
  dialRef.current = dial
  const setDial = useCallback(
    (next: Partial<DialState>) => {
      const prev = dialRef.current
      const merged = { ...prev, ...next }
      if (merged.stop === prev.stop && merged.role === prev.role && merged.client === prev.client) return
      if (!reduced) flipState.current = Flip.getState('[data-flip]')
      dialRef.current = merged
      setDialRaw(merged)
    },
    [reduced],
  )

  useLayoutEffect(() => {
    const state = flipState.current
    if (!state) return
    flipState.current = null
    Flip.from(state, {
      duration: 0.7,
      ease: 'power3.inOut',
      absolute: false,
      nested: true,
      stagger: 0.025,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.5, ease: 'power2.out' }),
      onLeave: (els) => gsap.to(els, { opacity: 0, duration: 0.25 }),
      // Layout heights change with the answer; keep scroll-driven animations in sync.
      onComplete: () => ScrollTrigger.refresh(),
    })
    gsap.fromTo(
      '[data-swap]',
      { opacity: 0, y: 14, filter: 'blur(8px)' },
      { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.6, ease: 'power3.out', stagger: 0.04, clearProps: 'filter' },
    )
  }, [dial])

  return (
    <div className="relative min-h-svh overflow-x-clip">
      <SiteHeader dial={dial} resolved={resolved} setDial={setDial} onBook={() => setBookOpen(true)} />
      <main>
        <Hero dial={dial} resolved={resolved} setDial={setDial} reduced={reduced} onPanelVisible={(v) => setDockVisible(!v)} />
        <Latest dial={dial} reduced={reduced} />
        <ForYou dial={dial} resolved={resolved} setDial={setDial} onTour={setTour} onBook={() => setBookOpen(true)} />
        <Explainer reduced={reduced} />
        <PlatformMap resolved={resolved} onTour={setTour} />
        <NinetyDays reduced={reduced} />
        <Stories dial={dial} reduced={reduced} />
        <NextStep dial={dial} resolved={resolved} reduced={reduced} onBook={() => setBookOpen(true)} onTour={setTour} />
        <Close dial={dial} reduced={reduced} />
        <Faq reduced={reduced} />
      </main>
      <SiteFooter />
      <AiDock visible={dockVisible} dial={dial} resolved={resolved} setDial={setDial} onTour={setTour} onBook={() => setBookOpen(true)} />
      <TourDialog tour={tour} onOpenChange={(o) => !o && setTour(null)} onBook={() => { setTour(null); setBookOpen(true) }} />
      <BookDialog open={bookOpen} onOpenChange={setBookOpen} dial={dial} resolved={resolved} onTour={setTour} />
    </div>
  )
}
