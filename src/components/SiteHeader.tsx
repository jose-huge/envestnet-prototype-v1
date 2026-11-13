import { useEffect, useRef, useState } from 'react'
import { CalendarClock, Menu, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { STOPS, type DialState, type Resolved } from '@/data/dial'
import { RoleToggle, StopSlider } from '@/components/DialControls'

// Flat, dropdown-free main nav that sketches the future IA. Items are deliberately inert (not anchors), so the prototype doesn't read as a one-page site. Mirrors envestnet.com's top level
// (What We Do, Who We Serve, Why Envestnet, Resources), with proof split out as Stories.
const NAV = [
  'Platform',
  'Who we serve',
  'Why Envestnet',
  'Stories',
  'Resources',
]

export function SiteHeader({ dial, resolved, setDial, onBook }: { dial: DialState; resolved: Resolved; setDial: (n: Partial<DialState>) => void; onBook: () => void }) {
  // The Dial chip opens the Dial in a panel floating below the nav, so the answer can change from anywhere on the page.
  const [dialOpen, setDialOpen] = useState(false)
  const dialRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!dialOpen) return
    const away = (e: MouseEvent) => { if (!dialRef.current?.contains(e.target as Node)) setDialOpen(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setDialOpen(false) }
    document.addEventListener('mousedown', away)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc) }
  }, [dialOpen])
  // Match whatever section sits under the header: dark over the hero and dark bands, light everywhere else.
  const [overDark, setOverDark] = useState(true)
  const [menuOpen, setMenuOpen] = useState(false)
  useEffect(() => {
    let raf = 0
    const check = () => {
      raf = 0
      const el = document.elementFromPoint(window.innerWidth / 2, 72)
      setOverDark(!!el?.closest('.dark'))
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check) }
    check()
    const settle = window.setTimeout(check, 600) // after deep links and lazy content shift the page
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { window.clearTimeout(settle); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf) }
  }, [])

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 border-b text-foreground backdrop-blur-xl transition-colors duration-300',
        overDark ? 'dark border-white/5 bg-background/60' : 'bg-background/80',
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6">
        <a href="#" className="flex items-center gap-2.5" aria-label="Envestnet home">
          <span className="grid size-7 place-items-center rounded-md bg-foreground text-background font-display text-sm font-bold">E</span>
          <span className="font-display text-[17px] font-semibold tracking-tight">Envestnet</span>
        </a>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV.map((n) => (
            <button key={n} type="button" aria-disabled="true" title="Future navigation, not part of this prototype" className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground cursor-default">
              {n}
            </button>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {/* Stored answer: the role chip mirrors the Dial; clicking it opens the Dial below the nav */}
          <div ref={dialRef} className="relative hidden md:block">
            <button
              type="button"
              aria-expanded={dialOpen}
              aria-haspopup="dialog"
              onClick={() => setDialOpen((o) => !o)}
              className={cn('flex items-center gap-2 rounded-full border bg-card/60 px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground', dialOpen && 'border-accent/50 text-foreground')}
              title="Your Dial setting. Change it any time."
            >
              <span className="size-1.5 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]" />
              <span data-swap key={`${dial.stop}-${dial.role}-${dial.client}`}>
                {dial.client ? 'On Envestnet' : dial.role === 'leader' ? 'Firm leader' : 'Advisor'} · {STOPS[dial.stop].tick}
              </span>
            </button>
            {dialOpen && (
              <div role="dialog" aria-label="Your Dial" className="dark absolute top-full right-0 z-50 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-white/10 bg-card/95 p-3.5 text-foreground shadow-xl shadow-black/30 backdrop-blur-xl">
                <p className="text-sm font-medium" data-swap key={STOPS[dial.stop].key}>{STOPS[dial.stop].label}</p>
                <div className="mt-3">
                  <StopSlider dial={dial} setDial={setDial} compact />
                </div>
                <RoleToggle dial={dial} setDial={setDial} className="mt-3 [&_button]:h-7 [&_button]:text-xs" />
              </div>
            )}
          </div>
          <Button variant="ghost" size="sm" className="hidden sm:inline-flex">
            Log in
          </Button>
          <Button variant="accent" size="sm" onClick={onBook} aria-label={`Schedule a demo (${resolved.tick})`}>
            <CalendarClock />
            <span className="hidden sm:inline">Schedule a demo</span>
            <span className="sm:hidden">Demo</span>
          </Button>
          <Button variant="ghost" size="icon" className="lg:hidden" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
            {menuOpen ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
      {/* Phone menu: the same flat IA as the desktop nav. Items are inert, like the desktop ones. */}
      {menuOpen && (
        <nav aria-label="Main" className="border-t px-4 pb-4 lg:hidden">
          <ul className="mx-auto flex max-w-7xl flex-col">
            {NAV.map((n) => (
              <li key={n}>
                <button type="button" aria-disabled="true" onClick={() => setMenuOpen(false)} className="w-full cursor-default border-b py-3.5 text-left text-base text-foreground/90">
                  {n}
                </button>
              </li>
            ))}
            <li>
              <button type="button" onClick={() => setMenuOpen(false)} className="w-full cursor-default py-3.5 text-left text-base text-foreground/90 sm:hidden">
                Log in
              </button>
            </li>
          </ul>
        </nav>
      )}
    </header>
  )
}
