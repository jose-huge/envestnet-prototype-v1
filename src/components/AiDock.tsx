import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUp, ArrowUpRight, CalendarClock, Minus, Play, Sparkles, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { STOPS, type DialState, type Resolved, type TourKey } from '@/data/dial'
import { answerFor, matchQuestion, promptLabel, suggestionsFor, type Answer } from '@/data/assistant'
import { gsap, usePrefersReducedMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

type Msg = { role: 'user'; text: string } | { role: 'ai'; answer: Answer }

// Once the hero Dial scrolls away, the dock becomes an AI assistant: a question field with suggested prompts
// tailored to the Dial answer. Asking opens a short conversation with scripted, sourced answers (prototype only).
export function AiDock({ visible, dial, onTour, onBook }: { visible: boolean; dial: DialState; resolved: Resolved; onTour: (t: TourKey) => void; onBook: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const reduced = usePrefersReducedMotion()
  const [open, setOpen] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [thinking, setThinking] = useState(false)
  const [draft, setDraft] = useState('')

  useLayoutEffect(() => {
    const show = visible || open
    gsap.to(ref.current, { y: show ? 0 : 140, opacity: show ? 1 : 0, duration: 0.5, ease: show ? 'power3.out' : 'power2.in' })
  }, [visible, open])

  // Keep the newest message in view.
  useEffect(() => {
    const el = scroller.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduced ? 'auto' : 'smooth' })
  }, [msgs, thinking, reduced])

  useEffect(() => {
    if (!open) return
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('keydown', esc)
    return () => document.removeEventListener('keydown', esc)
  }, [open])

  const ask = (id: string, typed?: string) => {
    const answer = answerFor(id, dial)
    setOpen(true)
    setMsgs((m) => [...m, { role: 'user', text: typed ?? answer.q }])
    setThinking(true)
    window.setTimeout(() => {
      setThinking(false)
      setMsgs((m) => [...m, { role: 'ai', answer }])
    }, reduced ? 0 : 850)
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const q = draft.trim()
    if (!q) return
    setDraft('')
    ask(matchQuestion(q), q)
  }

  const suggestions = suggestionsFor(dial)
  const context = `${dial.role === 'leader' ? 'Firm leader' : 'Advisor'} · ${STOPS[dial.stop].tick}`
  const last = msgs[msgs.length - 1]
  const followUps = last?.role === 'ai' && !thinking ? last.answer.next ?? [] : []

  return (
    <div
      ref={ref}
      aria-hidden={!(visible || open)}
      className={cn('dark fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 text-foreground sm:px-4', !(visible || open) && 'pointer-events-none')}
      style={{ opacity: 0, transform: 'translateY(140px)' }}
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-white/10 bg-card/95 shadow-2xl shadow-black/40 backdrop-blur-xl">
        {/* Conversation */}
        {open && (
          <div>
            <div className="flex items-center gap-2 border-b px-4 py-2.5">
              <Sparkles className="size-4 text-accent" />
              <p className="text-sm font-medium">Envestnet assistant</p>
              <Badge variant="warn" className="ml-1 font-mono text-[10px] uppercase">Sample answers</Badge>
              <span className="ml-auto flex items-center gap-1">
                <button type="button" aria-label="Minimize" onClick={() => setOpen(false)} className="grid size-7 place-items-center rounded-md text-muted-foreground hover:text-foreground"><Minus className="size-4" /></button>
                <button type="button" aria-label="Clear conversation" onClick={() => { setOpen(false); setMsgs([]) }} className="grid size-7 place-items-center rounded-md text-muted-foreground hover:text-foreground"><X className="size-4" /></button>
              </span>
            </div>
            <div ref={scroller} className="flex max-h-[min(58vh,520px)] flex-col gap-4 overflow-y-auto px-4 py-4" aria-live="polite">
              {msgs.map((m, i) =>
                m.role === 'user' ? (
                  <p key={i} className="max-w-[85%] self-end rounded-2xl rounded-br-md bg-accent px-3.5 py-2 text-sm text-accent-foreground">{m.text}</p>
                ) : (
                  <AiMessage key={i} answer={m.answer} animate={i === msgs.length - 1 && !reduced} onTour={onTour} onBook={onBook} />
                ),
              )}
              {thinking && (
                <span className="flex items-center gap-1 self-start rounded-2xl bg-secondary px-3.5 py-3" aria-label="Thinking">
                  {[0, 1, 2].map((d) => <span key={d} className="size-1.5 animate-pulse rounded-full bg-muted-foreground" style={{ animationDelay: `${d * 150}ms` }} />)}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Prompt field + suggestions */}
        <div className={cn('px-3 pt-3 pb-3', open && 'border-t')}>
          <form onSubmit={submit} className="flex items-center gap-2 rounded-xl border bg-background/60 py-1.5 pr-1.5 pl-3 focus-within:border-accent/50">
            <Sparkles className="size-4 shrink-0 text-accent" />
            <label htmlFor="ai-q" className="sr-only">Ask about Envestnet</label>
            <input
              id="ai-q"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onFocus={() => msgs.length > 0 && setOpen(true)}
              placeholder="Ask how Envestnet fits your firm"
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            <button type="submit" aria-label="Ask" disabled={!draft.trim()} className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground transition-opacity disabled:opacity-40">
              <ArrowUp className="size-4" />
            </button>
          </form>
          <div className="mt-2.5 flex items-center gap-2">
            <span className="hidden shrink-0 font-mono text-[10px] tracking-wide text-muted-foreground uppercase sm:inline">{open && followUps.length ? 'Ask next' : `For ${context}`}</span>
            <div className="flex min-w-0 gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {(open && followUps.length ? followUps : suggestions).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => ask(id)}
                  disabled={thinking}
                  className="shrink-0 rounded-full border px-3 py-1.5 text-xs whitespace-nowrap text-foreground/90 transition-colors hover:border-accent/60 hover:text-accent disabled:opacity-50"
                >
                  {promptLabel(id, dial)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// One assistant reply: text types in, then the actions (tour, book) and source appear.
function AiMessage({ answer, animate, onTour, onBook }: { answer: Answer; animate: boolean; onTour: (t: TourKey) => void; onBook: () => void }) {
  const full = answer.text.join('\n\n')
  const [n, setN] = useState(animate ? 0 : full.length)
  useEffect(() => {
    if (n >= full.length) return
    const id = window.setTimeout(() => setN((x) => Math.min(full.length, x + 4)), 16)
    return () => window.clearTimeout(id)
  }, [n, full.length])
  const done = n >= full.length
  const shown = full.slice(0, n).split('\n\n')

  return (
    <div className="flex max-w-[92%] flex-col gap-3 self-start">
      <div className="space-y-2 text-sm leading-relaxed">
        {shown.map((p, i) => <p key={i}>{p}</p>)}
      </div>
      <div className={cn('flex flex-wrap items-center gap-2 transition-opacity duration-300', done ? 'opacity-100' : 'opacity-0')}>
        {answer.tours?.map((t) => (
          <button key={t.key} type="button" onClick={() => onTour(t.key)} className="inline-flex items-center gap-1.5 rounded-lg border border-accent/40 bg-accent/10 px-3 py-1.5 text-xs font-medium text-accent hover:bg-accent/15">
            <Play className="size-3 fill-current" /> Tour: {t.label}
          </button>
        ))}
        {answer.book && (
          <button type="button" onClick={onBook} className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-accent-foreground hover:bg-accent/90">
            <CalendarClock className="size-3.5" /> Book 15 minutes
          </button>
        )}
      </div>
      {answer.source && done && (
        <a href={answer.source.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px] text-muted-foreground underline-offset-4 hover:text-accent hover:underline">
          Source: {answer.source.label} <ArrowUpRight className="size-3" />
        </a>
      )}
    </div>
  )
}
