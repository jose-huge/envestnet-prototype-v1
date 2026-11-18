import { useCallback, useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'

// Desktop → mobile presentation. Open with ?resize=1. The live prototype runs in an iframe whose real viewport width is
// animated from a desktop browser down to a phone, so every media query and breakpoint reflows on camera. The frame
// morphs from a browser window into a phone as it goes. Built to be screen-recorded: hide the controls with H.

const DESK = { w: 1440, h: 900 }
const PHONE = { w: 390, h: 844 }
const CHROME = 38 // browser title bar height at the desktop end
const BEZEL = 12 // phone bezel at the mobile end

// Timeline, in seconds: hold desktop, shrink, hold phone, grow back.
const HOLD_A = 1.6
const SHRINK = 3.2
const HOLD_B = 2.4
const GROW = 3.2
const LOOP = HOLD_A + SHRINK + HOLD_B + GROW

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

// Loop time → morph progress (0 = desktop, 1 = phone).
function progressAt(time: number) {
  const s = ((time % LOOP) + LOOP) % LOOP
  if (s < HOLD_A) return 0
  if (s < HOLD_A + SHRINK) return ease((s - HOLD_A) / SHRINK)
  if (s < HOLD_A + SHRINK + HOLD_B) return 1
  return 1 - ease((s - HOLD_A - SHRINK - HOLD_B) / GROW)
}

export function ResizeShowcase() {
  const stage = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const [stageSize, setStageSize] = useState({ w: 1200, h: 800 })
  const [p, setP] = useState(0)
  // Reduced motion: start paused, so the viewer drives it with the slider.
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [controls, setControls] = useState(true)
  const [section, setSection] = useState('top')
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
      setP(progressAt(clock.current))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing])

  // Keyboard: space plays/pauses, H hides the controls for a clean recording, R restarts.
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLSelectElement || e.target instanceof HTMLInputElement) return
      if (e.code === 'Space') { e.preventDefault(); setPlaying((v) => !v) }
      if (e.key === 'h' || e.key === 'H') setControls((v) => !v)
      if (e.key === 'r' || e.key === 'R') restart()
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  })

  const restart = () => { clock.current = 0; setP(0); setPlaying(true) }

  // Keep the chosen section in view inside the prototype as it reflows (same origin, so we can reach in).
  const scrollToSection = useCallback((id: string) => {
    const doc = frame.current?.contentDocument
    doc?.getElementById(id)?.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start' })
  }, [])
  useEffect(() => {
    if (section === 'top') return
    scrollToSection(section)
  }, [p, section, scrollToSection])

  // Geometry for this frame.
  const vw = Math.round(lerp(DESK.w, PHONE.w, p))
  const vh = Math.round(lerp(DESK.h, PHONE.h, p))
  const chrome = lerp(CHROME, 0, clamp01(p * 1.6))
  const bezel = lerp(0, BEZEL, clamp01((p - 0.35) / 0.65))
  const radius = lerp(12, 54, clamp01((p - 0.3) / 0.7))
  const innerRadius = Math.max(0, radius - bezel)
  const outerW = vw + bezel * 2
  const outerH = vh + chrome + bezel * 2
  const scale = Math.min((stageSize.w - 64) / outerW, (stageSize.h - 72) / outerH, 1.2)
  const islandOn = clamp01((p - 0.7) / 0.3)
  // Phone status bar: the site sits below it, as it would under the Dynamic Island on a real phone.
  const statusBar = Math.round(lerp(0, 50, islandOn))
  const label = p < 0.02 ? 'Desktop · 1440' : p > 0.98 ? 'Mobile · 390' : `${vw}px`

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-[radial-gradient(ellipse_at_50%_40%,#202830_0%,#0d1114_70%)] text-white">
      <div ref={stage} className="relative min-h-0 flex-1 overflow-hidden">
        <div style={{ transform: `translate(-50%, -50%) scale(${scale})`, transformOrigin: 'center center', width: outerW, height: outerH, top: 'calc(50% - 8px)' }} className="absolute left-1/2">
          {/* Device body: browser window at p=0, phone at p=1. */}
          <div
            className="absolute inset-0 shadow-[0_40px_120px_-20px_rgba(0,0,0,0.75)]"
            style={{ borderRadius: radius, background: p > 0.5 ? '#0a0a0a' : '#1b1f23', boxShadow: `0 0 0 ${lerp(1, 2, p)}px rgba(255,255,255,${lerp(0.1, 0.16, p)}) inset, 0 40px 120px -20px rgba(0,0,0,.75)` }}
          />
          {/* Browser title bar */}
          {chrome > 0.5 && (
            <div className="absolute inset-x-0 top-0 flex items-center gap-2 overflow-hidden px-4" style={{ height: chrome, opacity: clamp01(chrome / CHROME) }}>
              <span className="size-3 rounded-full bg-[#ff5f57]" />
              <span className="size-3 rounded-full bg-[#febc2e]" />
              <span className="size-3 rounded-full bg-[#28c840]" />
              <div className="mx-auto h-6 w-[38%] max-w-[420px] rounded-md bg-white/8 text-center text-[12px] leading-6 text-white/45">envestnet.com</div>
              <span className="w-[52px]" />
            </div>
          )}
          {/* Screen */}
          <div className="absolute overflow-hidden bg-[#16191c]" style={{ left: bezel, top: chrome + bezel, width: vw, height: vh, borderRadius: chrome > 0.5 ? `0 0 ${innerRadius}px ${innerRadius}px` : innerRadius }}>
            {/* Status bar */}
            <div className="flex items-center justify-between overflow-hidden px-8 text-[15px] font-semibold text-white" style={{ height: statusBar, opacity: islandOn }}>
              <span>9:41</span>
              <span className="flex items-center gap-1.5">
                <span className="flex items-end gap-[2px]">{[5, 7, 9, 11].map((h) => <span key={h} className="w-[3px] rounded-[1px] bg-white" style={{ height: h }} />)}</span>
                <span className="ml-1 h-[11px] w-[22px] rounded-[3px] border border-white/50 p-[1.5px]"><span className="block h-full w-[75%] rounded-[1px] bg-white" /></span>
              </span>
            </div>
            <iframe
              ref={frame}
              title="Envestnet prototype"
              src={`${window.location.pathname}?embed=1`}
              onLoad={() => {
                // Hide the scrollbar so it doesn't flicker as the width changes.
                const doc = frame.current?.contentDocument
                if (doc) {
                  const style = doc.createElement('style')
                  style.textContent = 'html{scrollbar-width:none}html::-webkit-scrollbar{display:none}'
                  doc.head.appendChild(style)
                }
                if (section !== 'top') scrollToSection(section)
              }}
              className="block border-0"
              style={{ width: vw, height: vh - statusBar }}
            />
            {/* Dynamic Island */}
            <div className="pointer-events-none absolute top-[11px] left-1/2 h-[34px] w-[124px] rounded-full bg-black" style={{ opacity: islandOn, transform: `translateX(-50%) scale(${lerp(0.6, 1, islandOn)})` }} />
          </div>
        </div>

        {/* Width readout */}
        <div className="pointer-events-none absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full border border-white/10 bg-black/40 px-3.5 py-1 font-mono text-[11px] tracking-wide text-white/70 backdrop-blur">
          {label}
        </div>
      </div>

      {controls && (
        <div className="flex shrink-0 flex-wrap items-center gap-3 border-t border-white/10 bg-black/40 px-4 py-2.5 text-xs backdrop-blur">
          <button type="button" onClick={() => setPlaying((v) => !v)} className="inline-flex h-8 items-center gap-1.5 rounded-md bg-white px-3 font-medium text-[#12161a]" aria-label={playing ? 'Pause' : 'Play'}>
            {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
            {playing ? 'Pause' : 'Play'}
          </button>
          <button type="button" onClick={restart} className="inline-flex h-8 items-center gap-1.5 rounded-md border border-white/15 px-3 text-white/80 hover:text-white">
            <RotateCcw className="size-3.5" /> Restart
          </button>
          <label className="flex min-w-[200px] flex-1 items-center gap-3 text-white/60">
            Desktop
            <input
              type="range"
              min={0}
              max={1}
              step={0.001}
              value={p}
              onChange={(e) => { setPlaying(false); setP(Number(e.target.value)) }}
              className="flex-1 accent-white"
              aria-label="Desktop to mobile"
            />
            Mobile
          </label>
          <label className="flex items-center gap-2 text-white/60">
            Section
            <select value={section} onChange={(e) => { setSection(e.target.value); scrollToSection(e.target.value) }} className="h-8 rounded-md border border-white/15 bg-[#1b1f23] px-2 text-white">
              {SECTIONS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </label>
          <span className="text-white/40">Space play/pause · H hide controls · R restart</span>
        </div>
      )}
    </div>
  )
}
