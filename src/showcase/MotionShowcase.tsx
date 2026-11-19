import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { CustomEase } from 'gsap/CustomEase'
import { ArrowLeftRight, ArrowRight, Check, ChevronRight, Code, Compass, FileText, Handshake, Layers, Pause, Pin, Play, Plug, RotateCcw, Share2, Sparkles, Target } from 'lucide-react'
import { gsap } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { WHITELABEL } from '@/lib/whitelabel'
import { BAR, HideButton, type ChromeProps } from './chrome'

// Motion principles, shown rather than described. Open with ?motion=<scene> (principles, momentum, easing, loading,
// interaction). Each scene is a looping clip on white, with every piece in its own tan frame and its label underneath.
// Frames lay out as a row, a column or a grid (?layout=row|column|grid) to fit a horizontal or vertical slide. Built
// to be screen-recorded: H hides the controls, R restarts, Space pauses. The easing curves are the real tokens, and
// the numbers shown on screen are the numbers driving the animation.

gsap.registerPlugin(CustomEase)

// Easing tokens. Enter: arrives fast and settles. Exit: accelerates away. Persistent: eases both ends.
const CURVES = {
  enter: [0.16, 1, 0.3, 1],
  exit: [0.7, 0, 0.84, 0],
  persist: [0.65, 0, 0.35, 1],
} as const
type CurveKey = keyof typeof CURVES
for (const [k, v] of Object.entries(CURVES)) CustomEase.create(k, v.join(','))
const bezier = (k: CurveKey) => `cubic-bezier(${CURVES[k].join(', ')})`

const BG = '#ffffff'
const FRAME = '#f7f4ee' // the tan behind each piece
const LEAD_IN = 1.5 // seconds each loop holds on its opening frame before moving
const INK = '#1d242b'
const MUTED = '#5d6975'
const TEAL = '#007b74' // the prototype's button teal, oklch(0.52 0.1 188), in hex so GSAP can tween it
const CARD = 'rounded-2xl border border-[#e4ded3] bg-white shadow-[0_10px_30px_-14px_rgba(40,32,20,0.28)]'

type Layout = 'row' | 'column' | 'grid'
const LAYOUTS: Layout[] = ['row', 'column', 'grid']
type SceneProps = { onTimeline: (tl: gsap.core.Timeline) => void; layout: Layout }

// Shared: build a timeline scoped to a scene's root, hand it to the stage, clean up on unmount.
function useSceneTimeline(build: (tl: gsap.core.Timeline) => void, onTimeline: SceneProps['onTimeline']) {
  const root = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ repeat: -1 })
      build(tl)
      // Hold every loop on its opening frame for LEAD_IN seconds. The opening set() calls stay at 0 so the start
      // state is drawn first; everything else (anything with length, or placed later) moves back by the hold.
      tl.getChildren(false, true, true).forEach((c) => {
        if (c.startTime() > 0 || c.duration() > 0) c.startTime(c.startTime() + LEAD_IN)
      })
      onTimeline(tl)
    }, root)
    return () => ctx.revert()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return root
}

// ─── Frames: the tan box per piece, label underneath ─────────────────────────────────────────────────────────────

const GAP = 40
const PAD = 56
const LABEL_H = 74
type FrameSize = { w: number; h: number }

function gridCols(n: number, layout: Layout) {
  if (n === 1 || layout === 'column') return 1
  if (layout === 'row') return n
  return Math.ceil(n / Math.ceil(n / 2)) // grid: two rows (2×2 for four, 2+1 for three)
}
function stageSize(n: number, f: FrameSize, layout: Layout) {
  const cols = gridCols(n, layout)
  const rows = Math.ceil(n / cols)
  return { w: cols * f.w + (cols - 1) * GAP + PAD * 2, h: rows * (f.h + LABEL_H) + (rows - 1) * GAP + PAD * 2 }
}

function Frames({ layout, size, children }: { layout: Layout; size: FrameSize; children: React.ReactNode[] }) {
  const cols = gridCols(children.length, layout)
  return (
    <div className="grid size-full content-center justify-center" style={{ padding: PAD, gap: GAP, gridTemplateColumns: `repeat(${cols}, ${size.w}px)` }}>
      {children}
    </div>
  )
}

function Frame({ size, label, meta, children, dim }: { size: FrameSize; label: string; meta?: string; children: React.ReactNode; dim?: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative overflow-hidden rounded-[28px]" style={{ width: size.w, height: size.h, background: FRAME }}>
        <div data-dim={dim} className="absolute inset-0">{children}</div>
      </div>
      <div className="flex flex-col items-center justify-start pt-5 text-center" style={{ height: LABEL_H }}>
        <p className="font-display text-[22px] leading-none font-semibold" style={{ color: INK }}>{label}</p>
        {meta && <p className="mt-2 font-mono text-[12px]" style={{ color: MUTED }}>{meta}</p>}
      </div>
    </div>
  )
}

function MiniCard({ kicker, title, meta, className, ...rest }: { kicker: string; title: string; meta?: string; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn(CARD, 'p-4', className)} {...rest}>
      <p className="font-mono text-[11px] tracking-[0.08em] uppercase" style={{ color: MUTED }}>{kicker}</p>
      <p className="mt-1.5 font-display text-[17px] leading-tight font-semibold" style={{ color: INK }}>{title}</p>
      {meta && <p className="mt-1 text-[13px]" style={{ color: MUTED }}>{meta}</p>}
    </div>
  )
}

// ─── One. Core principles ────────────────────────────────────────────────────────────────────────────────────────
// Informative (a change travels from plan to proposal), Focused (one tile at a time), Expressive (a small celebration).
// The three play in turn; the ones waiting dim, so the clip is itself focused.

const P_FRAME = { w: 680, h: 200 } // long rows, stacked: each piece reads left to right
const TILES = ['Financial planning', 'Trading & rebalancing', 'Reporting & portal', 'CRM connections']

function Principles({ onTimeline, layout }: SceneProps) {
  const root = useSceneTimeline((tl) => {
    tl.set('[data-dim]', { opacity: 0.4 })
    tl.set('[data-pulse]', { left: '0%', autoAlpha: 0 })
    tl.set('[data-updated]', { autoAlpha: 0, y: 6 })
    tl.set('[data-proposal]', { borderColor: '#e4ded3' })
    tl.set('[data-tile]', { opacity: 1, y: 0, borderColor: '#e4ded3' })
    tl.set('[data-btn]', { width: 210, backgroundColor: INK, scale: 1 })
    tl.set('[data-btn-label]', { autoAlpha: 1 })
    tl.set('[data-check]', { autoAlpha: 0, scale: 0.5 })
    tl.set('[data-spark]', { x: 0, y: 0, autoAlpha: 0 })

    // Informative
    tl.to('[data-dim="0"]', { opacity: 1, duration: 0.3 })
    tl.set('[data-pulse]', { autoAlpha: 1 })
    tl.to('[data-pulse]', { left: '100%', duration: 0.7, ease: 'persist' })
    tl.set('[data-pulse]', { autoAlpha: 0 })
    tl.to('[data-proposal]', { borderColor: TEAL, duration: 0.25 }, '<')
    tl.to('[data-updated]', { autoAlpha: 1, y: 0, duration: 0.5, ease: 'enter' }, '<')
    tl.to({}, { duration: 0.8 })
    tl.to('[data-dim="0"]', { opacity: 0.4, duration: 0.3 })

    // Focused
    tl.to('[data-dim="1"]', { opacity: 1, duration: 0.3 }, '<')
    ;[0, 3, 1].forEach((n) => {
      tl.to('[data-tile]', { opacity: 0.32, y: 0, borderColor: '#e4ded3', duration: 0.35, ease: 'persist' })
      tl.to(`[data-tile="${n}"]`, { opacity: 1, y: -8, borderColor: TEAL, duration: 0.35, ease: 'persist' }, '<')
      tl.to({}, { duration: 0.55 })
    })
    tl.to('[data-tile]', { opacity: 1, y: 0, borderColor: '#e4ded3', duration: 0.35, ease: 'persist' })
    tl.to('[data-dim="1"]', { opacity: 0.4, duration: 0.3 }, '<')

    // Expressive
    tl.to('[data-dim="2"]', { opacity: 1, duration: 0.3 }, '<')
    tl.to('[data-btn]', { scale: 0.95, duration: 0.1, ease: 'persist' })
    tl.to('[data-btn]', { scale: 1, duration: 0.2, ease: 'enter' })
    tl.to('[data-btn-label]', { autoAlpha: 0, duration: 0.15 }, '<')
    tl.to('[data-btn]', { width: 56, backgroundColor: TEAL, duration: 0.45, ease: 'persist' }, '<0.05')
    tl.to('[data-check]', { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'back.out(2.2)' }, '-=0.1')
    tl.addLabel('burst', '<')
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2
      tl.to(`[data-spark="${i}"]`, { x: Math.cos(a) * 62, y: Math.sin(a) * 62, autoAlpha: 1, duration: 0.55, ease: 'enter' }, 'burst')
      tl.to(`[data-spark="${i}"]`, { autoAlpha: 0, duration: 0.3 }, 'burst+=0.4')
    }
    tl.to({}, { duration: 1 })
    tl.to('[data-dim="2"]', { opacity: 0.4, duration: 0.3 })
  }, onTimeline)

  return (
    <div ref={root} className="size-full">
      <Frames layout={layout} size={P_FRAME}>
        {[
          <Frame key="i" size={P_FRAME} label="Informative" dim="0">
            <div className="flex size-full items-center px-12">
              <MiniCard kicker="Plan · MoneyGuide" title="Risk updated" className="w-[210px] shrink-0" />
              <div className="relative mx-3 h-[2px] flex-1" style={{ background: '#d9d2c5' }}>
                <span data-pulse className="absolute top-1/2 -mt-[6px] -ml-[6px] size-3 rounded-full" style={{ background: TEAL, boxShadow: `0 0 0 6px color-mix(in oklch, ${TEAL} 20%, transparent)` }} />
              </div>
              <div data-proposal className={cn(CARD, 'w-[210px] shrink-0 border-[1.5px] p-4')}>
                <p className="font-mono text-[11px] tracking-[0.08em] uppercase" style={{ color: MUTED }}>Proposal</p>
                <p className="mt-1.5 font-display text-[17px] leading-tight font-semibold" style={{ color: INK }}>Model 60/40</p>
                <p data-updated className="mt-1 text-[13px] font-medium" style={{ color: TEAL }}>Updated from plan</p>
              </div>
            </div>
          </Frame>,
          <Frame key="f" size={P_FRAME} label="Focused" dim="1">
            <div className="grid size-full grid-cols-4 content-center gap-2.5 px-12">
              {TILES.map((t, n) => (
                <div key={t} data-tile={n} className={cn(CARD, 'flex h-[96px] items-end border-[1.5px] p-3 text-[13px] leading-tight font-medium')} style={{ color: INK }}>{t}</div>
              ))}
            </div>
          </Frame>,
          <Frame key="e" size={P_FRAME} label="Expressive" dim="2">
            <div className="flex size-full items-center justify-center">
              <div data-btn className="relative flex h-[56px] items-center justify-center overflow-visible rounded-full text-[15px] font-medium text-white">
                <span data-btn-label className="whitespace-nowrap">Send to proposal</span>
                <Check data-check className="absolute size-6" strokeWidth={3} />
                {Array.from({ length: 10 }, (_, i) => (
                  <span key={i} data-spark={i} className="absolute top-1/2 left-1/2 -mt-1 -ml-1 size-2 rounded-full" style={{ background: i % 2 ? TEAL : INK }} />
                ))}
              </div>
            </div>
          </Frame>,
        ]}
      </Frames>
    </div>
  )
}

// ─── Two. Movement & momentum ────────────────────────────────────────────────────────────────────────────────────
// Material-style shared axis, shown on the prototype's own screens. X: the "For you" product cards slide in unison.
// Y: the homepage scrolls in unison under a fixed header. Z: a product list opens into its tour, the proposal and a
// confirmation, one level per step, then steps back out.
// Every move uses the enter curve: fast, then slowing into place.

const M_FRAME = { w: 360, h: 360 }
const SLATE = '#4b5966' // the prototype's accent
const SLATE_CARD = { background: `linear-gradient(135deg, ${SLATE}33, ${SLATE}1a 55%, ${SLATE}0a), #ffffff`, borderColor: `${SLATE}26` }
const X_CARD = 210
const X_STEP = X_CARD + 16 // one card plus its gap

const Ring = ({ size = 34 }: { size?: number }) => (
  <span className="grid shrink-0 place-items-center rounded-full" style={{ width: size, height: size, background: `conic-gradient(${SLATE} 0 87%, ${SLATE}26 87% 100%)` }}>
    <span className="grid place-items-center rounded-full bg-white font-mono text-[9px] font-medium" style={{ width: size - 8, height: size - 8, color: INK }}>87%</span>
  </span>
)

// The "For you" product cards, at miniature size.
const X_CARDS: { step: number; brand: string; title: string; line: string; widget: React.ReactNode }[] = [
  {
    step: 1, brand: 'MoneyGuide', title: 'Financial planning', line: 'Plan data carries into proposals.',
    widget: <div className="flex items-center gap-2.5"><Ring /><span><span className="block text-[12px] font-semibold" style={{ color: INK }}>On track</span><span className="block text-[10px]" style={{ color: MUTED }}>Plan data fills the proposal</span></span></div>,
  },
  {
    step: 2, brand: 'Tamarac', title: 'Trading & rebalancing', line: 'Rebalance every account in one pass.',
    widget: <div className="flex flex-col gap-1.5">{[['Account 1042', 78], ['Account 2210', 52], ['Account 3375', 34]].map(([a, w]) => <div key={a} className="flex items-center gap-2 text-[10px]" style={{ color: INK }}><span className="w-[68px]">{a}</span><span className="h-1.5 rounded-full" style={{ width: `${w}%`, maxWidth: 70, background: SLATE }} /></div>)}</div>,
  },
  {
    step: 3, brand: 'Tamarac', title: 'Reporting & client portal', line: 'Client-ready reports in minutes.',
    widget: <div className="flex items-center gap-2.5"><span className="grid size-8 place-items-center rounded-lg" style={{ background: `${SLATE}1a` }}><FileText className="size-4" style={{ color: SLATE }} /></span><span><span className="block text-[12px] font-semibold" style={{ color: INK }}>Q3 report shared</span><span className="block text-[10px]" style={{ color: MUTED }}>In the client portal</span></span></div>,
  },
  {
    step: 4, brand: 'Integrations', title: 'CRM & custodian connections', line: 'Keep the CRM you have.',
    widget: <div className="flex flex-wrap gap-1.5">{['CRM', 'Custodian', 'Planning'].map((c) => <span key={c} className="flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px]" style={{ borderColor: `${SLATE}33`, color: INK }}><Check className="size-3" style={{ color: TEAL }} />{c}</span>)}</div>,
  },
  {
    step: 5, brand: 'PMC', title: 'Managed solutions', line: 'Hand off investment management.',
    widget: <div className="flex items-center gap-2.5"><span className="grid size-8 place-items-center rounded-lg" style={{ background: `${SLATE}1a` }}><Handshake className="size-4" style={{ color: SLATE }} /></span><span><span className="block text-[12px] font-semibold" style={{ color: INK }}>Managed, one view</span><span className="block text-[10px]" style={{ color: MUTED }}>CRM and custodian connected</span></span></div>,
  },
]

function ProductCard({ c }: { c: (typeof X_CARDS)[number] }) {
  return (
    <div className="flex h-[248px] shrink-0 flex-col rounded-2xl border p-4" style={{ width: X_CARD, ...SLATE_CARD }}>
      <div className="flex items-center justify-between gap-2">
        <p className="font-mono text-[9px] tracking-[0.04em] uppercase" style={{ color: MUTED }}>Step {c.step} | <span style={{ color: INK }}>{c.brand}</span></p>
        <span className="flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-medium" style={{ borderColor: `${TEAL}66`, color: TEAL }}>Tour <ArrowRight className="size-3" /></span>
      </div>
      <p className="mt-2.5 font-display text-[16px] leading-snug"><span className="font-semibold" style={{ color: INK }}>{c.title}</span> <span style={{ color: MUTED }}>{c.line}</span></p>
      <div className="mt-auto rounded-xl border border-white/80 bg-white p-3 shadow-[0_8px_20px_-12px_rgba(20,30,40,0.3)]">{c.widget}</div>
    </div>
  )
}

// A miniature of the homepage, for the Y-axis scroll.
function MiniPage() {
  return (
    <div className="flex flex-col">
      <div className="px-4 pt-14 pb-5" style={{ background: 'linear-gradient(180deg,#1b2127,#12161a)' }}>
        <p className="font-display text-[22px] leading-[1.02] font-semibold text-white">Everything your practice runs on, connected.</p>
        <p className="mt-2 text-[10px] leading-snug text-white/60">Planning, trading, reporting and managed solutions on one platform.</p>
        <div className="mt-3.5 grid grid-cols-2 gap-1.5">
          {([['Financial planning', Compass, true], ['Trading & rebalancing', ArrowLeftRight, true], ['Reporting & portal', FileText, false], ['CRM connections', Plug, false]] as const).map(([t, I, lit]) => (
            <span key={t} className={cn('flex h-8 items-center gap-1.5 rounded-lg border px-2 text-[9px] font-medium', lit ? 'border-white/60 bg-white/[0.12] text-white' : 'border-white/[0.1] bg-white/[0.03] text-white/45')}><I className="size-3 shrink-0" strokeWidth={1.5} />{t}</span>
          ))}
        </div>
        <div className="mt-3 rounded-lg border border-white/10 bg-white/[0.06] p-2.5">
          <p className="font-mono text-[8px] text-white/60 uppercase">As an <span style={{ color: '#5fd3c6' }}>advisor</span>, how much do you run?</p>
          <div className="mt-2 h-1 rounded-full bg-white/15"><div className="h-1 w-[35%] rounded-full" style={{ background: '#5fd3c6' }} /></div>
        </div>
      </div>
      <div className="bg-[#f3f5f7] px-4 py-5">
        <p className="font-display text-[17px] leading-tight font-semibold" style={{ color: INK }}>For <span style={{ color: TEAL }}>advisors</span> who <span style={{ color: TEAL }}>run the portfolios</span></p>
        <div className="mt-3"><ProductCardCompact /></div>
      </div>
      <div className="border-y bg-[#eef1f4] px-4 py-5" style={{ borderColor: '#dfe4e9' }}>
        <p className="font-display text-[17px] leading-tight font-semibold" style={{ color: INK }}>The technology behind a third of US advisors.</p>
        <p className="mt-2 text-[10px] leading-snug" style={{ color: MUTED }}>Use all of it, or start with one piece and add more later.</p>
      </div>
      <div className="bg-[#f3f5f7] px-4 py-5">
        <p className="font-mono text-[8px] tracking-[0.08em] uppercase" style={{ color: MUTED }}>Switching</p>
        <p className="mt-1 font-display text-[17px] font-semibold" style={{ color: INK }}>The first 90 days</p>
        <div className="mt-3 grid grid-cols-2 gap-1.5">
          {['Map', 'Convert', 'Run in parallel', 'Go live'].map((t, i) => (
            <div key={t} className="rounded-lg border bg-white p-2" style={{ borderColor: '#e1e6eb' }}>
              <p className="font-mono text-[8px]" style={{ color: MUTED }}>Step {i + 1}</p>
              <p className="text-[11px] font-semibold" style={{ color: INK }}>{t}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
function ProductCardCompact() {
  return (
    <div className="rounded-xl border p-3" style={SLATE_CARD}>
      <p className="font-mono text-[8px] uppercase" style={{ color: MUTED }}>Step 1 | <span style={{ color: INK }}>MoneyGuide</span></p>
      <p className="mt-1.5 font-display text-[13px] leading-snug"><span className="font-semibold" style={{ color: INK }}>Financial planning</span> <span style={{ color: MUTED }}>Plan data carries into proposals.</span></p>
      <div className="mt-2.5 flex items-center gap-2 rounded-lg bg-white p-2"><Ring size={26} /><span className="text-[10px] font-semibold" style={{ color: INK }}>On track</span></div>
    </div>
  )
}

function Momentum({ onTimeline, layout }: SceneProps) {
  const root = useSceneTimeline((tl) => {
    tl.set('[data-xrail]', { x: 0 })
    tl.set('[data-ycol]', { y: 0 })
    tl.set('[data-z]', { scale: 0.82, autoAlpha: 0 })
    tl.set('[data-z="0"]', { scale: 1, autoAlpha: 1 })
    tl.to({}, { duration: 0.3 })

    // Three steps forward, then back to the start. All three frames move together on each beat.
    // Z goes a level deeper each step (list → tour → proposal → sent), then returns to the list.
    const yMax = -510 // the mini page is 846px tall in a 336px window
    const beats: { x: number; y: number; z: number }[] = [
      { x: -X_STEP, y: yMax / 3, z: 1 },
      { x: -X_STEP * 2, y: (yMax * 2) / 3, z: 2 },
      { x: -X_STEP * 3, y: yMax, z: 3 },
      { x: 0, y: 0, z: 0 },
    ]
    let level = 0
    beats.forEach((b) => {
      const at = tl.duration()
      tl.to('[data-xrail]', { x: b.x, duration: 0.7, ease: 'enter' }, at)
      tl.to('[data-ycol]', { y: b.y, duration: 0.7, ease: 'enter' }, at)
      const deeper = b.z > level
      // Deeper: the current level pushes forward and fades as the next rises from behind. Back: the reverse.
      tl.to(`[data-z="${level}"]`, { scale: deeper ? 1.12 : 0.82, autoAlpha: 0, duration: 0.3, ease: 'exit' }, at)
      tl.fromTo(`[data-z="${b.z}"]`, { scale: deeper ? 0.82 : 1.12, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.6, ease: 'enter', immediateRender: false }, at + 0.1)
      level = b.z
      tl.to({}, { duration: 0.9 })
    })
  }, onTimeline)

  const meta = `${bezier('enter')} · 0.7s`
  return (
    <div ref={root} className="size-full">
      <Frames layout={layout} size={M_FRAME}>
        {[
          <Frame key="x" size={M_FRAME} label="X-axis" meta={meta}>
            <div data-xrail className="absolute top-[56px] flex gap-4" style={{ left: (M_FRAME.w - X_CARD) / 2 - X_STEP }}>
              {[X_CARDS[4], ...X_CARDS.slice(0, 4)].map((c) => <ProductCard key={c.step} c={c} />)}
            </div>
          </Frame>,
          <Frame key="y" size={M_FRAME} label="Y-axis" meta={meta}>
            <div className="absolute inset-x-8 top-6 bottom-0 overflow-hidden rounded-t-2xl shadow-[0_14px_30px_-16px_rgba(40,32,20,0.35)]">
              <div data-ycol><MiniPage /></div>
              {/* The header stays put while the page moves under it. */}
              <div className="absolute inset-x-0 top-0 flex h-10 items-center justify-between border-b border-white/10 bg-[#161a1e]/95 px-3">
                <span className="flex items-center gap-1.5 text-[11px] font-semibold text-white"><span className="grid size-4 place-items-center rounded bg-white text-[8px] text-[#161a1e]">E</span>Envestnet</span>
                <span className="rounded-full px-2.5 py-1 text-[9px] font-medium text-[#0b2e2b]" style={{ background: '#5fd3c6' }}>Schedule a demo</span>
              </div>
            </div>
          </Frame>,
          <Frame key="z" size={M_FRAME} label="Z-axis" meta={meta}>
            <div className="absolute top-1/2 left-1/2 h-[230px] w-[236px] rounded-2xl" style={{ background: '#e4ded3', transform: 'translate(-44%, -46%) rotate(-5deg)' }} />
            {/* Level one: the platform list. */}
            <div data-z="0" className="absolute top-1/2 left-1/2 -mt-[118px] -ml-[122px] flex h-[236px] w-[244px] flex-col rounded-2xl border border-[#e4ded3] bg-white p-4 shadow-[0_14px_30px_-16px_rgba(40,32,20,0.35)]">
              <p className="font-mono text-[9px] tracking-[0.08em] uppercase" style={{ color: MUTED }}>Your platform</p>
              <div className="mt-3 flex flex-col gap-2">
                {([['Financial planning', 'MoneyGuide', Compass, true], ['Trading & rebalancing', 'Tamarac', ArrowLeftRight, false], ['Reporting & portal', 'Tamarac', FileText, false]] as const).map(([t, b, I, on]) => (
                  <div key={t} className="flex items-center gap-2.5 rounded-xl border p-2" style={{ borderColor: on ? TEAL : '#e4ded3' }}>
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg" style={{ background: `${SLATE}14` }}><I className="size-4" style={{ color: SLATE }} strokeWidth={1.6} /></span>
                    <span className="min-w-0 flex-1"><span className="block text-[12px] font-semibold" style={{ color: INK }}>{t}</span><span className="block text-[10px]" style={{ color: MUTED }}>{b}</span></span>
                    <ChevronRight className="size-3.5" style={{ color: MUTED }} />
                  </div>
                ))}
              </div>
            </div>
            {/* Level two: the tour it opens. */}
            <div data-z="1" className="absolute top-1/2 left-1/2 -mt-[128px] -ml-[132px] flex h-[256px] w-[264px] flex-col rounded-2xl border bg-white p-4 shadow-[0_24px_40px_-18px_rgba(40,32,20,0.45)]" style={{ borderColor: '#e4ded3' }}>
              <p className="font-mono text-[9px] tracking-[0.08em] uppercase" style={{ color: MUTED }}>Tour · MoneyGuide</p>
              <p className="mt-1.5 font-display text-[17px] leading-tight font-semibold" style={{ color: INK }}>From plan to proposal</p>
              <div className="mt-3 flex items-center gap-3 rounded-xl border p-3" style={{ ...SLATE_CARD }}>
                <Ring size={40} />
                <span><span className="block text-[13px] font-semibold" style={{ color: INK }}>Plan on track</span><span className="block text-[10px]" style={{ color: MUTED }}>87% probability of success</span></span>
              </div>
              <p className="mt-3 text-[11px] leading-snug" style={{ color: MUTED }}>Plan data carries into proposals, so nobody re-keys it.</p>
              <span className="mt-auto flex h-8 items-center justify-center gap-1.5 rounded-full text-[11px] font-medium text-white" style={{ background: TEAL }}>Send to proposal <ArrowRight className="size-3.5" /></span>
            </div>
            {/* Level three: the proposal the plan filled in. */}
            <div data-z="2" className="absolute top-1/2 left-1/2 -mt-[128px] -ml-[132px] flex h-[256px] w-[264px] flex-col rounded-2xl border bg-white p-4 shadow-[0_24px_40px_-18px_rgba(40,32,20,0.45)]" style={{ borderColor: '#e4ded3' }}>
              <p className="font-mono text-[9px] tracking-[0.08em] uppercase" style={{ color: MUTED }}>Proposal · Sample data</p>
              <p className="mt-1.5 font-display text-[17px] leading-tight font-semibold" style={{ color: INK }}>Model 60/40</p>
              <div className="mt-3 flex flex-col gap-2">
                {([['Equity', 60], ['Fixed income', 35], ['Cash', 5]] as const).map(([t, v]) => (
                  <div key={t} className="flex items-center gap-2 text-[11px]" style={{ color: INK }}>
                    <span className="w-[74px]">{t}</span>
                    <span className="h-2 flex-1 rounded-full" style={{ background: `${SLATE}1a` }}><span className="block h-2 rounded-full" style={{ width: `${v}%`, background: SLATE }} /></span>
                    <span className="w-7 text-right font-mono text-[10px]" style={{ color: MUTED }}>{v}%</span>
                  </div>
                ))}
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-[11px] font-medium" style={{ color: TEAL }}><Check className="size-3.5" strokeWidth={2.5} />Filled from the plan</p>
              <span className="mt-auto flex h-8 items-center justify-center gap-1.5 rounded-full text-[11px] font-medium text-white" style={{ background: TEAL }}>Send to client <ArrowRight className="size-3.5" /></span>
            </div>
            {/* Level four: done. */}
            <div data-z="3" className="absolute top-1/2 left-1/2 -mt-[128px] -ml-[132px] flex h-[256px] w-[264px] flex-col items-center justify-center rounded-2xl border bg-white p-4 text-center shadow-[0_24px_40px_-18px_rgba(40,32,20,0.45)]" style={{ borderColor: '#e4ded3' }}>
              <span className="grid size-14 place-items-center rounded-full text-white" style={{ background: TEAL }}><Check className="size-7" strokeWidth={3} /></span>
              <p className="mt-4 font-display text-[18px] font-semibold" style={{ color: INK }}>Proposal sent</p>
              <p className="mt-1.5 text-[11px] leading-snug" style={{ color: MUTED }}>Shared in the client portal.</p>
            </div>
          </Frame>,
        ]}
      </Frames>
    </div>
  )
}

// ─── Three. Easing ───────────────────────────────────────────────────────────────────────────────────────────────
// Each curve plotted, a dot tracing it in time, and the component it drives underneath. They play in turn.

const E_FRAME = { w: 360, h: 360 }
const CURVE_S = 140

function Curve({ k, row }: { k: CurveKey; row: number }) {
  const [x1, y1, x2, y2] = CURVES[k]
  const S = CURVE_S
  return (
    <div className="relative shrink-0" style={{ width: S, height: S }}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 overflow-visible" style={{ width: S, height: S }}>
        <rect x="0" y="0" width="100" height="100" fill="none" stroke="#e1dace" strokeWidth="0.8" />
        <path d="M0,100 L100,0" stroke="#e1dace" strokeWidth="0.8" strokeDasharray="2 2" fill="none" />
        <path d={`M0,100 C${x1 * 100},${100 - y1 * 100} ${x2 * 100},${100 - y2 * 100} 100,0`} stroke={INK} strokeWidth="2.2" fill="none" />
      </svg>
      <span data-dot={row} className="absolute bottom-0 left-0 -mb-[7px] -ml-[7px] size-[14px] rounded-full border-2 border-white shadow" style={{ background: TEAL }} />
    </div>
  )
}

const EASE_ROWS: { k: CurveKey; label: string; dur: number }[] = [
  { k: 'enter', label: 'Animate in', dur: 0.6 },
  { k: 'exit', label: 'Animate out', dur: 0.4 },
  { k: 'persist', label: 'Persistent', dur: 0.4 },
]

function Easing({ onTimeline, layout }: SceneProps) {
  const root = useSceneTimeline((tl) => {
    const S = CURVE_S
    tl.set('[data-dim]', { opacity: 0.4 })
    tl.set('[data-dot]', { x: 0, y: 0 })
    tl.set('[data-in]', { x: 150, autoAlpha: 0 })
    tl.set('[data-out]', { x: 0, autoAlpha: 1 })
    tl.set('[data-knob]', { x: 0 })
    tl.set('[data-track]', { backgroundColor: '#d9d2c5' })
    EASE_ROWS.forEach((r, i) => {
      const at = tl.duration() + 0.2
      tl.to('[data-dim]', { opacity: 0.4, duration: 0.25 }, at - 0.2)
      tl.to(`[data-dim="${i}"]`, { opacity: 1, duration: 0.25 }, at - 0.2)
      tl.set(`[data-dot="${i}"]`, { x: 0, y: 0 }, at)
      tl.to(`[data-dot="${i}"]`, { x: S, duration: r.dur, ease: 'none' }, at)
      tl.to(`[data-dot="${i}"]`, { y: -S, duration: r.dur, ease: r.k }, at)
      if (r.k === 'enter') tl.to('[data-in]', { x: 0, autoAlpha: 1, duration: r.dur, ease: r.k }, at)
      if (r.k === 'exit') tl.to('[data-out]', { x: 150, autoAlpha: 0, duration: r.dur, ease: r.k }, at)
      if (r.k === 'persist') {
        tl.to('[data-knob]', { x: 28, duration: r.dur, ease: r.k }, at)
        tl.to('[data-track]', { backgroundColor: TEAL, duration: r.dur, ease: r.k }, at)
        tl.to('[data-knob]', { x: 0, duration: r.dur, ease: r.k }, at + r.dur + 0.5)
        tl.to('[data-track]', { backgroundColor: '#d9d2c5', duration: r.dur, ease: r.k }, at + r.dur + 0.5)
        tl.to(`[data-dot="${i}"]`, { x: 0, duration: r.dur, ease: 'none' }, at + r.dur + 0.5)
        tl.to(`[data-dot="${i}"]`, { y: 0, duration: r.dur, ease: r.k }, at + r.dur + 0.5)
      }
      tl.to({}, { duration: 0.9 })
    })
    tl.to('[data-dim]', { opacity: 0.4, duration: 0.25 })
  }, onTimeline)

  return (
    <div ref={root} className="size-full">
      <Frames layout={layout} size={E_FRAME}>
        {EASE_ROWS.map((r, i) => (
          <Frame key={r.k} size={E_FRAME} label={r.label} meta={`${bezier(r.k)} · ${r.dur}s`} dim={String(i)}>
            <div className="flex size-full flex-col items-center justify-center gap-9">
              <Curve k={r.k} row={i} />
              <div className="relative h-[56px] w-[220px] overflow-hidden">
                {r.k === 'enter' && <div data-in className={cn(CARD, 'absolute inset-y-0 left-0 flex w-[210px] items-center gap-2.5 px-4 text-[14px] font-medium')} style={{ color: INK }}><Sparkles className="size-4" style={{ color: TEAL }} />Proposal ready</div>}
                {r.k === 'exit' && <div data-out className={cn(CARD, 'absolute inset-y-0 left-0 flex w-[210px] items-center gap-2.5 px-4 text-[14px] font-medium')} style={{ color: INK }}><Check className="size-4" style={{ color: TEAL }} />Report shared</div>}
                {r.k === 'persist' && (
                  <div className="flex h-full items-center justify-center gap-3 text-[14px] font-medium" style={{ color: INK }}>
                    <span data-track className="relative block h-[30px] w-[58px] rounded-full p-[3px]">
                      <span data-knob className="block size-6 rounded-full bg-white shadow" />
                    </span>
                    Tax overlay
                  </div>
                )}
              </div>
            </div>
          </Frame>
        ))}
      </Frames>
    </div>
  )
}

// ─── Component loading ───────────────────────────────────────────────────────────────────────────────────────────
// The four load patterns, each in its own frame, at their own durations.

const L_FRAME = { w: 360, h: 300 }
const LOADS = [
  { key: 'up', label: 'Slide up', dur: 0.65 },
  { key: 'scale', label: 'Scale up', dur: 0.65 },
  { key: 'side', label: 'Slide left / right', dur: 0.8 },
  { key: 'fade', label: 'Fade through', dur: 0.4 },
] as const

function Loading({ onTimeline, layout }: SceneProps) {
  const root = useSceneTimeline((tl) => {
    tl.set('[data-l="up"]', { y: 48, autoAlpha: 0 })
    tl.set('[data-l="scale"]', { scale: 0.82, autoAlpha: 0 })
    tl.set('[data-l="side"]', { x: (i: number) => (i % 2 ? 90 : -90), autoAlpha: 0 })
    tl.set('[data-fa]', { autoAlpha: 1 })
    tl.set('[data-fb]', { autoAlpha: 0 })
    tl.to({}, { duration: 0.35 })
    const at = tl.duration()
    tl.to('[data-l="up"]', { y: 0, autoAlpha: 1, duration: 0.65, ease: 'enter', stagger: 0.08 }, at)
    tl.to('[data-l="scale"]', { scale: 1, autoAlpha: 1, duration: 0.65, ease: 'enter', stagger: 0.08 }, at)
    tl.to('[data-l="side"]', { x: 0, autoAlpha: 1, duration: 0.8, ease: 'enter', stagger: 0.08 }, at)
    // Fade through: the old content leaves first, then the new arrives (0.15s + 0.25s).
    tl.to('[data-fa]', { autoAlpha: 0, duration: 0.15, ease: 'exit' }, at + 0.3)
    tl.to('[data-fb]', { autoAlpha: 1, duration: 0.25, ease: 'enter' }, at + 0.45)
    tl.to({}, { duration: 1.5 })
    tl.to('[data-l]', { autoAlpha: 0, duration: 0.3, ease: 'exit' })
  }, onTimeline)

  return (
    <div ref={root} className="size-full">
      <Frames layout={layout} size={L_FRAME}>
        {LOADS.map((l) => (
          <Frame key={l.key} size={L_FRAME} label={l.label} meta={`${l.dur}s`}>
            <div className="flex size-full flex-col justify-center gap-2.5 px-12">
              {l.key === 'fade' ? (
                <div className={cn(CARD, 'relative h-[112px]')}>
                  <div data-fa className="absolute inset-0 p-4">
                    <p className="font-mono text-[11px] tracking-[0.08em] uppercase" style={{ color: MUTED }}>Plan · MoneyGuide</p>
                    <p className="mt-1.5 font-display text-[18px] font-semibold" style={{ color: INK }}>87% on track</p>
                  </div>
                  <div data-fb className="absolute inset-0 p-4">
                    <p className="font-mono text-[11px] tracking-[0.08em] uppercase" style={{ color: MUTED }}>Proposal</p>
                    <p className="mt-1.5 font-display text-[18px] font-semibold" style={{ color: INK }}>Ready to send</p>
                  </div>
                </div>
              ) : (
                ['Financial planning', 'Trading & rebalancing'].map((t) => (
                  <div key={t} data-l={l.key} className={cn(CARD, 'flex h-[52px] items-center px-4 text-[14px] font-medium')} style={{ color: INK }}>{t}</div>
                ))
              )}
            </div>
          </Frame>
        ))}
      </Frames>
    </div>
  )
}

// ─── Component interaction ───────────────────────────────────────────────────────────────────────────────────────
// Tap, long press and swipe, with a touch point so the gesture reads on a slide.

const I_FRAME = { w: 320, h: 420 }

const Finger = ({ id, ring = false }: { id: string; ring?: boolean }) => (
  <span data-finger={id} className="pointer-events-none absolute top-0 left-0 z-20 -mt-[24px] -ml-[24px] size-12 rounded-full border-2 border-white/80" style={{ background: 'rgba(29,36,43,0.22)', boxShadow: '0 4px 14px rgba(29,36,43,0.25)' }}>
    {ring && (
      <svg viewBox="0 0 52 52" className="absolute -inset-[4px] size-[56px] -rotate-90">
        <circle data-ring cx="26" cy="26" r="24" fill="none" stroke={TEAL} strokeWidth="3" strokeDasharray="151" strokeDashoffset="151" strokeLinecap="round" />
      </svg>
    )}
  </span>
)

function Interaction({ onTimeline, layout }: SceneProps) {
  const root = useSceneTimeline((tl) => {
    // Tap
    tl.set('[data-finger="tap"]', { x: 250, y: 380, autoAlpha: 0, scale: 1 })
    tl.set('[data-tapbtn]', { scale: 1 })
    tl.set('[data-tap-a]', { autoAlpha: 1 })
    tl.set('[data-tap-b]', { autoAlpha: 0 })
    tl.set('[data-ripple]', { scale: 0, autoAlpha: 0 })
    // Long press
    tl.set('[data-finger="press"]', { x: 250, y: 380, autoAlpha: 0, scale: 1 })
    tl.set('[data-ring]', { strokeDashoffset: 151 })
    tl.set('[data-presstile]', { scale: 1 })
    tl.set('[data-menu]', { autoAlpha: 0, scale: 0.9, y: -6 })
    tl.set('[data-mi]', { autoAlpha: 0, y: -4 })
    // Swipe
    tl.set('[data-finger="swipe"]', { x: 240, y: 130, autoAlpha: 0, scale: 1 })
    tl.set('[data-rail]', { x: 0 })
    tl.set('[data-list]', { y: 0 })

    tl.to({}, { duration: 0.3 })

    // Tap: arrive, press, release with feedback
    let at = tl.duration()
    tl.to('[data-finger="tap"]', { x: 170, y: 210, autoAlpha: 1, duration: 0.6, ease: 'enter' }, at)
    tl.to('[data-finger="tap"]', { scale: 0.82, duration: 0.1, ease: 'persist' }, at + 0.7)
    tl.to('[data-tapbtn]', { scale: 0.95, duration: 0.1, ease: 'persist' }, at + 0.7)
    tl.to('[data-ripple]', { scale: 1, autoAlpha: 0.35, duration: 0.15 }, at + 0.7)
    tl.to('[data-finger="tap"]', { scale: 1, duration: 0.2, ease: 'enter' }, at + 0.85)
    tl.to('[data-tapbtn]', { scale: 1, duration: 0.3, ease: 'enter' }, at + 0.85)
    tl.to('[data-ripple]', { scale: 2.6, autoAlpha: 0, duration: 0.5, ease: 'enter' }, at + 0.85)
    tl.to('[data-tap-a]', { autoAlpha: 0, duration: 0.12 }, at + 0.85)
    tl.to('[data-tap-b]', { autoAlpha: 1, duration: 0.25, ease: 'enter' }, at + 0.97)
    tl.to('[data-finger="tap"]', { y: 380, autoAlpha: 0, duration: 0.4, ease: 'exit' }, at + 1.2)

    // Long press: hold until the ring fills, then the menu opens from the touch point
    at = at + 0.5
    tl.to('[data-finger="press"]', { x: 130, y: 150, autoAlpha: 1, duration: 0.6, ease: 'enter' }, at)
    tl.to('[data-finger="press"]', { scale: 0.85, duration: 0.12, ease: 'persist' }, at + 0.7)
    tl.to('[data-presstile]', { scale: 0.97, duration: 0.5, ease: 'persist' }, at + 0.7)
    tl.to('[data-ring]', { strokeDashoffset: 0, duration: 0.5, ease: 'none' }, at + 0.7)
    tl.to('[data-presstile]', { scale: 1, duration: 0.3, ease: 'enter' }, at + 1.2)
    tl.to('[data-menu]', { autoAlpha: 1, scale: 1, y: 0, duration: 0.35, ease: 'enter' }, at + 1.2)
    tl.to('[data-mi]', { autoAlpha: 1, y: 0, duration: 0.3, ease: 'enter', stagger: 0.05 }, at + 1.25)
    tl.to('[data-finger="press"]', { scale: 1, autoAlpha: 0, duration: 0.3, ease: 'exit' }, at + 1.3)

    // Swipe X: drag follows the finger 1:1, release eases the rail into place. Then swipe Y on the list.
    at = at + 0.5
    tl.to('[data-finger="swipe"]', { x: 220, y: 130, autoAlpha: 1, duration: 0.5, ease: 'enter' }, at)
    tl.to('[data-finger="swipe"]', { x: 100, duration: 0.35, ease: 'none' }, at + 0.6)
    tl.to('[data-rail]', { x: -120, duration: 0.35, ease: 'none' }, at + 0.6)
    tl.to('[data-finger="swipe"]', { autoAlpha: 0, duration: 0.2 }, at + 0.95)
    tl.to('[data-rail]', { x: -212, duration: 0.6, ease: 'enter' }, at + 0.95)
    tl.set('[data-finger="swipe"]', { x: 160, y: 380 }, at + 1.7)
    tl.to('[data-finger="swipe"]', { autoAlpha: 1, duration: 0.2 }, at + 1.7)
    tl.to('[data-finger="swipe"]', { y: 290, duration: 0.3, ease: 'none' }, at + 1.9)
    tl.to('[data-list]', { y: -70, duration: 0.3, ease: 'none' }, at + 1.9)
    tl.to('[data-finger="swipe"]', { autoAlpha: 0, duration: 0.2 }, at + 2.2)
    tl.to('[data-list]', { y: -120, duration: 0.6, ease: 'enter' }, at + 2.2)

    tl.to({}, { duration: 1.2 })
    tl.to('[data-tap-b], [data-menu], [data-mi]', { autoAlpha: 0, duration: 0.3, ease: 'exit' })
    tl.to('[data-tap-a]', { autoAlpha: 1, duration: 0.3 }, '<')
    tl.to('[data-rail], [data-list]', { x: 0, y: 0, duration: 0.6, ease: 'persist' }, '<')
    tl.to({}, { duration: 0.3 })
  }, onTimeline)

  return (
    <div ref={root} className="size-full">
      <Frames layout={layout} size={I_FRAME}>
        {[
          <Frame key="tap" size={I_FRAME} label="Tap" meta="Press, then the action">
            <div className="absolute inset-x-0 top-[182px] flex justify-center">
              <div data-tapbtn className="relative flex h-[56px] w-[210px] items-center justify-center overflow-hidden rounded-full text-[15px] font-medium text-white" style={{ background: TEAL }}>
                <span data-ripple className="absolute size-[80px] rounded-full bg-white" />
                <span data-tap-a className="absolute">Schedule a demo</span>
                <span data-tap-b className="absolute flex items-center gap-2"><Check className="size-4" strokeWidth={3} />Requested</span>
              </div>
            </div>
            <Finger id="tap" />
          </Frame>,
          <Frame key="press" size={I_FRAME} label="Long press" meta="Hold for more options">
            <div className="absolute inset-x-7 top-[100px]">
              <div data-presstile className={cn(CARD, 'flex items-center gap-3 p-4')}>
                <span className="grid size-10 place-items-center rounded-xl" style={{ background: '#f1ede5' }}><Target className="size-5" style={{ color: INK }} /></span>
                <span className="text-[15px] font-medium" style={{ color: INK }}>Financial planning</span>
              </div>
              <div data-menu className={cn(CARD, 'mt-2 ml-14 w-[190px] origin-top-left p-1.5')}>
                {[{ i: ChevronRight, t: 'Open tour' }, { i: Pin, t: 'Add to brief' }, { i: Share2, t: 'Share' }].map(({ i: I, t }) => (
                  <div key={t} data-mi className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-[14px]" style={{ color: INK }}><I className="size-4" style={{ color: MUTED }} />{t}</div>
                ))}
              </div>
            </div>
            <Finger id="press" ring />
          </Frame>,
          <Frame key="swipe" size={I_FRAME} label="Swipe X & Y" meta="Follow the finger, then ease into place">
            <div className="absolute inset-x-0 top-8 overflow-hidden px-7">
              <div data-rail className="flex gap-3">
                {['Plan on track', 'Rebalance ready', 'Report shared'].map((t, n) => (
                  <div key={t} className={cn(CARD, 'h-[150px] w-[200px] shrink-0 p-4')}>
                    <p className="font-mono text-[11px] tracking-[0.08em] uppercase" style={{ color: MUTED }}>Step {n + 1}</p>
                    <p className="mt-1.5 font-display text-[17px] font-semibold" style={{ color: INK }}>{t}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="absolute inset-x-7 top-[200px] bottom-0 overflow-hidden">
              <div data-list className="flex flex-col gap-2">
                {['Account 1042', 'Account 2210', 'Account 3375', 'Account 4120', 'Account 5018', 'Account 6231'].map((t) => (
                  <div key={t} className="flex h-[48px] items-center justify-between rounded-xl border border-[#e4ded3] bg-white px-4 text-[14px]" style={{ color: INK }}>
                    {t}<span className="font-mono text-[12px]" style={{ color: MUTED }}>Ready</span>
                  </div>
                ))}
              </div>
            </div>
            <Finger id="swipe" />
          </Frame>,
        ]}
      </Frames>
    </div>
  )
}

// ─── Atomic design ───────────────────────────────────────────────────────────────────────────────────────────────
// One continuous build: atoms combine into molecules, molecules assemble into the homepage hero (an organism), the
// camera pulls back to the whole page as a wireframe template, and the design fills it in to become the page.
// Everything sits in one "world" in page coordinates; a camera transform zooms from the hero out to the full page.

const A_FRAME = { w: 1100, h: 680 }
const STAGES = ['Atoms.', 'Molecules.', 'Organisms.', 'Templates.', 'Pages.']
const TAN_INK = '#d3c7b4' // the slide's tan heading colour, for the levels not yet reached
const DARK = '#1b2127'
const MINT = '#5fd3c6' // the hero's light teal
// Page sits at x 200–840, y 40–540 in a 1040×560 canvas. Hero (nav excluded) is y 84–334.
const TILE = (i: number) => ({ x: 548 + (i % 2) * 138, y: 108 + Math.floor(i / 2) * 48 })
// The page the build arrives at. Branded: the Envestnet homepage. Whitelabel (?wl=1): a generic design-agency site,
// so the demo works for any client. Same layout and motion either way; only the content changes.
type AtomicCopy = {
  logo: string; name: string; nav: string[]; cta: string
  headline: string; para: string
  tiles: { t: string; I: typeof Compass; lit: boolean }[]
  dial: { pre: string; who: string; post: string; answer: string }
  section: { pre: string; who: string; mid: string; what: string }
  cards: { kicker: string; title: string; widget: React.ReactNode }[]
}
const AGENCY_WIDGET = (I: typeof Compass, title: string, meta: string) => (
  <div className="flex items-center gap-2.5"><span className="grid size-8 place-items-center rounded-lg" style={{ background: `${SLATE}1a` }}><I className="size-4" style={{ color: SLATE }} /></span><span><span className="block text-[12px] font-semibold" style={{ color: INK }}>{title}</span><span className="block text-[10px]" style={{ color: MUTED }}>{meta}</span></span></div>
)
const ATOMIC_BRAND: AtomicCopy = {
  logo: 'E', name: 'Envestnet', nav: ['Platform', 'Who we serve', 'Stories'], cta: 'Schedule a demo',
  headline: 'Everything your practice runs on, connected.',
  para: 'Envestnet puts planning, trading, reporting and managed solutions on one platform, so nothing gets re-keyed.',
  tiles: [
    { t: 'Financial planning', I: Compass, lit: true },
    { t: 'Trading & rebalancing', I: ArrowLeftRight, lit: true },
    { t: 'Reporting & portal', I: FileText, lit: false },
    { t: 'CRM connections', I: Plug, lit: false },
  ],
  dial: { pre: 'As an ', who: 'advisor', post: ', how much do you run?', answer: 'I run the portfolios' },
  section: { pre: 'For ', who: 'advisors', mid: ' who ', what: 'run the portfolios' },
  cards: X_CARDS.slice(0, 3).map((c) => ({ kicker: `Step ${c.step} | ${c.brand}`, title: c.title, widget: c.widget })),
}
const ATOMIC_AGENCY: AtomicCopy = {
  logo: 'S', name: 'Studio', nav: ['Work', 'Services', 'About'], cta: 'Start a project',
  headline: 'Design systems that grow with your brand.',
  para: 'We bring strategy, design and engineering together, so every team builds from the same parts.',
  tiles: [
    { t: 'Brand strategy', I: Compass, lit: true },
    { t: 'Product design', I: Layers, lit: true },
    { t: 'Engineering', I: Code, lit: false },
    { t: 'Content', I: FileText, lit: false },
  ],
  dial: { pre: 'As a ', who: 'client', post: ', how much do you want to own?', answer: 'We build it together' },
  section: { pre: 'For ', who: 'brands', mid: ' that ', what: 'want to move faster' },
  cards: [
    { kicker: 'Step 1 | Discover', title: 'Research and strategy', widget: AGENCY_WIDGET(Compass, 'Insights shared', 'Interviews and audit') },
    { kicker: 'Step 2 | Design', title: 'Design system', widget: <div className="flex items-center gap-2.5"><span className="flex gap-1">{['#12161a', TEAL, SLATE, '#e6ebef'].map((c) => <span key={c} className="size-4 rounded-full border border-black/10" style={{ background: c }} />)}</span><span className="text-[12px] font-semibold" style={{ color: INK }}>Tokens synced</span></div> },
    { kicker: 'Step 3 | Build', title: 'Launch and scale', widget: AGENCY_WIDGET(Check, 'Shipped to production', 'Live on web and app') },
  ],
}
const AC = WHITELABEL ? ATOMIC_AGENCY : ATOMIC_BRAND
const TILES_A = AC.tiles
// Camera: centre page point P in the canvas centre (520, 280) at scale s.
const cam = (s: number, px: number, py: number) => ({ x: 520 - s * px, y: 280 - s * py, scale: s })

function AtomCard({ x, y, label, children }: { x: number; y: number; label: string; children: React.ReactNode }) {
  return (
    <div data-atom className={cn(CARD, 'absolute flex h-[140px] w-[210px] flex-col p-3.5')} style={{ left: x, top: y }}>
      <p className="font-mono text-[9px] tracking-[0.08em] uppercase" style={{ color: MUTED }}>{label}</p>
      <div className="flex flex-1 items-center justify-center">{children}</div>
    </div>
  )
}
const Caption = ({ x, y, children }: { x: number; y: number; children: React.ReactNode }) => (
  <p data-cap className="absolute font-mono text-[9px] tracking-[0.08em] uppercase" style={{ left: x, top: y, color: MUTED }}>{children}</p>
)

function Atomic({ onTimeline, layout }: SceneProps) {
  const root = useSceneTimeline((tl) => {
    // Opening state: zoomed in on the area above the hero, nothing on screen yet.
    tl.set('[data-world]', { autoAlpha: 1 })
    tl.set('[data-camera]', { ...cam(1.4, 520, 230), transformOrigin: '0 0' })
    tl.set('[data-stage]', { color: TAN_INK })
    tl.set('[data-stage="0"]', { color: INK })
    tl.set('[data-atom]', { autoAlpha: 0, scale: 0.85 })
    tl.set('[data-cap]', { autoAlpha: 0 })
    tl.set('[data-headline]', { x: -34, y: -28, color: INK, autoAlpha: 0, scale: 0.92 })
    TILES_A.forEach((_, i) => tl.set(`[data-tile="${i}"]`, { x: 190 + i * 140 - TILE(i).x, y: 240 - TILE(i).y, autoAlpha: 0, scale: 0.92 }))
    tl.set('[data-dial]', { x: -34, y: 64, autoAlpha: 0, scale: 0.92 })
    tl.set('[data-herobg], [data-para], [data-nav], [data-pagebg], [data-block], [data-real]', { autoAlpha: 0 })
    tl.set('[data-herobg]', { scale: 0.96 })

    const stage = (i: number, at: number) => {
      tl.to('[data-stage]', { color: TAN_INK, duration: 0.3 }, at)
      tl.to(`[data-stage="${i}"]`, { color: INK, duration: 0.3 }, at)
    }

    // Atoms
    tl.to('[data-atom]', { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'enter', stagger: 0.08 }, 0.2)
    tl.to({}, { duration: 1.3 })

    // Molecules: the atoms combine
    let at = tl.duration()
    stage(1, at)
    tl.to('[data-atom]', { autoAlpha: 0, scale: 0.92, duration: 0.35, ease: 'exit', stagger: 0.04 }, at)
    tl.to('[data-headline], [data-tile], [data-dial]', { autoAlpha: 1, scale: 1, duration: 0.55, ease: 'enter', stagger: 0.06 }, at + 0.3)
    tl.to('[data-cap]', { autoAlpha: 1, duration: 0.4 }, at + 0.5)
    tl.to({}, { duration: 1.4 })

    // Organisms: the molecules move into the hero
    at = tl.duration()
    stage(2, at)
    tl.to('[data-cap]', { autoAlpha: 0, duration: 0.25 }, at)
    tl.to('[data-camera]', { ...cam(1.4, 520, 209), duration: 1, ease: 'persist' }, at)
    tl.to('[data-herobg]', { autoAlpha: 1, scale: 1, duration: 0.7, ease: 'enter' }, at + 0.1)
    tl.to('[data-headline], [data-tile], [data-dial]', { x: 0, y: 0, duration: 0.9, ease: 'enter', stagger: 0.05 }, at + 0.15)
    tl.to('[data-headline]', { color: '#ffffff', duration: 0.5 }, at + 0.3)
    tl.to('[data-para]', { autoAlpha: 1, duration: 0.5, ease: 'enter' }, at + 0.7)
    tl.to({}, { duration: 1.4 })

    // Templates: pull back to the whole page, and everything turns to wireframe: the layout without the design.
    const HERO = '[data-herobg], [data-headline], [data-para], [data-tile], [data-dial]'
    at = tl.duration()
    stage(3, at)
    tl.to('[data-camera]', { ...cam(1, 520, 290), duration: 1.1, ease: 'persist' }, at)
    tl.to(HERO, { autoAlpha: 0, duration: 0.45, ease: 'exit' }, at + 0.45)
    tl.to('[data-pagebg]', { autoAlpha: 1, duration: 0.5, ease: 'enter' }, at + 0.45)
    tl.to('[data-block]', { autoAlpha: 1, duration: 0.45, ease: 'enter', stagger: 0.04 }, at + 0.5)
    tl.to({}, { duration: 1.3 })

    // Pages: the design fills the wireframe, nav and hero first, then the content below.
    at = tl.duration()
    stage(4, at)
    tl.to('[data-block]', { autoAlpha: 0, duration: 0.3, ease: 'exit', stagger: 0.02 }, at)
    tl.to('[data-nav]', { autoAlpha: 1, duration: 0.45, ease: 'enter' }, at + 0.15)
    tl.to(HERO, { autoAlpha: 1, duration: 0.5, ease: 'enter', stagger: 0.04 }, at + 0.2)
    tl.fromTo('[data-real]', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.55, ease: 'enter', stagger: 0.08, immediateRender: false }, at + 0.45)
    tl.to({}, { duration: 2.2 })
    tl.to('[data-world]', { autoAlpha: 0, duration: 0.4, ease: 'exit' })
    tl.to({}, { duration: 0.2 })
  }, onTimeline)

  return (
    <div ref={root} className="size-full">
      <Frames layout={layout} size={A_FRAME}>
        {[
          <Frame key="atomic" size={A_FRAME} label="Atomic design" meta="Atoms → molecules → organisms → templates → pages">
            <div className="absolute inset-x-0 top-7 flex justify-center gap-7">
              {STAGES.map((s, i) => (
                <span key={s} data-stage={i} className="font-display text-[28px] font-semibold tracking-tight">{s}</span>
              ))}
            </div>
            <div className="absolute top-[96px] left-[30px] h-[560px] w-[1040px] overflow-hidden">
              <div data-world className="absolute inset-0">
                <div data-camera className="absolute top-0 left-0 h-[560px] w-[1040px]">
                  {/* Template / page surfaces */}
                  <div data-pagebg className="absolute rounded-b-xl bg-[#f3f5f7] shadow-[0_24px_50px_-24px_rgba(40,32,20,0.4)]" style={{ left: 200, top: 334, width: 640, height: 206 }} />
                  <div data-nav className="absolute flex items-center justify-between rounded-xl px-4" style={{ left: 200, top: 40, width: 640, height: 44, background: '#12161a' }}>
                    <span className="flex items-center gap-2 text-[12px] font-semibold text-white"><span className="grid size-5 place-items-center rounded bg-white text-[9px] text-[#12161a]">{AC.logo}</span>{AC.name}</span>
                    <span className="flex gap-4 text-[10px] text-white/60">{AC.nav.map((n) => <span key={n}>{n}</span>)}</span>
                    <span className="rounded-full px-3 py-1 text-[10px] font-medium text-[#0b2e2b]" style={{ background: MINT }}>{AC.cta}</span>
                  </div>
                  <div data-herobg className="absolute rounded-xl" style={{ left: 200, top: 84, width: 640, height: 250, background: 'linear-gradient(180deg,#1b2127,#12161a)' }} />

                  {/* Atoms */}
                  <AtomCard x={175} y={60} label="Typography"><span className="flex items-end gap-3"><span className="font-display text-[46px] leading-none font-semibold" style={{ color: INK }}>Aa</span><span className="pb-1 text-[10px] leading-tight" style={{ color: MUTED }}>Space Grotesk<br />Inter</span></span></AtomCard>
                  <AtomCard x={415} y={60} label="Colour"><span className="flex gap-2">{['#12161a', TEAL, SLATE, '#f3f5f7'].map((c) => <span key={c} className="size-9 rounded-full border border-black/10" style={{ background: c }} />)}</span></AtomCard>
                  <AtomCard x={655} y={60} label="Icons"><span className="flex gap-3.5" style={{ color: INK }}><Compass className="size-6" strokeWidth={1.5} /><ArrowLeftRight className="size-6" strokeWidth={1.5} /><FileText className="size-6" strokeWidth={1.5} /><Plug className="size-6" strokeWidth={1.5} /></span></AtomCard>
                  <AtomCard x={175} y={230} label="Button"><span className="rounded-full px-4 py-2 text-[12px] font-medium text-white" style={{ background: TEAL }}>{AC.cta}</span></AtomCard>
                  <AtomCard x={415} y={230} label="Input"><span className="relative block h-1.5 w-[150px] rounded-full" style={{ background: `${SLATE}33` }}><span className="block h-1.5 w-[40%] rounded-full" style={{ background: TEAL }} /><span className="absolute top-1/2 left-[40%] size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-white" style={{ borderColor: TEAL }} /></span></AtomCard>
                  <AtomCard x={655} y={230} label="Spacing"><span className="flex items-end gap-2.5">{[4, 8, 16, 24, 32].map((n) => <span key={n} className="flex flex-col items-center gap-1"><span className="block w-3 rounded-sm" style={{ height: n * 1.4, background: `${SLATE}66` }} /><span className="font-mono text-[8px]" style={{ color: MUTED }}>{n}</span></span>)}</span></AtomCard>

                  {/* Molecules (later the hero's parts). Captions show only at the molecule stage. */}
                  <Caption x={190} y={62}>Heading</Caption>
                  <Caption x={190} y={222}>Product tiles</Caption>
                  <Caption x={190} y={312}>Audience selector</Caption>
                  <p data-headline className="absolute origin-top-left font-display text-[30px] leading-[1.02] font-semibold text-balance" style={{ left: 224, top: 108, width: 300 }}>{AC.headline}</p>
                  <p data-para className="absolute text-[11px] leading-snug text-white/60" style={{ left: 224, top: 214, width: 290 }}>{AC.para}</p>
                  {TILES_A.map(({ t, I, lit }, i) => (
                    <span key={t} data-tile={i} className={cn('absolute flex items-center gap-2 rounded-lg border px-2.5 text-[10px] leading-tight font-medium', lit ? 'border-white/60 text-white' : 'border-white/15 text-white/55')} style={{ left: TILE(i).x, top: TILE(i).y, width: 130, height: 40, background: DARK }}>
                      <I className="size-3.5 shrink-0" strokeWidth={1.5} />{t}
                    </span>
                  ))}
                  <div data-dial className="absolute flex items-center gap-5 rounded-lg border border-white/10 px-3.5" style={{ left: 224, top: 266, width: 592, height: 50, background: DARK }}>
                    <span className="shrink-0">
                      <span className="block font-mono text-[8px] text-white/60 uppercase">{AC.dial.pre}<span style={{ color: MINT }}>{AC.dial.who}</span>{AC.dial.post}</span>
                      <span className="mt-1 block text-[12px] font-medium text-white">{AC.dial.answer}</span>
                    </span>
                    <span className="relative h-1 flex-1 rounded-full bg-white/15"><span className="block h-1 w-[35%] rounded-full" style={{ background: MINT }} /><span className="absolute top-1/2 left-[35%] size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-[#12161a]" style={{ borderColor: MINT }} /></span>
                  </div>

                  {/* Template: the whole page as wireframe (nav, hero and the section below), drawn over the same spots */}
                  <div data-block className="absolute flex items-center gap-3 rounded-xl bg-[#e3e8ec] px-4" style={{ left: 200, top: 40, width: 640, height: 44 }}>
                    <span className="size-5 rounded bg-[#c8d0d7]" /><span className="h-2.5 w-16 rounded-full bg-[#c8d0d7]" />
                    <span className="ml-auto flex gap-3"><span className="h-2 w-10 rounded-full bg-[#d3dae0]" /><span className="h-2 w-14 rounded-full bg-[#d3dae0]" /><span className="h-2 w-10 rounded-full bg-[#d3dae0]" /></span>
                    <span className="ml-6 h-6 w-24 rounded-full bg-[#c8d0d7]" />
                  </div>
                  <div data-block className="absolute rounded-xl bg-[#e9edf1]" style={{ left: 200, top: 84, width: 640, height: 250 }} />
                  {[280, 250, 190].map((w, i) => <span key={w} data-block className="absolute rounded-md bg-[#cbd3da]" style={{ left: 224, top: 112 + i * 32, width: w, height: 22 }} />)}
                  {[280, 230].map((w, i) => <span key={w} data-block className="absolute rounded-full bg-[#d6dde3]" style={{ left: 224, top: 218 + i * 14, width: w, height: 7 }} />)}
                  {TILES_A.map((_, i) => <span key={i} data-block className="absolute rounded-lg bg-[#d6dde3]" style={{ left: TILE(i).x, top: TILE(i).y, width: 130, height: 40 }} />)}
                  <span data-block className="absolute rounded-lg bg-[#d6dde3]" style={{ left: 224, top: 266, width: 592, height: 50 }} />
                  {/* ...and the section below, which the page then fills with real content */}
                  <span data-block className="absolute rounded-md bg-[#d9dfe4]" style={{ left: 224, top: 352, width: 280, height: 18 }} />
                  {[0, 1, 2].map((i) => <span key={i} data-block className="absolute rounded-xl bg-[#d9dfe4]" style={{ left: 224 + i * 204, top: 386, width: 192, height: 136 }} />)}
                  <p data-real className="absolute font-display text-[19px] leading-none font-semibold" style={{ left: 224, top: 352, color: INK }}>{AC.section.pre}<span style={{ color: TEAL }}>{AC.section.who}</span>{AC.section.mid}<span style={{ color: TEAL }}>{AC.section.what}</span></p>
                  {AC.cards.map((c, i) => (
                    <div key={c.kicker} data-real className="absolute flex flex-col rounded-xl border p-3" style={{ left: 224 + i * 204, top: 386, width: 192, height: 136, ...SLATE_CARD }}>
                      <p className="font-mono text-[8px] uppercase" style={{ color: MUTED }}>{c.kicker.split(' | ')[0]} | <span style={{ color: INK }}>{c.kicker.split(' | ')[1]}</span></p>
                      <p className="mt-1.5 font-display text-[13px] leading-snug font-semibold" style={{ color: INK }}>{c.title}</p>
                      <div className="mt-auto rounded-lg bg-white p-2 shadow-[0_6px_16px_-10px_rgba(20,30,40,0.3)]">{c.widget}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Frame>,
        ]}
      </Frames>
    </div>
  )
}

// ─── Stage ───────────────────────────────────────────────────────────────────────────────────────────────────────

type Scene = { key: string; label: string; n: number; frame: FrameSize; layout: Layout; group?: 'system'; C: (p: SceneProps) => React.ReactElement }
const SCENES: Scene[] = [
  { key: 'principles', label: 'Core principles', n: 3, frame: P_FRAME, layout: 'column', C: Principles },
  { key: 'momentum', label: 'Movement & momentum', n: 3, frame: M_FRAME, layout: 'row', C: Momentum },
  { key: 'easing', label: 'Easing', n: 3, frame: E_FRAME, layout: 'row', C: Easing },
  { key: 'loading', label: 'Component loading', n: 4, frame: L_FRAME, layout: 'row', C: Loading },
  { key: 'interaction', label: 'Component interaction', n: 3, frame: I_FRAME, layout: 'row', C: Interaction },
  { key: 'atomic', label: 'Atomic design', n: 1, frame: A_FRAME, layout: 'row', group: 'system', C: Atomic },
]

// Scene list for the demos shell's menu.
export const MOTION_SCENES = SCENES.map(({ key, label, group }) => ({ key, label, group: group ?? 'motion' }))

// Standalone at ?motion=<scene>, or inside the demos shell (embedded), where the shell's menu picks the scene.
export function MotionShowcase({ embedded = false, scene: sceneProp, controls: controlsProp, onHide }: { embedded?: boolean; scene?: string } & ChromeProps = {}) {
  const params = new URLSearchParams(window.location.search)
  const [keyState, setKey] = useState(() => SCENES.find((s) => s.key === params.get('motion'))?.key ?? SCENES[0].key)
  const key = sceneProp && SCENES.some((s) => s.key === sceneProp) ? sceneProp : keyState
  // Each scene remembers its own layout, starting from its default (Core principles stacks its long rows).
  const [layouts, setLayouts] = useState<Record<string, Layout>>(() => {
    const init = Object.fromEntries(SCENES.map((s) => [s.key, s.layout]))
    const fromUrl = params.get('layout')
    if ((LAYOUTS as string[]).includes(fromUrl ?? '')) init[key] = fromUrl as Layout
    return init
  })
  const scene = SCENES.find((s) => s.key === key)!
  const layout = layouts[key]
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [ownControls, setControls] = useState(true)
  const controls = controlsProp ?? ownControls // the shell decides when embedded
  const [run, setRun] = useState(0)
  const stage = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 1200, h: 800 })
  const tl = useRef<gsap.core.Timeline | null>(null)
  const playingRef = useRef(playing)
  playingRef.current = playing

  useEffect(() => {
    const el = stage.current
    if (!el) return
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [controls])

  const register = useCallback((t: gsap.core.Timeline) => {
    tl.current = t
    // Draw the opening frame now (a fresh timeline left at exactly 0 never renders its opening set() calls),
    // then play or stay paused.
    t.pause(0.001)
    t.paused(!playingRef.current)
    // Review hook: window.__motion.pause().seek(2.4) lands on an exact frame for stills.
    ;(window as unknown as { __motion?: gsap.core.Timeline }).__motion = t
  }, [])
  useEffect(() => { tl.current?.paused(!playing) }, [playing])

  const setParam = (k: string, v: string) => {
    const url = new URL(window.location.href)
    url.searchParams.set(k, v)
    window.history.replaceState(null, '', url)
  }
  const pick = (k: string) => { if (sceneProp) return; setKey(k); setParam('motion', k); setParam('layout', layouts[k]) }
  const pickLayout = (l: Layout) => { setLayouts((m) => ({ ...m, [key]: l })); setParam('layout', l) }
  const restart = () => { setRun((r) => r + 1); setPlaying(true) }

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.code === 'Space') { e.preventDefault(); setPlaying((v) => !v) }
      if ((e.key === 'h' || e.key === 'H') && controlsProp === undefined) setControls((v) => !v)
      if (e.key === 'r' || e.key === 'R') restart()
      const n = Number(e.key)
      if (n >= 1 && n <= SCENES.length) pick(SCENES[n - 1].key)
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  })

  const dims = stageSize(scene.n, scene.frame, layout)
  const scale = Math.min((size.w - 24) / dims.w, (size.h - 24) / dims.h, 1.6)

  return (
    <div className={cn(embedded ? 'absolute' : 'fixed', 'inset-0 flex flex-col overflow-hidden font-sans')} style={{ background: BG, color: INK }}>
      <div ref={stage} className="relative min-h-0 flex-1 overflow-hidden">
        <div className="absolute top-1/2 left-1/2" style={{ width: dims.w, height: dims.h, transform: `translate(-50%, -50%) scale(${scale})` }}>
          {/* Layout changes restart the scene too, so the timeline always drives the elements on screen. */}
          <scene.C key={`${key}-${layout}-${run}`} onTimeline={register} layout={layout} />
        </div>
      </div>
      {controls && (
        <div className={BAR}>
          <button type="button" onClick={() => setPlaying((v) => !v)} className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#1d242b] px-3 font-medium text-white">
            {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
            {playing ? 'Pause' : 'Play'}
          </button>
          <button type="button" onClick={restart} className="inline-flex h-8 items-center gap-1.5 rounded-md border border-black/15 px-3 text-[#4d5a67] hover:text-[#1d242b]">
            <RotateCcw className="size-3.5" /> Restart
          </button>
          {!sceneProp && <div role="group" aria-label="Scene" className="flex flex-wrap gap-1 rounded-lg border border-black/15 p-0.5">
            {SCENES.map((s) => (
              <button key={s.key} type="button" onClick={() => pick(s.key)} className={cn('h-7 rounded-md px-2.5 transition-colors', s.key === key ? 'bg-[#1d242b] text-white' : 'text-[#4d5a67] hover:text-[#1d242b]')}>
                {s.label}
              </button>
            ))}
          </div>}
          <div role="group" aria-label="Layout" className="flex gap-1 rounded-lg border border-black/15 p-0.5">
            {LAYOUTS.map((l) => (
              <button key={l} type="button" onClick={() => pickLayout(l)} className={cn('h-7 rounded-md px-2.5 capitalize transition-colors', l === layout ? 'bg-[#1d242b] text-white' : 'text-[#4d5a67] hover:text-[#1d242b]')}>
                {l}
              </button>
            ))}
          </div>
          <span className="text-[#4d5a67]/70">Space play/pause{sceneProp ? '' : ' · 1–5 scene'} · H hide · R restart</span>
          {onHide && <HideButton onClick={onHide} />}
        </div>
      )}
    </div>
  )
}
