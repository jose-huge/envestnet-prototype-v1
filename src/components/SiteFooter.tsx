import { ArrowUpRight, LifeBuoy, LogIn } from 'lucide-react'
import { Button } from '@/components/ui/button'

const COLS = [
  { title: 'Platform', links: ['Planning', 'Trading & rebalancing', 'Reporting & portal', 'Managed solutions', 'Integrations', 'Data & AI'] },
  { title: 'Who we serve', links: ['RIAs', 'Firm leaders', 'Broker-dealers', 'Asset managers', 'Banks & trust'] },
  { title: 'Company', links: ['About', 'Insights', 'Newsroom', 'Careers', 'Contact'] },
]

// Footer utilities. Log in serves 56% of all visits, so it gets real weight here, not a text link.
export function SiteFooter() {
  return (
    <footer className="dark grain overflow-hidden bg-[radial-gradient(60%_80%_at_85%_0%,oklch(0.55_0.1_185/0.24),transparent_70%),radial-gradient(50%_70%_at_5%_100%,oklch(0.45_0.12_270/0.2),transparent_70%)] px-4 pt-16 pb-28 [--grain:0.15] sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,2fr)]">
          <div>
            <a href="#top" className="flex items-center gap-2.5">
              <span className="grid size-7 place-items-center rounded-md bg-foreground font-display text-sm font-bold text-background">E</span>
              <span className="font-display text-[17px] font-semibold">Envestnet</span>
            </a>
            <p className="mt-4 max-w-sm text-sm text-muted-foreground">Everything your practice runs on, connected.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Button variant="outline"><LogIn />Log in</Button>
              <Button variant="ghost"><LifeBuoy />Support</Button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {COLS.map((c) => (
              <div key={c.title}>
                <p className="text-sm font-medium">{c.title}</p>
                <ul className="mt-4 space-y-2.5">
                  {c.links.map((l) => (
                    <li key={l}>
                      <a href="#" className="group inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground">
                        {l}
                        {l === 'Careers' && <ArrowUpRight className="size-3.5 opacity-60" />}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-14 flex flex-col gap-2 border-t pt-6 text-xs text-muted-foreground sm:flex-row sm:justify-between">
          <p>© 2026 Envestnet · Privacy · Terms · Disclosures</p>
          <p>Prototype by Huge · pre-brand wireframe · sample data in product screens and stories</p>
        </div>
      </div>
    </footer>
  )
}
