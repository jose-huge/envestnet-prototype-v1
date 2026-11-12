import { useEffect, useState } from 'react'
import { CalendarClock, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { STOPS, type DialState, type Resolved } from '@/data/dial'

const NAV = [
  { label: 'Platform', href: '#platform' },
  { label: 'Who we serve', href: '#next' },
  { label: 'Stories', href: '#stories' },
  { label: 'Insights', href: '#insights' },
]

export function SiteHeader({ dial, resolved, onBook }: { dial: DialState; resolved: Resolved; onBook: () => void }) {
  // Match whatever section sits under the header: dark over the hero and dark bands, light everywhere else.
  const [overDark, setOverDark] = useState(true)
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
            <a key={n.label} href={n.href} className="flex items-center gap-1 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
              {n.label}
              <ChevronDown className="size-3.5 opacity-60" />
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {/* Stored answer: the role chip mirrors the Dial and would prefill forms */}
          <a
            href="#dial"
            className="hidden items-center gap-2 rounded-full border bg-card/60 px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground md:flex"
            title="Your Dial setting. Change it any time."
          >
            <span className="size-1.5 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]" />
            <span data-swap key={`${dial.stop}-${dial.role}-${dial.client}`}>
              {dial.client ? 'On Envestnet' : dial.role === 'leader' ? 'Firm leader' : 'Advisor'} · {STOPS[dial.stop].tick}
            </span>
          </a>
          <Button variant="ghost" size="sm" className="hidden sm:inline-flex">
            Log in
          </Button>
          <Button variant="accent" size="sm" onClick={onBook} aria-label={`Book 15 minutes (${resolved.tick})`}>
            <CalendarClock />
            <span className="hidden sm:inline">Book 15 minutes</span>
            <span className="sm:hidden">Book</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
