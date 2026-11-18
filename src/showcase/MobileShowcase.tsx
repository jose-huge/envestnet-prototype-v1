import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { resolve, type DialState, type TourKey } from '@/data/dial'
import { usePrefersReducedMotion } from '@/lib/motion'
import { ChatDemo } from './ChatDemo'
import { HeroTiles } from './HeroTiles'
import { FOR_YOU_CARDS, type Calls } from './forYouFan'
import { JourneyCallout, StageBooking, StageBrief, type Moment } from './journey'

// Mobile view = the real prototype, live in a phone, on a full-width stage. The phone scrolls and clicks exactly
// like the prototype does (it is the prototype, in an iframe, so it gets true phone breakpoints). The one staged
// staged moments, both read from the phone's scroll position (they never drive it): at the top, the platform's pieces
// sit beside the phone, lit to match the Dial (inside the phone the same tiles reorganise, the ones in use rising to the top); while "For [advisors] who…" is in the phone, steps 2–4 fan out of it;
// while the explainer is crossing the middle of the phone, the assistant plays a short conversation to its right.

const PHONE_W = 390
const PHONE_H = 844
const BEZEL = 10
const CARD_BASE = PHONE_W - 32 // the card inside the phone: phone width minus the section's 16px gutters. Fan cards match it

interface Bridge {
  setDial: (n: Partial<DialState>) => void
  openTour: (t: TourKey) => void
  openBook: () => void
  getDial: () => DialState
}
type PhoneWindow = Window & { __showcase?: Bridge }

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))
const ease = (t: number) => t * t * (3 - 2 * t)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

// Keeps a panel mounted for a moment after it is no longer wanted, so it can slide back out.
function useLinger(on: boolean, reduced: boolean) {
  const [shown, setShown] = useState(false)
  const [leaving, setLeaving] = useState(false)
  useEffect(() => {
    if (on) {
      setShown(true)
      setLeaving(false)
      return
    }
    setLeaving(true)
    const t = window.setTimeout(() => {
      setShown(false)
      setLeaving(false)
    }, reduced ? 0 : 500)
    return () => window.clearTimeout(t)
  }, [on, reduced])
  return { shown, leaving }
}
const slide = (leaving: boolean) =>
  leaving ? 'pointer-events-none animate-out fade-out slide-out-to-right-8 fill-mode-forwards duration-500' : 'animate-in fade-in slide-in-from-right-8 duration-700'

export function MobileShowcase({ src }: { src: string }) {
  const stage = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const cardEls = useRef<(HTMLDivElement | null)[]>([])
  const heroLayer = useRef<HTMLDivElement>(null)
  const reduced = usePrefersReducedMotion()
  const [chatOn, setChatOn] = useState(false)
  const chatRef = useRef(false)
  // The chat stays mounted for a moment after it is no longer wanted, so it can slide back out to the right.
  const [chatShown, setChatShown] = useState(false)
  const [chatLeaving, setChatLeaving] = useState(false)
  const chatExit = useRef<number | undefined>(undefined)
  useEffect(() => {
    window.clearTimeout(chatExit.current)
    if (chatOn) {
      setChatShown(true)
      setChatLeaving(false)
      return
    }
    setChatLeaving(true)
    chatExit.current = window.setTimeout(
      () => {
        setChatShown(false)
        setChatLeaving(false)
      },
      reduced ? 0 : 500,
    )
    return () => window.clearTimeout(chatExit.current)
  }, [chatOn, reduced])
  const [size, setSize] = useState({ w: 0, h: 0 })
  // Which stage of Priya's journey the phone is showing (null between moments), and the two panels that come with the last two.
  const [moment, setMoment] = useState<Moment | null>(null)
  const momentRef = useRef<Moment | null>(null)
  const lastMoment = useRef<Moment>('hero')
  if (moment) lastMoment.current = moment
  const brief = useLinger(moment === 'brief', reduced)
  const book = useLinger(moment === 'book', reduced)
  // Which fan cards are fully out: their data animates in then, and resets once they tuck back.
  const [outs, setOuts] = useState<boolean[]>(() => FOR_YOU_CARDS.map(() => false))
  const outsRef = useRef(outs)
  const [dial, setDialState] = useState<DialState>({ stop: 1, role: 'advisor', client: false })

  const bridge = () => (frame.current?.contentWindow as PhoneWindow | null)?.__showcase
  const calls: Calls = useMemo(
    () => ({
      setDial: (n) => {
        setDialState((d) => ({ ...d, ...n }))
        bridge()?.setDial(n)
      },
      openTour: (t) => bridge()?.openTour(t),
      openBook: () => bridge()?.openBook(),
    }),
    [],
  )
  const resolved = useMemo(() => resolve(dial), [dial])

  // The fan cards follow the Dial that lives in the phone.
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return
      const m = e.data as { type?: string; dial?: DialState }
      if (m?.type === 'showcase:dial' && m.dial) setDialState(m.dial)
    }
    window.addEventListener('message', on)
    return () => window.removeEventListener('message', on)
  }, [])

  useLayoutEffect(() => {
    const el = stage.current
    if (!el) return
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const layout = useMemo(() => {
    const pad = 28
    const s = Math.max(0.3, Math.min(1.1, (size.h - pad * 2 - BEZEL * 2) / PHONE_H))
    const phoneW = PHONE_W * s + BEZEL * 2
    const cardW = CARD_BASE * s // same visual size as the card in the phone
    return { s, phoneW, phoneH: PHONE_H * s + BEZEL * 2, cardW, ...size }
  }, [size])
  const lay = useRef(layout)
  lay.current = layout

  // Read the phone's scroll and pose the cards. Read-only: the phone is never scrolled from here.
  useEffect(() => {
    let raf = 0
    const tick = () => {
      raf = requestAnimationFrame(tick)
      const win = frame.current?.contentWindow
      const L = lay.current
      const d = win?.document
      if (!win || !d?.body || !L.h) return

      const vh = win.innerHeight
      const first = d.querySelector('#for-you ol > li')?.getBoundingClientRect()
      const section = d.querySelector('#for-you')?.getBoundingClientRect()
      let p = 0
      let o = 0
      if (first && section) {
        // In: once the step carousel is near the top of the phone (its top at 40% of the screen, fully out at 15%). Out: the fan
        // tucks back behind the phone as the end of the section comes up, finishing (section bottom at 55% of the screen) before the
        // side chat arrives (explainer top at 50%), so the two never overlap.
        p = ease(clamp01((vh * 0.4 - first.top) / (vh * 0.25)))
        o = ease(clamp01((vh * 0.8 - section.bottom) / (vh * 0.25)))
      }

      // The hero's selections sit beside the phone at the top and lift away as it scrolls on.
      const hl = heroLayer.current
      if (hl) {
        const hp = ease(clamp01(win.scrollY / (vh * 0.5)))
        hl.style.opacity = String(1 - hp)
        hl.style.transform = `translateY(${-hp * 24}px)`
      }

      // The assistant is here while the explainer crosses the middle of the phone: it arrives when the section's top is half way
      // up, and leaves when its bottom is. Scrolling out either way resets it.
      const ex = d.querySelector('#explainer')?.getBoundingClientRect()
      const on = !!ex && ex.top < vh * 0.5 && ex.bottom > vh * 0.5
      if (on !== chatRef.current) {
        chatRef.current = on
        setChatOn(on)
      }

      // The journey moment: the hero at the top, the cards while they are fanned out, the chat while it plays, then the brief while
      // "The first 90 days" crosses the middle of the phone, and the booking while "Next step" does.
      const mid = (sel: string) => {
        const r = d.querySelector(sel)?.getBoundingClientRect()
        return !!r && r.top < vh * 0.5 && r.bottom > vh * 0.5
      }
      const m: Moment | null =
        win.scrollY < vh * 0.4 ? 'hero' : p > 0.5 && o < 0.5 ? 'cards' : on ? 'chat' : mid('#ninety-days') ? 'brief' : mid('#next') ? 'book' : null
      if (m !== momentRef.current) {
        momentRef.current = m
        setMoment(m)
      }

      FOR_YOU_CARDS.forEach((c, i) => {
        const el = cardEls.current[i]
        if (!el) return
        const lag = (c.delay ?? 0) * 0.35
        const pi = ease(clamp01((p - lag) / (1 - lag)))
        const e = pi * (1 - o)
        const rest = L.phoneW / 2 + L.cardW / 2 - L.cardW * 0.2 + c.out * L.cardW
        const maxX = L.w / 2 - L.cardW / 2 - 12
        const x = c.side * (c.bleed ? rest : Math.min(rest, maxX)) * e
        const y = c.y * L.h * e
        el.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) rotate(${c.rot * e}deg) scale(${lerp(0.7, 1, e) * L.s * (c.size ?? 1)})`
        el.style.opacity = String(Math.min(1, e * 2.2))
        el.style.pointerEvents = e > 0.7 ? 'auto' : 'none'
        const out = e > 0.9 || (outsRef.current[i] && e > 0.4)
        if (out !== outsRef.current[i]) {
          outsRef.current = outsRef.current.map((v, k) => (k === i ? out : v))
          setOuts(outsRef.current)
        }
      })
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const onLoad = () => {
    // Pick up the phone's Dial once it has mounted.
    window.setTimeout(() => {
      const d = (frame.current?.contentWindow as PhoneWindow | null)?.__showcase?.getDial()
      if (d) setDialState(d)
    }, 400)
  }

  // Scrolling beside the phone scrolls the phone, so the whole stage feels like one surface.
  const onWheel = (e: React.WheelEvent) => {
    frame.current?.contentWindow?.scrollBy({ top: e.deltaY * (e.deltaMode === 1 ? 16 : 1) })
  }

  const ctx = { dial, resolved, calls }
  const free = (layout.w - layout.phoneW) / 2
  const chatW = Math.max(240, Math.min(440, free - 40))

  return (
    <div
      ref={stage}
      onWheel={onWheel}
      className="relative isolate size-full overflow-hidden bg-[#0f0f0f]"
    >
      {/* The whole platform beside the phone, with the pieces this Dial answer uses lit. */}
      <div ref={heroLayer} className="pointer-events-none absolute inset-0 z-0" style={{ opacity: 0 }}>
        <HeroTiles active={resolved.active} layout={layout} />
      </div>

      {/* The assistant, playing a conversation to the right of the phone. */}
      {chatShown && (
        <div
          className={`absolute top-1/2 z-20 -translate-y-1/2 motion-reduce:animate-none ${
            chatLeaving ? 'pointer-events-none animate-out fade-out slide-out-to-right-8 fill-mode-forwards duration-500' : 'animate-in fade-in slide-in-from-right-8 duration-700'
          }`}
          style={{ left: `calc(50% + ${layout.phoneW / 2 + 28}px)`, width: chatW }}
        >
          <ChatDemo key={`${dial.stop}-${dial.role}`} dial={dial} reduced={reduced} onTour={calls.openTour} onBook={calls.openBook} style={{ maxHeight: layout.h - 48 }} />
        </div>
      )}

      {/* Priya's journey: one callout, top left of the stage, for the moment the phone is showing. */}
      <div
        aria-live="polite"
        className={`pointer-events-none absolute z-20 transition-opacity duration-500 ${moment ? 'opacity-100' : 'opacity-0'}`}
        style={{ left: Math.max(32, Math.min(72, free * 0.12)), top: Math.max(32, layout.h * 0.07), width: Math.max(220, Math.min(400, free - Math.max(32, Math.min(72, free * 0.12)) - 48)) }}
      >
        <JourneyCallout moment={moment ?? lastMoment.current} />
      </div>

      {/* 04 · Deliberate and 05 · Decide: the business case and the prefilled booking, to the right of the phone. */}
      {brief.shown && (
        <div className={`absolute top-1/2 z-20 -translate-y-1/2 motion-reduce:animate-none ${slide(brief.leaving)}`} style={{ left: `calc(50% + ${layout.phoneW / 2 + 28}px)`, width: chatW }}>
          <StageBrief dial={dial} resolved={resolved} />
        </div>
      )}
      {book.shown && (
        <div className={`absolute top-1/2 z-20 -translate-y-1/2 motion-reduce:animate-none ${slide(book.leaving)}`} style={{ left: `calc(50% + ${layout.phoneW / 2 + 28}px)`, width: chatW }}>
          <StageBooking dial={dial} resolved={resolved} onBook={calls.openBook} />
        </div>
      )}

      {/* Fan cards sit behind the phone and slide out from its edges, so they never cover what you tap in it. */}
      <div className="pointer-events-none absolute inset-0 z-0">
        {FOR_YOU_CARDS.map((c, i) => (
          <div
            key={c.key}
            ref={(el) => {
              cardEls.current[i] = el
            }}
            className="absolute top-1/2 left-1/2 will-change-transform"
            style={{ width: CARD_BASE, opacity: 0, pointerEvents: 'none', zIndex: c.z ?? i + 1 }}
          >
            {c.render(ctx, outs[i])}
          </div>
        ))}
      </div>

      <div
        className="absolute top-1/2 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[2.75rem] border-[#2f3a44] bg-background shadow-[0_40px_120px_-20px_rgba(0,0,0,0.8)]"
        style={{ width: layout.phoneW, height: layout.phoneH, borderWidth: BEZEL }}
      >
        <div style={{ width: PHONE_W, height: PHONE_H, transform: `scale(${layout.s})`, transformOrigin: 'top left' }}>
          <iframe
            ref={frame}
            title="Envestnet homepage prototype, mobile"
            src={src}
            onLoad={onLoad}
            className="block border-0 bg-background"
            style={{ width: PHONE_W, height: PHONE_H }}
          />
        </div>
      </div>
    </div>
  )
}
