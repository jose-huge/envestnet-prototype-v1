import { useEffect, useRef, useState } from 'react'
import { Eye, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { MotionShowcase, MOTION_SCENES } from './MotionShowcase'
import { ResizeShowcase } from './ResizeShowcase'
import { cn } from '@/lib/utils'
import { WHITELABEL } from '@/lib/whitelabel'
import { WireframeNote } from '@/components/WireframeNote'
import { PrototypeFrame } from '@/components/PrototypeFrame'
import { VisionFrame } from './VisionFrame'
import type { ChromeProps } from './chrome'

// The demos shell: a menu on the left, the selected demo on the right. Open with ?demos (or ?demos=<id> for one item).
// To add a demo, add an item to GROUPS: an id for the address, a label for the menu, and what to render.
// The prototype's "High-fi wireframe" alert runs across the top. One switch hides the alert, the menu and the demo's
// bottom bar together, for a clean recording: H, or the Hide button at the end of every demo's bar. To bring them back,
// press H again or move the mouse, which shows a "Show controls" button for a moment.

type Item = { id: string; label: string; meta?: string; render: (chrome: ChromeProps) => React.ReactElement }
type Group = { title: string; items: Item[] }

const GROUPS: Group[] = [
  {
    title: 'Prototype',
    // The MVP homepage, with its Desktop / Mobile presentation switch. First, so the showcase opens on it. Then the long term vision.
    items: [
      { id: 'prototype', label: 'MVP Homepage', meta: 'Desktop and mobile', render: (c) => <PrototypeFrame key="prototype" embedded {...c} /> },
      { id: 'vision', label: 'Long term vision', meta: 'RIA journey, mobile', render: (c) => <VisionFrame key="vision" {...c} /> },
    ],
  },
  {
    title: 'Responsive',
    items: [{ id: 'responsive', label: 'Mobile to desktop', meta: '390 → 1440', render: (c) => <ResizeShowcase key="responsive" embedded {...c} /> }],
  },
  {
    title: 'Motion principles',
    // One MotionShowcase stays mounted across these (same key), so each scene keeps its chosen layout.
    items: MOTION_SCENES.filter((s) => s.group === 'motion').map((s) => ({ id: s.key, label: s.label, render: (c) => <MotionShowcase key="motion" embedded scene={s.key} {...c} /> })),
  },
  {
    title: 'Design system',
    items: MOTION_SCENES.filter((s) => s.group === 'system').map((s) => ({ id: s.key, label: s.label, render: (c) => <MotionShowcase key="motion" embedded scene={s.key} {...c} /> })),
  },
]
const ITEMS = GROUPS.flatMap((g) => g.items)

export function DemosShell() {
  const [id, setId] = useState(() => {
    const want = new URLSearchParams(window.location.search).get('demos')
    return ITEMS.find((i) => i.id === want)?.id ?? ITEMS[0].id
  })
  const [menu, setMenu] = useState(true) // the one switch: alert, menu and the demo's bar
  // The side nav can also be collapsed to a slim strip on its own (button, or [), for more room. Remembered per browser.
  const [navOpen, setNavOpenRaw] = useState(() => {
    try { return localStorage.getItem('demos-nav') !== 'closed' } catch { return true }
  })
  const setNavOpen = (next: boolean) => {
    setNavOpenRaw(next)
    try { localStorage.setItem('demos-nav', next ? 'open' : 'closed') } catch { /* private mode: just don't remember */ }
  }
  // While hidden, moving the mouse shows a "Show controls" button for a moment, then it fades so recordings stay clean.
  const [peek, setPeek] = useState(false)
  const peekTimer = useRef(0)
  useEffect(() => {
    if (menu) return
    const on = () => {
      setPeek(true)
      window.clearTimeout(peekTimer.current)
      peekTimer.current = window.setTimeout(() => setPeek(false), 1800)
    }
    window.addEventListener('mousemove', on)
    return () => { window.removeEventListener('mousemove', on); window.clearTimeout(peekTimer.current); setPeek(false) }
  }, [menu])
  const item = ITEMS.find((i) => i.id === id)!

  const pick = (next: string) => {
    setId(next)
    const url = new URL(window.location.href)
    url.searchParams.set('demos', next)
    url.searchParams.delete('motion') // the shell's menu owns the scene
    window.history.replaceState(null, '', url)
  }

  // H: hide or show the alert, menu and the demo's bar. Up/down: previous or next demo.
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t instanceof HTMLSelectElement || t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement || t?.isContentEditable) return
      if (e.key === 'h' || e.key === 'H') setMenu((v) => !v)
      if (e.key === '[') setNavOpen(!navOpen)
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
        {menu && !navOpen && (
          <div className="flex w-12 shrink-0 flex-col items-center border-r border-[#ece7de] bg-[#fbfaf7] pt-4">
            <button type="button" onClick={() => setNavOpen(true)} aria-label="Open the menu ([)" title="Open the menu ([)" className="grid size-8 place-items-center rounded-md text-[#5d6975] transition-colors hover:bg-black/[0.05] hover:text-[#1d242b]">
              <PanelLeftOpen className="size-4" />
            </button>
          </div>
        )}
        {menu && navOpen && (
          <nav aria-label="Demos" className="flex w-[264px] shrink-0 flex-col border-r border-[#ece7de] bg-[#fbfaf7]">
            <div className="flex items-center gap-2.5 px-5 pt-5 pb-6">
              <span className="grid size-7 place-items-center rounded-md bg-[#1d242b] text-[12px] font-semibold text-white">E</span>
              <div className="leading-tight">
                <p className="text-[14px] font-semibold">Envestnet prototype</p>
                <p className="font-mono text-[10px] tracking-[0.08em] text-[#5d6975] uppercase">Showcase</p>
              </div>
              <button type="button" onClick={() => setNavOpen(false)} aria-label="Close the menu ([)" title="Close the menu ([)" className="-mr-2 ml-auto grid size-8 place-items-center rounded-md text-[#5d6975] transition-colors hover:bg-black/[0.05] hover:text-[#1d242b]">
                <PanelLeftClose className="size-4" />
              </button>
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
            {/* Whitelabel: generic names in place of Envestnet's brands across everything. Reloads with ?wl=1. */}
            <div className="flex items-center justify-between gap-3 border-t border-[#ece7de] px-5 py-3">
              <span className="leading-tight">
                <span className="block text-[13px] font-medium">Whitelabel</span>
                <span className="block text-[11px] text-[#5d6975]">Generic names, no brands</span>
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={WHITELABEL}
                aria-label="Whitelabel"
                onClick={() => {
                  const url = new URL(window.location.href)
                  if (WHITELABEL) url.searchParams.delete('wl')
                  else url.searchParams.set('wl', '1')
                  window.location.assign(url)
                }}
                className={cn('relative h-6 w-11 shrink-0 rounded-full transition-colors', WHITELABEL ? 'bg-[#1d242b]' : 'bg-[#d6d1c7]')}
              >
                <span className={cn('absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform', WHITELABEL && 'translate-x-5')} />
              </button>
            </div>
            <p className="border-t border-[#ece7de] px-5 py-3 text-[11px] leading-relaxed text-[#5d6975]">
              ↑ ↓ switch demo · [ closes the menu · H hides everything for recording
              <span className="mt-2 block text-[#5d6975]/80">© Huge 2026 — Private and Confidential</span>
            </p>
          </nav>
        )}
        <main className="relative min-w-0 flex-1">
          {item.render({ controls: menu, onHide: () => setMenu(false) })}
          {/* Demos that run the prototype in an iframe swallow mouse moves, so the bottom-right corner is a hot zone too. */}
          {!menu && <div aria-hidden className="absolute right-0 bottom-0 z-40 h-24 w-56" onMouseMove={() => window.dispatchEvent(new MouseEvent('mousemove'))} />}
          {!menu && (
            <button
              type="button"
              onClick={() => setMenu(true)}
              className={cn(
                'absolute right-3 bottom-3 z-50 inline-flex h-8 items-center gap-1.5 rounded-full border border-black/10 bg-white/90 px-3 text-xs text-[#4d5a67] shadow-md backdrop-blur transition-opacity duration-300 hover:text-[#1d242b]',
                peek ? 'opacity-100' : 'pointer-events-none opacity-0',
              )}
            >
              <Eye className="size-3.5" /> Show controls
            </button>
          )}
        </main>
      </div>
    </div>
  )
}
