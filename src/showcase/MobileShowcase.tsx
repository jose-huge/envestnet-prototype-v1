import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { HeroTile, heroKeys } from '@/components/HeroGraphic'
import { resolve, type DialState, type TourKey } from '@/data/dial'
import { FOR_YOU_CARDS, type Calls } from './forYouFan'

// Mobile view = the real prototype, live in a phone, on a full-width stage. The phone scrolls and clicks exactly
// like the prototype does (it is the prototype, in an iframe, so it gets true phone breakpoints). The one staged
// staged moments, both read from the phone's scroll position (they never drive it): at the top, the pieces this answer
// uses sit on the stage either side of the phone; while "For [advisors] who…" is in the phone, steps 2–4 fan out of it.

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

export function MobileShowcase({ src }: { src: string }) {
  const stage = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const cardEls = useRef<(HTMLDivElement | null)[]>([])
  const heroLayer = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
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
        // In: as step 1 rises into the phone. Out: as the section leaves the top.
        p = ease(clamp01((vh * 0.78 - first.top) / (vh * 0.4)))
        o = ease(clamp01((vh * 0.55 - section.bottom) / (vh * 0.35)))
      }

      // The hero's selections sit beside the phone at the top and lift away as it scrolls on.
      const hl = heroLayer.current
      if (hl) {
        const hp = ease(clamp01(win.scrollY / (vh * 0.5)))
        hl.style.opacity = String(1 - hp)
        hl.style.transform = `translateY(${-hp * 24}px)`
      }

      FOR_YOU_CARDS.forEach((c, i) => {
        const el = cardEls.current[i]
        if (!el) return
        const lag = (c.delay ?? 0) * 0.35
        const pi = ease(clamp01((p - lag) / (1 - lag)))
        const e = pi * (1 - o)
        const rest = L.phoneW / 2 + L.cardW / 2 - L.cardW * 0.2 + c.out * L.cardW
        const maxX = L.w / 2 - L.cardW / 2 - 12
        const x = c.side * Math.min(rest, maxX) * e
        const y = c.y * L.h * e
        el.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) rotate(${c.rot * e}deg) scale(${lerp(0.7, 1, e) * L.s})`
        el.style.opacity = String(Math.min(1, e * 2.2))
        el.style.pointerEvents = e > 0.7 ? 'auto' : 'none'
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
  const keys = heroKeys(resolved)
  const answer = keys.join('>')
  const tileW = Math.max(150, Math.min(250, (layout.w - layout.phoneW) / 2 - 56))
  const sideX = layout.phoneW / 2 + 32

  return (
    <div
      ref={stage}
      onWheel={onWheel}
      className="relative isolate size-full overflow-hidden bg-[radial-gradient(60%_70%_at_50%_30%,oklch(0.32_0.07_235/0.55),transparent_70%),radial-gradient(45%_55%_at_90%_95%,oklch(0.46_0.18_268/0.22),transparent_70%),linear-gradient(180deg,#06182a,#020f1c)]"
    >
      {/* The hero's selections, outside the phone: alternate sides, the right column a little lower. */}
      <div ref={heroLayer} className="pointer-events-none absolute inset-0 z-0" style={{ opacity: 0 }}>
        {([-1, 1] as const).map((side) => (
          <ul
            key={`${side}-${answer}`}
            aria-label="What this answer uses"
            className="absolute top-1/2 flex flex-col gap-3"
            style={{
              width: tileW,
              ...(side < 0 ? { right: `calc(50% + ${sideX}px)` } : { left: `calc(50% + ${sideX}px)` }),
              transform: `translateY(calc(-50% ${side < 0 ? '-' : '+'} 30px))`,
            }}
          >
            {keys.map((k, i) => ((i % 2 === 0) === (side < 0) ? <HeroTile key={k} nodeKey={k} index={i} inUse={resolved.inUse.includes(k)} /> : null))}
          </ul>
        ))}
      </div>

      {/* Fan cards sit behind the phone and slide out from its edges, so they never cover what you tap in it. */}
      <div className="pointer-events-none absolute inset-0 z-0">
        {FOR_YOU_CARDS.map((c, i) => (
          <div
            key={c.key}
            ref={(el) => {
              cardEls.current[i] = el
            }}
            className="absolute top-1/2 left-1/2 will-change-transform"
            style={{ width: CARD_BASE, opacity: 0, pointerEvents: 'none', zIndex: i + 1 }}
          >
            {c.render(ctx)}
          </div>
        ))}
      </div>

      <div
        className="absolute top-1/2 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[2.75rem] border-[#1c3347] bg-background shadow-[0_40px_120px_-20px_rgba(0,0,0,0.8)]"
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
