import { useLayoutEffect, useRef, useState, type ComponentType } from 'react'
import { ArrowLeftRight, Compass, FileText, Handshake, Hammer, Layers, Plug, Sparkles } from 'lucide-react'
import { NODES, type NodeKey, type Resolved } from '@/data/dial'
import { Flip } from '@/lib/motion'
import { cn } from '@/lib/utils'

// The desktop hero graphic: the platform as a calm grid of product tiles around a neutral hub. The tiles this Dial answer
// uses are lit; the rest stay dim.
// Hover (or focus) a tile for what it does. Replaces the 3D constellation.

export const ICONS: Record<NodeKey, ComponentType<{ className?: string; strokeWidth?: number }>> = {
  planning: Compass,
  trading: ArrowLeftRight,
  reporting: FileText,
  integrations: Plug,
  data: Sparkles,
  managed: Handshake,
  uma: Layers,
  strategy: Hammer,
}

// 5×5 grid: the inner 3×3 is the platform (hub in the middle, eight products around it); the outer ring is atmosphere.
const CELL: Record<NodeKey, [number, number]> = {
  planning: [1, 1],
  trading: [1, 2],
  reporting: [1, 3],
  integrations: [2, 3],
  data: [3, 3],
  uma: [3, 2],
  managed: [3, 1],
  strategy: [2, 1],
}
const HUB: [number, number] = [2, 2]

const OUTER: [number, number][] = []
for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) if (r === 0 || r === 4 || c === 0 || c === 4) OUTER.push([r, c])

function cellStyle([r, c]: [number, number]) {
  return { left: `${c * 20}%`, top: `${r * 20}%`, width: '20%', height: '20%', padding: '0.9%' }
}

export function HeroGraphic({ resolved, className }: { resolved: Resolved; className?: string }) {
  const [hover, setHover] = useState<NodeKey | null>(null)
  const active = new Set<NodeKey>(resolved.active)
  const inUse = new Set<NodeKey>(resolved.inUse)

  return (
    <div className={cn('pointer-events-none relative aspect-square w-full', className)}>
      {/* soft light behind the grid */}
      <div aria-hidden className="pointer-events-none absolute -inset-[12%] bg-[radial-gradient(45%_45%_at_50%_45%,oklch(0.6_0.02_250/0.22),transparent_70%),radial-gradient(40%_40%_at_60%_70%,oklch(0.5_0.03_255/0.2),transparent_70%)]" />

      {/* atmosphere: faint empty tiles that fade away from the middle */}
      <div aria-hidden className="pointer-events-none absolute inset-0 [mask-image:radial-gradient(60%_60%_at_50%_50%,black_35%,transparent_85%)]">
        {OUTER.map(([r, c]) => (
          <div key={`${r}-${c}`} className="absolute" style={cellStyle([r, c])}>
            <div className="size-full rounded-2xl border border-white/[0.06] bg-white/[0.02]" />
          </div>
        ))}
      </div>

      {/* hub: a plain glass tile with the Envestnet E, no brand colour */}
      <div className="absolute" style={cellStyle(HUB)}>
        <div className="grid size-full place-items-center rounded-2xl bg-gradient-to-b from-white/[0.22] to-white/[0.07] shadow-[0_0_60px_-10px_rgba(255,255,255,0.28)] ring-1 ring-white/25 backdrop-blur-sm">
          <span className="font-display text-[clamp(1.4rem,2.6vw,2.2rem)] leading-none font-semibold text-white">E</span>
        </div>
      </div>

      {/* the eight products */}
      {NODES.map((n) => {
        const Icon = ICONS[n.key]
        const on = active.has(n.key)
        const isHover = hover === n.key
        const [r, c] = CELL[n.key]
        const below = r < 3 // tooltip drops under the tile, except on the bottom row
        return (
          <div key={n.key} className="pointer-events-auto absolute" style={{ ...cellStyle(CELL[n.key]), zIndex: isHover ? 30 : 1 }}>
            <div
              tabIndex={0}
              aria-label={`${n.title}. ${n.line}`}
              onMouseEnter={() => setHover(n.key)}
              onMouseLeave={() => setHover((h) => (h === n.key ? null : h))}
              onFocus={() => setHover(n.key)}
              onBlur={() => setHover((h) => (h === n.key ? null : h))}
              className={cn(
                'group relative flex size-full cursor-default flex-col items-center justify-center gap-1.5 rounded-2xl border px-1 text-center outline-none transition-all duration-500 ease-out',
                'focus-visible:ring-2 focus-visible:ring-ring',
                on
                  ? 'border-white/65 bg-gradient-to-b from-white/[0.2] to-white/[0.07] text-white shadow-[0_0_0_3px_rgba(255,255,255,0.1),0_0_28px_-6px_rgba(255,255,255,0.28),0_8px_30px_-12px_rgba(0,0,0,0.6)]'
                  : 'border-white/[0.07] bg-white/[0.025] text-white/35',
                isHover && 'z-10 -translate-y-1 scale-[1.06] border-white from-white/[0.28] to-white/[0.1] text-white shadow-[0_0_0_4px_rgba(255,255,255,0.18),0_0_36px_-4px_rgba(255,255,255,0.4),0_12px_30px_-12px_rgba(0,0,0,0.6)]',
                hover && !isHover && on && 'opacity-60',
              )}
            >
              <Icon className={cn('size-[clamp(1.1rem,2.1vw,1.7rem)] transition-colors duration-500', on ? 'text-[oklch(0.88_0.015_250)]' : 'text-white/30', isHover && 'text-white')} strokeWidth={1.6} />
              <span className="hidden text-[clamp(0.6rem,0.8vw,0.72rem)] leading-tight font-medium xl:block">{n.title}</span>

              {inUse.has(n.key) && <span title="In use at your firm" className="absolute top-2 right-2 size-1.5 rounded-full bg-[oklch(0.92_0.01_250)] shadow-[0_0_8px_oklch(0.92_0.01_250)]" />}

              {isHover && (
                <div
                  role="tooltip"
                  className={cn(
                    'animate-in fade-in zoom-in-95 pointer-events-none absolute z-40 w-56 rounded-xl border border-white/15 bg-[#1d242b]/95 p-3.5 text-left shadow-2xl shadow-black/60 backdrop-blur-xl duration-200',
                    below ? 'top-full mt-3' : 'bottom-full mb-3',
                    c === 3 ? 'right-0' : c === 1 ? 'left-0' : 'left-1/2 -translate-x-1/2',
                  )}
                >
                  <p className="font-mono text-sm tracking-[0.06em] text-white/55 uppercase">
                    {n.product}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">{n.title}</p>
                  <p className="mt-1 text-[13px] leading-snug text-white/70">{n.line}</p>
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

// Phones and tablets: every piece of the platform as a tile. The ones this Dial answer uses sit on top, lit, in two rows; the rest
// wait underneath, faded back. Move the Dial and the tiles reorganise, gliding into their new places (GSAP Flip), so the pieces
// you now need rise to the top. `compact` tightens them to fit the phone's hero in the Mobile presentation.
export function HeroGraphicMini({ resolved, className, compact = false }: { resolved: Resolved; className?: string; compact?: boolean }) {
  const inUse = new Set<NodeKey>(resolved.inUse)
  const on: NodeKey[] = [...resolved.flow, ...resolved.active.filter((k) => !resolved.flow.includes(k))]
  const off: NodeKey[] = NODES.map((n) => n.key).filter((k) => !on.includes(k))
  const sig = on.join('>')

  // Record where every tile is just before a new answer is drawn, then glide them from there.
  const list = useRef<HTMLOListElement>(null)
  const flip = useRef<{ sig: string; state: ReturnType<typeof Flip.getState> | null }>({ sig, state: null })
  if (flip.current.sig !== sig) {
    flip.current = { sig, state: list.current ? Flip.getState(list.current.children) : null }
  }
  useLayoutEffect(() => {
    const st = flip.current.state
    flip.current.state = null
    if (!st || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    Flip.from(st, { duration: 0.65, ease: 'power2.inOut' })
  }, [sig])

  // Rows always fill. Lit: 4 → 2+2, 5 → 3+2, 6 → 3+3 (three-across tiles stack the icon over the name). Faded: two across, or three
  // when there are three, or one full row.
  const span = (k: NodeKey) => {
    const i = on.indexOf(k)
    if (i >= 0) return on.length === 6 || (on.length === 5 && i < 3) ? 'col-span-2' : 'col-span-3'
    return off.length === 3 ? 'col-span-2' : off.length === 1 ? 'col-span-6' : 'col-span-3'
  }

  return (
    <ol ref={list} className={cn('grid grid-cols-6', compact ? 'gap-1.5' : 'gap-2', className)} aria-label="The platform, with the pieces this answer uses first">
      {[...on, ...off].map((key) => {
        const n = NODES.find((x) => x.key === key)!
        const Icon = ICONS[key]
        const lit = on.includes(key)
        const stacked = span(key) === 'col-span-2'
        return (
          <li
            key={key}
            data-tile={key}
            aria-label={`${n.title}${lit ? ', used in this answer' : ''}`}
            className={cn(
              'relative flex rounded-xl border transition-[background-color,border-color,color,opacity,box-shadow] duration-500',
              span(key),
              lit
                ? cn('border-white/60 bg-white/[0.12] text-white shadow-[0_0_0_2px_rgba(255,255,255,0.08)]', compact ? 'min-h-[3rem]' : 'min-h-[3.75rem]')
                : cn('border-white/[0.08] bg-white/[0.03] text-white/45', compact ? 'min-h-[2.25rem]' : 'min-h-[2.75rem]'),
              stacked ? 'flex-col items-center justify-center gap-1 px-2 py-2 text-center' : cn('items-center gap-2.5 px-3', lit ? (compact ? 'py-2' : 'py-2.5') : 'py-1.5'),
            )}
          >
            <Icon className={cn('shrink-0', lit ? 'text-[oklch(0.88_0.015_250)]' : 'text-white/35', compact || !lit ? 'size-4' : 'size-5')} strokeWidth={1.5} />
            <span className={cn('leading-tight font-medium text-balance', lit && !stacked && !compact ? 'text-sm' : 'text-xs')}>{n.title}</span>
            {inUse.has(key) && <span title="In use at your firm" className="absolute top-2.5 right-2.5 size-1.5 rounded-full bg-[oklch(0.92_0.01_250)] shadow-[0_0_8px_oklch(0.92_0.01_250)]" />}
          </li>
        )
      })}
    </ol>
  )
}
