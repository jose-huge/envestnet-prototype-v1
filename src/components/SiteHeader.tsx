import { useEffect, useRef, useState } from 'react'
import { ChevronDown, Menu, Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { STOPS, stopLabel, type DialState, type Resolved } from '@/data/dial'
import { RoleToggle, StopSlider } from '@/components/DialControls'
import { MegaPanel, MobileMega } from '@/components/MegaMenu'
import { MegaPanelB, MobileMegaB } from '@/components/MegaMenuB'
import { SearchBodyB, SearchPanelB } from '@/components/SiteSearchB'
import { NAV_VARIANT } from '@/lib/navVariant'
import { SearchBody, SearchPanel } from '@/components/SiteSearch'
import { EMPTY_FIND, type FindState } from '@/data/find'
import { NAV_CATEGORIES, type NavCategory } from '@/data/nav'

// Two explorations share this header (?nav=a|b, see lib/navVariant): A side cards, B columns with a persona bar on top.
// One menu for everyone: four fixed top-line categories (Solutions, Products & Platform, Insights & Proof, About) and the same
// items under each for every visitor. Personalization lives in search and in the pages. Search is a plain keyword field for now,
// until conversational search arrives. Menu items are deliberately inert, so the prototype doesn't read as a one-page site.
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
  // Mega menu: which top-line item is open. Search opens its own strip; only one panel is open at a time.
  const [mega, setMega] = useState<NavCategory['key'] | null>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  // What the visitor told search (type, role, job). It stays while the panel is closed and shared between desktop and phone.
  const [find, setFindRaw] = useState<FindState>(EMPTY_FIND)
  const setFind = (n: Partial<FindState>) => setFindRaw((f) => ({ ...f, ...n }))
  const headerRef = useRef<HTMLElement>(null)
  // Panels open on click and close on a second click, Escape, a click elsewhere, or scrolling. Hover does nothing.
  const openMega = (k: NavCategory['key']) => { setDialOpen(false); setSearchOpen(false); setMega(k) }
  useEffect(() => {
    if (!mega && !searchOpen) return
    const away = (e: MouseEvent) => { if (!headerRef.current?.contains(e.target as Node)) { setMega(null); setSearchOpen(false) } }
    document.addEventListener('mousedown', away)
    return () => document.removeEventListener('mousedown', away)
  }, [mega, searchOpen])
  // Scrolling the page puts every open panel away, so panels never sit over the page as it moves (this also keeps them out of the
  // way in the showcase, which scrolls the whole prototype). A few pixels of drift don't count.
  useEffect(() => {
    if (!mega && !searchOpen && !menuOpen) return
    const y0 = window.scrollY
    const onScroll = () => {
      if (Math.abs(window.scrollY - y0) < 8) return
      setMega(null)
      setSearchOpen(false)
      setMenuOpen(false)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [mega, searchOpen, menuOpen])
  useEffect(() => {
    let raf = 0
    const check = () => {
      raf = 0
      const el = document.elementFromPoint(window.innerWidth / 2, 72)
      // An open menu or menu panel covers this point. Keep the last answer rather than reading the header's own colors back.
      if (el && headerRef.current?.contains(el)) return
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
      ref={headerRef}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || (!mega && !searchOpen)) return
        const trigger = mega ? `[data-mega-trigger="${mega}"]` : '[data-search-trigger]'
        setMega(null)
        setSearchOpen(false)
        headerRef.current?.querySelector<HTMLElement>(trigger)?.focus()
      }}
      onBlur={(e) => { if ((mega || searchOpen) && !headerRef.current?.contains(e.relatedTarget as Node | null)) { setMega(null); setSearchOpen(false) } }}
      className={cn(
        'fixed inset-x-0 top-0 z-40 border-b text-foreground backdrop-blur-xl transition-colors duration-300',
        overDark ? 'dark border-white/5 bg-background/60' : 'bg-background/80',
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:gap-6 sm:px-6">
        <a href="#" className="flex items-center gap-2.5" aria-label="Envestnet home">
          <span className="grid size-7 place-items-center rounded-md bg-foreground text-background font-display text-sm font-bold">E</span>
          <span className="font-display text-[17px] font-semibold tracking-tight max-[369px]:hidden">Envestnet</span>
        </a>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV_CATEGORIES.map((c) => (
            <button
              key={c.key}
              type="button"
              data-mega-trigger={c.key}
              aria-expanded={mega === c.key}
              aria-controls="mega-menu"
              onClick={() => (mega === c.key ? setMega(null) : openMega(c.key))}
              className={cn(
                'flex items-center gap-1 rounded-md px-3 py-2 text-sm whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
                mega === c.key ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {c.label}
              <ChevronDown aria-hidden className={cn('size-3.5 transition-transform motion-reduce:transition-none', mega === c.key && 'rotate-180')} />
            </button>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          {/* Stored answer: the role chip mirrors the Dial; clicking it opens the Dial below the nav */}
          <div ref={dialRef} data-dial-chip className="relative hidden md:block lg:hidden xl:block">
            <button
              type="button"
              aria-expanded={dialOpen}
              aria-haspopup="dialog"
              onClick={() => { setMega(null); setSearchOpen(false); setDialOpen((o) => !o) }}
              className={cn('flex items-center gap-2 rounded-full border bg-card/60 px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground', dialOpen && 'border-cta/50 text-foreground')}
              title="This page is set for you. Change it any time."
            >
              <span className="size-1.5 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]" />
              <span data-swap key={`${dial.stop}-${dial.role}-${dial.client}`}>
                {dial.client ? 'On Envestnet' : dial.role === 'leader' ? 'Firm leader' : 'Advisor'} · {STOPS[dial.stop].tick}
              </span>
            </button>
            {dialOpen && (
              <div role="dialog" aria-label="Your Dial" className="dark absolute top-full right-0 z-50 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-xl border border-white/10 bg-card/95 p-3.5 text-foreground shadow-xl shadow-black/30 backdrop-blur-xl">
                <p className="text-sm font-medium" data-swap key={STOPS[dial.stop].key}>{stopLabel(dial.stop, dial.role)}</p>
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
          <Button
            variant="ghost"
            size="sm"
            data-search-trigger
            aria-expanded={searchOpen}
            aria-controls="site-search-panel"
            aria-label="Search"
            onClick={() => { setMega(null); setDialOpen(false); setMenuOpen(false); setSearchOpen((o) => !o) }}
            className={cn('max-xl:size-9 max-xl:px-0', searchOpen && 'bg-secondary text-foreground')}
          >
            <Search aria-hidden />
            <span className="hidden xl:inline">Search</span>
          </Button>
          {/* The human way in, one click from every page. */}
          <Button variant="accent" size="sm" className="max-sm:px-2 max-sm:text-[13px]" onClick={onBook} aria-label={`Talk to a specialist (${resolved.tick})`}>
            Talk to a specialist
          </Button>
          {/* On phones this one button is also the way out of search: it shows the close icon whichever panel is open. */}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label={searchOpen ? 'Close search' : menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen || searchOpen}
            onClick={() => { if (searchOpen) setSearchOpen(false); else setMenuOpen((o) => !o) }}
          >
            {menuOpen || searchOpen ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
      {mega && NAV_VARIANT === 'a' && (
        <div className="hidden lg:block">
          <MegaPanel id="mega-menu" category={NAV_CATEGORIES.find((c) => c.key === mega)!} />
        </div>
      )}
      {mega && NAV_VARIANT === 'b' && (
        <div className="hidden lg:block">
          <MegaPanelB
            id="mega-menu"
            category={NAV_CATEGORIES.find((c) => c.key === mega)!}
            find={find}
            setFind={setFind}
           
          />
        </div>
      )}
      {searchOpen && NAV_VARIANT === 'a' && (
        <div className="hidden lg:block">
          <SearchPanel id="site-search-panel" find={find} setFind={setFind} />
        </div>
      )}
      {searchOpen && NAV_VARIANT === 'b' && (
        <div className="hidden lg:block">
          <SearchPanelB id="site-search-panel" find={find} setFind={setFind} />
        </div>
      )}
      {/* Phone and tablet: search opens its own panel from the search icon, apart from the menu, as on desktop. */}
      {searchOpen && (
        <div id="site-search-panel-m" className="mega-in max-h-[calc(100svh-4rem)] overflow-y-auto border-t px-4 pt-4 pb-5 lg:hidden">
          {NAV_VARIANT === 'b' ? (
            <SearchBodyB find={find} setFind={setFind} id="find-bm" />
          ) : (
            <SearchBody find={find} setFind={setFind} compact autoFocus />
          )}
        </div>
      )}
      {/* Phone and tablet menu: the same categories as accordions. Search is not in here. */}
      {menuOpen && (
        <nav aria-label="Main" className="mega-in max-h-[calc(100svh-4rem)] overflow-y-auto border-t px-4 pt-3 pb-4 lg:hidden">
          {NAV_VARIANT === 'b' ? <MobileMegaB find={find} setFind={setFind} /> : <MobileMega />}
          <button type="button" onClick={() => setMenuOpen(false)} className="w-full cursor-default py-3.5 text-left text-base text-foreground/90 sm:hidden">
            Log in
          </button>
        </nav>
      )}
    </header>
  )
}
