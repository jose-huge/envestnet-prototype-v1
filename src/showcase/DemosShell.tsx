import { useEffect, useState } from 'react'
import { MotionShowcase, MOTION_SCENES } from './MotionShowcase'
import { ResizeShowcase } from './ResizeShowcase'
import { cn } from '@/lib/utils'
import { WireframeNote } from '@/components/WireframeNote'
import { PrototypeFrame } from '@/components/PrototypeFrame'

// The demos shell: a menu on the left, the selected demo on the right. Open with ?demos (or ?demos=<id> for one item).
// To add a demo, add an item to GROUPS: an id for the address, a label for the menu, and what to render.
// The prototype's "High-fi wireframe" alert runs across the top. H hides it and the menu, along with the demo's own
// controls, for a clean recording.

type Item = { id: string; label: string; meta?: string; render: () => React.ReactElement }
type Group = { title: string; items: Item[] }

const GROUPS: Group[] = [
  {
    title: 'Prototype',
    // The full homepage prototype, with its Desktop / Mobile presentation switch. First, so the showcase opens on it.
    items: [{ id: 'prototype', label: 'Homepage prototype', meta: 'Desktop and mobile', render: () => <PrototypeFrame key="prototype" embedded /> }],
  },
  {
    title: 'Responsive',
    items: [{ id: 'responsive', label: 'Mobile to desktop', meta: '390 → 1440', render: () => <ResizeShowcase key="responsive" embedded /> }],
  },
  {
    title: 'Motion principles',
    // One MotionShowcase stays mounted across these (same key), so each scene keeps its chosen layout.
    items: MOTION_SCENES.filter((s) => s.group === 'motion').map((s) => ({ id: s.key, label: s.label, meta: `Slide ${s.slide}`, render: () => <MotionShowcase key="motion" embedded scene={s.key} /> })),
  },
  {
    title: 'Design system',
    items: MOTION_SCENES.filter((s) => s.group === 'system').map((s) => ({ id: s.key, label: s.label, meta: `Slide ${s.slide}`, render: () => <MotionShowcase key="motion" embedded scene={s.key} /> })),
  },
]
const ITEMS = GROUPS.flatMap((g) => g.items)

export function DemosShell() {
  const [id, setId] = useState(() => {
    const want = new URLSearchParams(window.location.search).get('demos')
    return ITEMS.find((i) => i.id === want)?.id ?? ITEMS[0].id
  })
  const [menu, setMenu] = useState(true)
  const item = ITEMS.find((i) => i.id === id)!

  const pick = (next: string) => {
    setId(next)
    const url = new URL(window.location.href)
    url.searchParams.set('demos', next)
    url.searchParams.delete('motion') // the shell's menu owns the scene
    window.history.replaceState(null, '', url)
  }

  // H: hide the menu (the demo hides its own controls on the same key). Up/down: previous or next demo.
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t instanceof HTMLSelectElement || t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement || t?.isContentEditable) return
      if (e.key === 'h' || e.key === 'H') setMenu((v) => !v)
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        const i = ITEMS.findIndex((x) => x.id === id)
        const n = ITEMS[(i + (e.key === 'ArrowDown' ? 1 : -1) + ITEMS.length) % ITEMS.length]
        pick(n.id)
      }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  })

  return (
    <div className="fixed inset-0 flex flex-col bg-white font-sans text-[#1d242b]">
      {/* The same "High-fi wireframe" alert as the prototype's toolbar. Hidden with the menu (H) for a clean recording. */}
      {menu && (
        <div className="flex min-h-12 shrink-0 items-center border-b border-[#d6dce2] bg-white px-4 py-1.5">
          <WireframeNote />
        </div>
      )}
      <div className="flex min-h-0 flex-1">
        {menu && (
          <nav aria-label="Demos" className="flex w-[264px] shrink-0 flex-col border-r border-[#ece7de] bg-[#fbfaf7]">
            <div className="flex items-center gap-2.5 px-5 pt-5 pb-6">
              <span className="grid size-7 place-items-center rounded-md bg-[#1d242b] text-[12px] font-semibold text-white">E</span>
              <div className="leading-tight">
                <p className="text-[14px] font-semibold">Envestnet prototype</p>
                <p className="font-mono text-[10px] tracking-[0.08em] text-[#5d6975] uppercase">Showcase</p>
              </div>
            </div>
            <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-3 pb-4">
              {GROUPS.map((g) => (
                <div key={g.title}>
                  <p className="px-2 pb-2 font-mono text-[10px] tracking-[0.08em] text-[#5d6975] uppercase">{g.title}</p>
                  <ul className="flex flex-col gap-0.5">
                    {g.items.map((i) => (
                      <li key={i.id}>
                        <button
                          type="button"
                          aria-current={i.id === id ? 'page' : undefined}
                          onClick={() => pick(i.id)}
                          className={cn(
                            'flex w-full flex-col items-start gap-0.5 rounded-lg px-2.5 py-2 text-left text-[14px] transition-colors',
                            i.id === id ? 'bg-[#1d242b] text-white' : 'text-[#1d242b] hover:bg-black/[0.04]',
                          )}
                        >
                          <span className="leading-snug">{i.label}</span>
                          {i.meta && <span className={cn('font-mono text-[10px]', i.id === id ? 'text-white/60' : 'text-[#5d6975]/80')}>{i.meta}</span>}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="border-t border-[#ece7de] px-5 py-3 text-[11px] leading-relaxed text-[#5d6975]">
              ↑ ↓ switch demo · H hides the menu and controls for recording
            </p>
          </nav>
        )}
        <main className="relative min-w-0 flex-1">{item.render()}</main>
      </div>
    </div>
  )
}
