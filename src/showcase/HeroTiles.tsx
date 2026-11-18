import { ICONS } from '@/components/HeroGraphic'
import { NODES, type NodeKey } from '@/data/dial'
import { cn } from '@/lib/utils'

// Mobile view, top of the page: the whole platform beside the phone, four pieces a side, with the ones this Dial answer uses lit.
// The tiles stay where they are; moving the Dial just changes which are lit (inside the phone, the tiles reorganise instead).

export function HeroTiles({ active, layout }: { active: NodeKey[]; layout: { w: number; h: number; phoneW: number } }) {
  const free = (layout.w - layout.phoneW) / 2
  const T = Math.max(84, Math.min(120, free * 0.2))
  const gap = Math.round(T * 0.16)
  const SPOTS: [number, number][] = [[0, 0], [1, 1], [0, 1], [1, 0]] // [col, row] by rank on a side

  return (
    <>
      {NODES.map((n, i) => {
        // Alternate left and right, two staggered columns a side.
        const side = i % 2 === 0 ? -1 : 1
        const [col, row] = SPOTS[Math.floor(i / 2)]
        const inner = 40
        const x = side < 0 ? layout.w / 2 - layout.phoneW / 2 - inner - T - col * (T + gap) : layout.w / 2 + layout.phoneW / 2 + inner + col * (T + gap)
        const y = layout.h * 0.62 - T - gap / 2 + row * (T + gap) + (col === 1 ? T * 0.4 : -T * 0.1) // below centre: the journey callout sits above, top left
        return (
          <div key={n.key} className="absolute" style={{ left: x, top: y, width: T, height: T }}>
            <Tile k={n.key} lit={active.includes(n.key)} />
          </div>
        )
      })}
    </>
  )
}

function Tile({ k, lit }: { k: NodeKey; lit: boolean }) {
  const n = NODES.find((x) => x.key === k)!
  const Icon = ICONS[k]
  return (
    <div
      aria-label={`${n.title}${lit ? ', used in this answer' : ''}`}
      className={cn(
        'flex size-full flex-col items-center justify-center gap-1.5 overflow-hidden rounded-2xl border px-2 text-center transition-all duration-500 ease-out',
        lit
          ? 'border-white/65 bg-gradient-to-b from-white/[0.2] to-white/[0.07] text-white shadow-[0_0_0_3px_rgba(255,255,255,0.1),0_0_28px_-6px_rgba(255,255,255,0.28)]'
          : 'border-white/[0.08] bg-white/[0.025] text-white/40',
      )}
    >
      <Icon className={cn('size-5 shrink-0 transition-colors duration-500', lit ? 'text-[oklch(0.88_0.015_250)]' : 'text-white/30')} strokeWidth={1.5} />
      <span className="text-[11px] leading-tight font-medium">{n.title}</span>
    </div>
  )
}
