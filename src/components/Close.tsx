import { useRef, useState } from 'react'
import { ArrowRight, ArrowUpRight, Mail, Megaphone } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { INSIGHTS, PROMOS } from '@/data/content'
import { STOPS, type DialState } from '@/data/dial'
import { useReveal } from '@/lib/motion'
import { cn } from '@/lib/utils'

// Beat 7: catch the visitors who didn't book, serve the ones who came to log in.
export function Close({ dial, reduced }: { dial: DialState; reduced: boolean }) {
  const root = useRef<HTMLElement>(null)
  const [subscribed, setSubscribed] = useState(false)
  useReveal(root, reduced)
  const who = dial.client ? 'client' : dial.role === 'leader' ? 'leader' : 'advisor'
  const promo = PROMOS[who][STOPS[dial.stop].key]

  return (
    <section ref={root} id="insights" className="scroll-mt-20 border-t px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-7xl">
        {/* Promotion container: marketing edits it in the CMS; the Dial answer picks which version shows */}
        <div data-reveal data-flip="promo" className="relative overflow-hidden rounded-2xl border border-accent/30 bg-gradient-to-br from-accent/15 via-card to-card p-6 sm:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Megaphone className="size-4 text-accent" />
                <span className="font-mono text-[11px] tracking-wide text-accent uppercase" data-swap key={promo.kicker}>{promo.kicker}</span>
                <Badge variant="outline" className="font-mono text-[10px] uppercase">Promotion container · set by your Dial</Badge>
              </div>
              <p className="mt-3 font-display text-[clamp(1.4rem,2.6vw,2rem)] leading-tight font-semibold" data-swap key={promo.title}>{promo.title}</p>
            </div>
            <Button variant="accent" size="lg" className="shrink-0">
              <span data-swap key={promo.cta}>{promo.cta}</span> <ArrowRight />
            </Button>
          </div>
        </div>

        {/* Related, dated thought leadership */}
        <div className="mt-20 flex items-end justify-between gap-4">
          <div data-reveal>
            <p className="font-mono text-xs tracking-[0.08em] text-muted-foreground uppercase">Insights</p>
            <h2 className="mt-3 text-3xl font-semibold">What we’re seeing</h2>
          </div>
          <a data-reveal href="#" className="hidden items-center gap-1.5 text-sm font-medium text-accent sm:inline-flex">All insights <ArrowUpRight className="size-4" /></a>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {INSIGHTS.map((x, i) => (
            <a data-reveal key={x.title} href="#" className={cn('group flex min-h-56 flex-col rounded-2xl border bg-card/40 p-6 transition-colors hover:border-foreground/30', i === 0 && 'md:bg-card/70')}>
              <div className="flex items-center justify-between gap-2">
                <Badge variant="outline" className="font-mono text-[10px] uppercase">{x.type}</Badge>
                <Badge variant="warn" className="font-mono text-[10px] uppercase">Sample</Badge>
              </div>
              <p className="mt-5 font-display text-xl leading-snug font-semibold">{x.title}</p>
              <p className="mt-auto pt-6 font-mono text-[11px] text-muted-foreground">{x.date} · {x.read} · {x.author}</p>
            </a>
          ))}
        </div>

        {/* Subscribe: email + role, nothing else */}
        <div data-reveal className="mt-20 grid gap-6 rounded-2xl border bg-card/50 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-center">
          <div>
            <p className="flex items-center gap-2 font-display text-2xl font-semibold"><Mail className="size-5 text-accent" />One email a month</p>
            <p className="mt-2 text-muted-foreground">What shipped, what we’re seeing in the data, and one story from a firm like yours.</p>
          </div>
          {subscribed ? (
            <p className="text-accent" role="status">You’re in. First issue lands in early December.</p>
          ) : (
            <form className="flex flex-col gap-3 sm:flex-row" onSubmit={(e) => { e.preventDefault(); setSubscribed(true) }}>
              <label className="sr-only" htmlFor="sub-email">Work email</label>
              <Input id="sub-email" type="email" required placeholder="Work email" className="h-11" />
              <label className="sr-only" htmlFor="sub-role">Role</label>
              <select id="sub-role" className="h-11 rounded-md border border-input bg-transparent px-3 text-sm" defaultValue={dial.role === 'leader' ? 'leader' : 'advisor'}>
                <option value="advisor" className="bg-card">Advisor</option>
                <option value="leader" className="bg-card">Firm leader</option>
                <option value="ops" className="bg-card">Operations</option>
                <option value="enterprise" className="bg-card">Enterprise</option>
              </select>
              <Button type="submit" size="lg" className="h-11">Subscribe</Button>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
