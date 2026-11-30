import { useCallback, useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { withWhitelabel } from '@/lib/whitelabel'
import { withNav } from '@/lib/navVariant'
import { BAR, HideButton, type ChromeProps } from './chrome'

// Mobile → desktop presentation. Open with ?resize=1. The live prototype runs in an iframe whose real viewport width is
// animated from a phone up to a desktop browser, stopping at each breakpoint, so every media query reflows on camera.
// The frame morphs with it: phone → tablet → browser window. Built to be screen-recorded: hide the controls with H.

// Each stop is a device. Frame values are interpolated between neighbouring stops.
type Stop = { label: string; w: number; h: number; chrome: number; bezel: number; radius: number; status: number; island: number }
const STOPS: Stop[] = [
  { label: 'Mobile', w: 390, h: 844, chrome: 0, bezel: 12, radius: 54, status: 50, island: 1 },
  { label: 'Tablet', w: 834, h: 1112, chrome: 0, bezel: 18, radius: 40, status: 26, island: 0 },
  { label: 'Laptop', w: 1100, h: 720, chrome: 38, bezel: 0, radius: 12, status: 0, island: 0 },
  { label: 'Desktop', w: 1440, h: 900, chrome: 38, bezel: 0, radius: 12, status: 0, island: 0 },
]
const LAST = STOPS.length - 1

// Timeline, in seconds: hold on each stop, move to the next, then one smooth return from desktop to phone.
const HOLD = 1.0
const MOVE = 1.2
const RETURN = 2.4
const LOOP = STOPS.length * HOLD + LAST * MOVE + RETURN

const SECTIONS = [
  { id: 'top', label: 'Hero' },
  { id: 'for-you', label: 'For you' },
  { id: 'explainer', label: 'Explainer' },
  { id: 'ninety-days', label: 'First 90 days' },
  { id: 'stories', label: 'Stories' },
  { id: 'next', label: 'Next step' },
  { id: 'faq', label: 'FAQ' },
]

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))

// Loop time → position along the stops (0 = phone … LAST = desktop; fractions are mid-move).
function positionAt(time: number) {
  let s = ((time % LOOP) + LOOP) % LOOP
  for (let i = 0; i < LAST; i++) {
    if (s < HOLD) return i
    s -= HOLD
    if (s < MOVE) return i + ease(s / MOVE)
    s -= MOVE
  }
  if (s < HOLD) return LAST
  s -= HOLD
  return LAST * (1 - ease(Math.min(1, s / RETURN)))
}

// Position → interpolated frame.
function frameAt(pos: number) {
  const i = Math.min(LAST - 1, Math.floor(pos))
  const t = clamp01(pos - i)
  const a = STOPS[i]
  const b = STOPS[i + 1]
  // The old device lets go early and the new one arrives late, so each device "lands" (works in either direction).
  // Heading to a browser: the bezel and status bar fall away early, the title bar comes in late. Heading to a phone
  // or tablet: the reverse.
  const early = clamp01(t * 1.6)
  const late = clamp01((t - 0.35) / 0.65)
  const toBrowser = b.chrome > a.chrome
  const toPhone = b.island > a.island
  const body = a.chrome === b.chrome ? t : toBrowser ? early : late // bezel, corners, status bar
  return {
    w: Math.round(lerp(a.w, b.w, t)),
    h: Math.round(lerp(a.h, b.h, t)),
    chrome: lerp(a.chrome, b.chrome, toBrowser ? late : early),
    bezel: lerp(a.bezel, b.bezel, body),
    radius: lerp(a.radius, b.radius, body),
    status: Math.round(lerp(a.status, b.status, body)),
    island: lerp(a.island, b.island, toPhone ? clamp01((t - 0.7) / 0.3) : clamp01(t / 0.3)),
  }
}

// Standalone at ?resize=1, or inside the demos shell (embedded).
export function ResizeShowcase({ embedded = false, controls: controlsProp, onHide }: { embedded?: boolean } & ChromeProps = {}) {
  const stage = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const [stageSize, setStageSize] = useState({ w: 1200, h: 800 })
  const [pos, setPos] = useState(0)
  // Reduced motion: start paused, so the viewer drives it with the slider.
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [ownControls, setControls] = useState(true)
  const controls = controlsProp ?? ownControls // the shell decides when embedded
  const [section, setSection] = useState('top')
  // Design: the real prototype. Wireframe: the same page as unbranded grey blocks (src/showcase/WireframePage), with the
  // same breakpoints, for a whitelabelled version of the demo. ?wire=1 starts in wireframe.
  const [wire, setWire] = useState(() => new URLSearchParams(window.location.search).has('wire'))
  const clock = useRef(0)

  // Fit the device to the stage.
  useEffect(() => {
    const el = stage.current
    if (!el) return
    const measure = () => setStageSize({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener('resize', measure)
    return () => { ro.disconnect(); window.removeEventListener('resize', measure) }
  }, [controls])

  // Drive the loop.
  useEffect(() => {
    if (!playing) return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      clock.current += (now - last) / 1000
      last = now
      setPos(positionAt(clock.current))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing])

  const restart = () => { clock.current = 0; setPos(0); setPlaying(true) }
  const jump = (i: number) => { setPlaying(false); setPos(i) }

  // Keyboard: space plays/pauses, H hides the controls for a clean recording, R restarts, 1–4 jump to a device.
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLSelectElement || e.target instanceof HTMLInputElement) return
      if (e.code === 'Space') { e.preventDefault(); setPlaying((v) => !v) }
      if ((e.key === 'h' || e.key === 'H') && controlsProp === undefined) setControls((v) => !v)
      if (e.key === 'r' || e.key === 'R') restart()
      const n = Number(e.key)
      if (n >= 1 && n <= STOPS.length) jump(n - 1)
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  })

  // Keep the chosen section in view inside the prototype as it reflows (same origin, so we can reach in).
  const scrollToSection = useCallback((id: string) => {
    const doc = frame.current?.contentDocument
    doc?.getElementById(id)?.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' })
  }, [])
  useEffect(() => {
    if (section === 'top') return
    scrollToSection(section)
  }, [pos, section, scrollToSection])

  // Geometry for this frame.
  const f = frameAt(pos)

  // Mark the prototype as resizing while its width changes (see the style injected on load), and clear it once the
  // width has held for a moment.
  const settle = useRef(0)
  useEffect(() => {
    const root = frame.current?.contentDocument?.documentElement
    if (!root) return
    root.setAttribute('data-resizing', '')
    window.clearTimeout(settle.current)
    settle.current = window.setTimeout(() => root.removeAttribute('data-resizing'), 400)
  }, [f.w])
  const innerRadius = Math.max(0, f.radius - f.bezel)
  const outerW = f.w + f.bezel * 2
  const outerH = f.h + f.chrome + f.bezel * 2
  const scale = Math.min((stageSize.w - 64) / outerW, (stageSize.h - 120) / outerH, 1.2)
  const near = STOPS.findIndex((_, i) => Math.abs(pos - i) < 0.02)
  const label = near >= 0 ? `${STOPS[near].label} · ${STOPS[near].w}` : `${f.w}px`
  const device = f.chrome < 19 ? '#0a0a0a' : '#1b1f23' // phone/tablet black, browser graphite
  const hw = clamp01(f.bezel / 12) // how much of a hardware bezel is showing

  return (
    <div className={cn(embedded ? 'absolute' : 'fixed', 'inset-0 flex flex-col overflow-hidden bg-[#f7f4ee] text-[#1d242b]')}>
      <div ref={stage} className="relative min-h-0 flex-1 overflow-hidden">
        <div style={{ transform: `translate(-50%, -50%) scale(${scale})`, transformOrigin: 'center center', width: outerW, height: outerH, top: 'calc(50% - 18px)' }} className="absolute left-1/2">
          {/* Device body */}
          <div
            className="absolute inset-0"
            style={{ borderRadius: f.radius, background: device, boxShadow: `0 0 0 ${lerp(1, 2, hw)}px rgba(255,255,255,${lerp(0.1, 0.16, hw)}) inset, 0 50px 100px -30px rgba(40,32,20,.35), 0 18px 40px -18px rgba(40,32,20,.25)` }}
          />
          {/* Browser title bar */}
          {f.chrome > 0.5 && (
            <div className="absolute inset-x-0 top-0 flex items-center gap-2 overflow-hidden px-4" style={{ height: f.chrome, opacity: clamp01(f.chrome / 38) }}>
              <span className="size-3 rounded-full bg-[#ff5f57]" />
              <span className="size-3 rounded-full bg-[#febc2e]" />
              <span className="size-3 rounded-full bg-[#28c840]" />
              <div className="mx-auto h-6 w-[38%] max-w-[420px] rounded-md bg-white/8 text-center text-[12px] leading-6 text-white/45">{wire ? '' : 'envestnet.com'}</div>
              <span className="w-[52px]" />
            </div>
          )}
          {/* Screen */}
          <div className="absolute overflow-hidden bg-[#16191c]" style={{ left: f.bezel, top: f.chrome + f.bezel, width: f.w, height: f.h, borderRadius: f.chrome > 0.5 ? `0 0 ${innerRadius}px ${innerRadius}px` : innerRadius }}>
            {/* Status bar: phone size with the island, smaller on the tablet. */}
            <div
              className={cn('flex items-center justify-between overflow-hidden font-semibold text-white', f.island > 0.5 ? 'px-8 text-[15px]' : 'px-6 text-[12px]')}
              style={{ height: f.status, opacity: clamp01(f.status / 20) }}
            >
              <span>9:41</span>
              <span className="flex items-center gap-1.5">
                <span className="flex items-end gap-[2px]">{[5, 7, 9, 11].map((h) => <span key={h} className="w-[3px] rounded-[1px] bg-white" style={{ height: h }} />)}</span>
                <span className="ml-1 h-[11px] w-[22px] rounded-[3px] border border-white/50 p-[1.5px]"><span className="block h-full w-[75%] rounded-[1px] bg-white" /></span>
              </span>
            </div>
            <iframe
              ref={frame}
              title={wire ? 'Homepage wireframe' : 'Envestnet prototype'}
              src={withNav(withWhitelabel(`${window.location.pathname}${wire ? '?wireframe=1' : '?embed=1'}`))}
              onLoad={() => {
                // Hide the scrollbar so it doesn't flicker as the width changes.
                const doc = frame.current?.contentDocument
                if (doc) {
                  const style = doc.createElement('style')
                  style.textContent = 'html{scrollbar-width:none}html::-webkit-scrollbar{display:none}' +
                    // While the width is changing, no CSS transitions: a component restyled at a breakpoint jumps instead of
                    // animating across the screen. Transitions come back once the width has held still.
                    'html[data-resizing] *,html[data-resizing] *::before,html[data-resizing] *::after{transition:none!important}'
                  doc.head.appendChild(style)
                }
                if (section !== 'top') scrollToSection(section)
              }}
              className="block border-0"
              style={{ width: f.w, height: f.h - f.status }}
            />
            {/* Dynamic Island */}
            <div className="pointer-events-none absolute top-[11px] left-1/2 h-[34px] w-[124px] rounded-full bg-black" style={{ opacity: f.island, transform: `translateX(-50%) scale(${lerp(0.6, 1, f.island)})` }} />
          </div>
        </div>

        {/* Width readout */}
        <div className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full border border-black/10 bg-white/70 px-3.5 py-1 font-mono text-[11px] tracking-wide text-[#4d5a67] backdrop-blur">
          {label}
        </div>
      </div>

      {controls && (
        <div className={BAR}>
          <button type="button" onClick={() => setPlaying((v) => !v)} className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#1d242b] px-3 font-medium text-white" aria-label={playing ? 'Pause' : 'Play'}>
            {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
            {playing ? 'Pause' : 'Play'}
          </button>
          <button type="button" onClick={restart} className="inline-flex h-8 items-center gap-1.5 rounded-md border border-black/15 px-3 text-[#4d5a67] hover:text-[#1d242b]">
            <RotateCcw className="size-3.5" /> Restart
          </button>
          <div role="radiogroup" aria-label="Look" className="flex gap-1 rounded-lg border border-black/15 p-0.5">
            {([['Design', false], ['Wireframe', true]] as const).map(([label, v]) => (
              <button key={label} type="button" role="radio" aria-checked={wire === v} onClick={() => setWire(v)} className={cn('h-7 rounded-md px-2.5 transition-colors', wire === v ? 'bg-[#1d242b] text-white' : 'text-[#4d5a67] hover:text-[#1d242b]')}>
                {label}
              </button>
            ))}
          </div>
          <div role="group" aria-label="Jump to a device" className="flex gap-1 rounded-lg border border-black/15 p-0.5">
            {STOPS.map((s, i) => (
              <button key={s.label} type="button" onClick={() => jump(i)} className={cn('h-7 rounded-md px-2.5 transition-colors', near === i ? 'bg-[#1d242b] text-white' : 'text-[#4d5a67] hover:text-[#1d242b]')}>
                {s.label}
              </button>
            ))}
          </div>
          <input
            type="range"
            min={0}
            max={LAST}
            step={0.001}
            value={pos}
            onChange={(e) => { setPlaying(false); setPos(Number(e.target.value)) }}
            className="min-w-[160px] flex-1 accent-[#1d242b]"
            aria-label="Mobile to desktop"
          />
          <label className="flex items-center gap-2 text-[#4d5a67]">
            Section
            <select value={section} onChange={(e) => { setSection(e.target.value); scrollToSection(e.target.value) }} className="h-8 rounded-md border border-black/15 bg-white px-2 text-[#1d242b]">
              {SECTIONS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </label>
          <span className="text-[#4d5a67]/70">Space play/pause · 1–4 device · H hide · R restart</span>
          {onHide && <HideButton onClick={onHide} />}
        </div>
      )}
    </div>
  )
}
