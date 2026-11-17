import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { resolve, type DialState, type TourKey } from '@/data/dial'
import { Flip, gsap, usePrefersReducedMotion } from '@/lib/motion'
import { SiteHeader } from '@/components/SiteHeader'
import { Hero } from '@/components/Hero'
import { ForYou } from '@/components/ForYou'
import { AiDock } from '@/components/AiDock'
import { TourDialog } from '@/components/tours/TourDialog'
import { BookDialog } from '@/components/BookDialog'
import { Explainer } from '@/components/Explainer'
import { NinetyDays } from '@/components/NinetyDays'
import { Stories } from '@/components/Stories'
import { NextStep } from '@/components/NextStep'
import { Close } from '@/components/Close'
import { Faq } from '@/components/Faq'
import { SiteFooter } from '@/components/SiteFooter'
import { ScrollTrigger } from '@/lib/motion'
import { IS_SHOWCASE } from '@/lib/showcase'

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
  // Phones: the chat bar waits until the section after "For advisors who…" (the explainer) is coming into view.
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches)
  const [pastForYou, setPastForYou] = useState(false)
  const [pastExplainer, setPastExplainer] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const on = () => setNarrow(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  useEffect(() => {
    const el = document.getElementById('explainer')
    if (!el) return
    // Phones: the bar is here once the explainer's top is half way up the screen. In the Mobile presentation it folds down to the
    // chat bubble when the explainer's bottom is half way up (a zero-height band across the middle of the screen), as the side
    // chat (src/showcase) slides away. On a real phone it stays once reached, so the assistant is still there lower down.
    const io = new IntersectionObserver(([e]) => {
      setPastForYou(IS_SHOWCASE ? e.isIntersecting : e.isIntersecting || e.boundingClientRect.top < 0)
      setPastExplainer(!e.isIntersecting && e.boundingClientRect.bottom < window.innerHeight / 2)
    }, {
      rootMargin: IS_SHOWCASE ? '-50% 0px -50% 0px' : '0px 0px -50% 0px',
    })
    io.observe(el)
    return () => io.disconnect()
  }, [])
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

  // Mobile presentation (?showcase=1): this page runs live inside a phone on the parent's stage and scrolls and
  // clicks as normal. The stage mirrors the Dial and can drive it (and open tours) through this small bridge.
  const showcase = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('showcase')
  useEffect(() => {
    if (!showcase) return
    // A phone has no visible scrollbar; hiding it keeps the page the same width as a real device.
    const style = document.createElement('style')
    style.textContent = 'html{scrollbar-width:none}html::-webkit-scrollbar{display:none}'
    document.head.appendChild(style)
    return () => style.remove()
  }, [showcase])
  useEffect(() => {
    if (!showcase) return
    ;(window as unknown as { __showcase: unknown }).__showcase = {
      setDial,
      openTour: setTour,
      openBook: () => setBookOpen(true),
      getDial: () => dialRef.current,
    }
    if (window.parent !== window) window.parent.postMessage({ type: 'showcase:dial', dial }, window.location.origin)
  }, [showcase, dial, setDial])

  return (
    <div className="relative min-h-svh overflow-x-clip">
      <SiteHeader dial={dial} resolved={resolved} setDial={setDial} onBook={() => setBookOpen(true)} />
      <main>
        <Hero dial={dial} resolved={resolved} setDial={setDial} reduced={reduced} onPanelVisible={(v) => setDockVisible(!v)} />
        <ForYou dial={dial} resolved={resolved} setDial={setDial} onTour={setTour} onBook={() => setBookOpen(true)} />
        <Explainer reduced={reduced} />
        <NinetyDays reduced={reduced} />
        <Stories dial={dial} reduced={reduced} />
        <NextStep dial={dial} resolved={resolved} reduced={reduced} onBook={() => setBookOpen(true)} onTour={setTour} />
        <Close dial={dial} reduced={reduced} />
        <Faq reduced={reduced} />
      </main>
      <SiteFooter />
      <AiDock visible={dockVisible && (!narrow || pastForYou)} autoMinimize={IS_SHOWCASE && pastExplainer} dial={dial} resolved={resolved} setDial={setDial} onTour={setTour} onBook={() => setBookOpen(true)} />
      <TourDialog tour={tour} onOpenChange={(o) => !o && setTour(null)} onBook={() => { setTour(null); setBookOpen(true) }} />
      <BookDialog open={bookOpen} onOpenChange={setBookOpen} dial={dial} resolved={resolved} onTour={setTour} />
    </div>
  )
}
