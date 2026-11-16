import { useEffect, useState } from 'react'
import { CalendarCheck2, CalendarClock, Check, ChevronDown, MessageSquare, Play, Send } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { DialState, Resolved, TourKey } from '@/data/dial'
import { cn } from '@/lib/utils'

const DEMO_FOR = ['RIA advisor', 'Firm leader', 'Broker-dealer home office', 'Asset manager', 'Bank or trust']
const SLOTS = ['Thu 10:00', 'Thu 10:30', 'Thu 2:15', 'Fri 9:00', 'Fri 11:45', 'Mon 1:30']
type Mode = 'book' | 'chat'

interface Props {
  open: boolean
  onOpenChange: (o: boolean) => void
  dial: DialState
  resolved: Resolved
  onTour: (t: TourKey) => void
}

// Next-step system: one label sitewide, an agenda, three fields, the Dial answer carried in.
// "Skip the form" (Plaid pattern, on Qualified): this is a high-intent moment, so chat is offered here, never on the first screen.
export function BookDialog({ open, onOpenChange, dial, resolved, onTour }: Props) {
  const [mode, setMode] = useState<Mode>('book')
  const [slot, setSlot] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  useEffect(() => {
    if (open) { setSent(false); setSlot(null); setMode('book') }
  }, [open])

  const who = dial.client ? 'an existing client' : dial.role === 'leader' ? 'a firm leader' : 'an advisor'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl gap-5">
        {sent ? (
          <div className="flex flex-col items-center gap-3 py-8 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-accent/15 text-accent"><CalendarCheck2 /></span>
            <DialogTitle>You’re booked for {slot}</DialogTitle>
            <DialogDescription>15 minutes with a specialist who already knows how you work. A calendar invite is on its way.</DialogDescription>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl">Schedule a demo</DialogTitle>
              <DialogDescription>No pitch deck. Here’s the agenda.</DialogDescription>
            </DialogHeader>

            {/* Skip the form */}
            <div className="grid gap-2 sm:grid-cols-3" role="group" aria-label="How do you want to talk?">
              {[
                { k: 'book' as const, icon: <CalendarClock />, label: 'Book a time', sub: 'Pick a slot, 3 fields' },
                { k: 'chat' as const, icon: <MessageSquare />, label: 'Chat live', sub: 'A specialist is online' },
              ].map((o) => (
                <button
                  key={o.k}
                  type="button"
                  aria-pressed={mode === o.k}
                  onClick={() => setMode(o.k)}
                  className={cn('flex items-center gap-3 rounded-xl border p-3 text-left transition-colors [&_svg]:size-4', mode === o.k ? 'border-accent bg-accent/10 [&_svg]:text-accent' : 'hover:border-foreground/30 [&_svg]:text-muted-foreground')}
                >
                  {o.icon}
                  <span><span className="block text-sm font-medium">{o.label}</span><span className="block text-xs text-muted-foreground">{o.sub}</span></span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => { onOpenChange(false); onTour(resolved.tour) }}
                className="flex items-center gap-3 rounded-xl border p-3 text-left transition-colors hover:border-foreground/30 [&_svg]:size-4 [&_svg]:text-muted-foreground"
              >
                <Play />
                <span><span className="block text-sm font-medium">Not ready?</span><span className="block text-xs text-muted-foreground">Watch a 60-second tour</span></span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-background/40 px-3 py-2 text-xs text-muted-foreground">
              From your Dial:
              <Badge variant="accent">{resolved.label}</Badge>
              <Badge variant="secondary">{dial.role === 'leader' ? 'Firm leader' : 'Advisor'}</Badge>
              {dial.client && <Badge variant="secondary">Existing client</Badge>}
            </div>

            {mode === 'book' ? (
              <>
                <ol className="space-y-2 text-sm">
                  {['5 min: how your firm runs today', '5 min: the parts of Envestnet that fit', '5 min: next steps, only if it makes sense'].map((a) => (
                    <li key={a} className="flex items-start gap-2"><Check className="mt-0.5 size-4 shrink-0 text-accent" />{a}</li>
                  ))}
                </ol>
                <div>
                  <p className="mb-2 text-sm font-medium">Pick a time</p>
                  <div className="grid grid-cols-3 gap-2">
                    {SLOTS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSlot(s)}
                        className={cn('rounded-md border px-2 py-2 text-sm transition-colors hover:border-foreground/40', slot === s && 'border-accent bg-accent/15 text-accent')}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                <form className="grid gap-3 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); if (slot) setSent(true) }}>
                  <div className="grid gap-1.5"><Label htmlFor="bk-name">Name</Label><Input id="bk-name" autoComplete="name" required /></div>
                  <div className="grid gap-1.5"><Label htmlFor="bk-email">Work email</Label><Input id="bk-email" type="email" autoComplete="email" required /></div>
                  <div className="grid gap-1.5"><Label htmlFor="bk-firm">Firm</Label><Input id="bk-firm" autoComplete="organization" required /></div>
                  {/* Optional: tailors who joins the demo. Preselected from the Dial. */}
                  <div className="grid gap-1.5">
                    <Label htmlFor="bk-for">Demo for <span className="font-normal text-muted-foreground">(optional)</span></Label>
                    <div className="relative">
                      <select id="bk-for" key={String(open)} defaultValue={dial.role === 'leader' ? 'Firm leader' : 'RIA advisor'} className="h-9 w-full appearance-none rounded-md border border-input bg-transparent pr-9 pl-3 text-sm">
                        {DEMO_FOR.map((x) => <option key={x} value={x} className="bg-card">{x}</option>)}
                      </select>
                      <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
                    </div>
                  </div>
                  <Button type="submit" variant="accent" size="lg" className="sm:col-span-2" disabled={!slot}>
                    {slot ? `Confirm ${slot}` : 'Pick a time to confirm'}
                  </Button>
                </form>
              </>
            ) : (
              <div className="flex flex-col gap-3 rounded-xl border bg-background/40 p-4">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="size-2 rounded-full bg-accent shadow-[0_0_8px_var(--accent)]" /> Specialist online · usually replies in under a minute
                </div>
                <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-secondary px-4 py-3 text-sm">
                  Hi. I see you’re {who} who picked “{resolved.label.toLowerCase()}.” Want me to walk you through {resolved.tourCta.replace('Watch: ', '')}, or answer a specific question?
                </div>
                <div className="flex flex-wrap gap-2">
                  {['How does pricing work?', 'Can I keep my CRM?', 'How long does a switch take?'].map((q) => (
                    <button key={q} type="button" className="rounded-full border px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground">{q}</button>
                  ))}
                </div>
                <form className="flex gap-2" onSubmit={(e) => e.preventDefault()}>
                  <label htmlFor="chat-msg" className="sr-only">Message</label>
                  <Input id="chat-msg" placeholder="Type a question" />
                  <Button type="submit" size="icon" variant="accent" aria-label="Send"><Send /></Button>
                </form>
                <p className="text-[11px] text-muted-foreground">Runs on Qualified (already licensed). Hands off to a person when the question gets specific.</p>
              </div>
            )}
            <p className="text-xs text-muted-foreground">Already a client? <a href="#" className="text-foreground underline underline-offset-4">Go to support</a> instead.</p>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
