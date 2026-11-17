import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowUp, Sparkles } from 'lucide-react'
import { answerFor, promptLabel, suggestionsFor, type Answer } from '@/data/assistant'
import type { DialState, TourKey } from '@/data/dial'
import { cn } from '@/lib/utils'

// The assistant, played out on the Mobile stage beside the phone. It presses a suggested question by itself, types it
// into the box, sends it, and types the answer back, so the interaction is visible without anyone clicking.
// Chips stay live afterwards: pressing one runs the same sequence. Answers are the scripted ones in data/assistant.ts.

interface Msg {
  who: 'you' | 'ai'
  text: string
  answer?: Answer
}

// The business case flow needs the full assistant, so the demo sticks to quick questions.
const quick = (dial: DialState) => suggestionsFor(dial).filter((id) => id !== 'brief')

export function ChatDemo({
  dial,
  reduced,
  onTour,
  onBook,
  className,
  style,
}: {
  dial: DialState
  reduced: boolean
  onTour: (t: TourKey) => void
  onBook: () => void
  className?: string
  style?: CSSProperties
}) {
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [draft, setDraft] = useState('')
  const [pressed, setPressed] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [thinking, setThinking] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [chips, setChips] = useState<string[]>(() => quick(dial).slice(0, 3))
  const run = useRef(0)
  const scroller = useRef<HTMLDivElement>(null)
  const wait = useCallback((ms: number) => new Promise<void>((r) => window.setTimeout(r, reduced ? 0 : ms)), [reduced])

  const ask = useCallback(
    async (id: string, auto = false) => {
      const me = ++run.current
      const alive = () => run.current === me
      setPlaying(true)
      setPressed(id)
      await wait(auto ? 900 : 250)
      if (!alive()) return
      const q = promptLabel(id, dial)
      for (let i = 1; i <= q.length; i++) {
        setDraft(q.slice(0, i))
        await wait(26)
        if (!alive()) return
      }
      await wait(450)
      if (!alive()) return
      setPressed(null)
      setSending(true)
      await wait(240)
      if (!alive()) return
      setSending(false)
      setChips([])
      setMsgs((m) => [...m, { who: 'you', text: q }])
      setDraft('')
      setThinking(true)
      await wait(1000)
      if (!alive()) return
      setThinking(false)
      const ans = answerFor(id, dial)
      const full = ans.text.join('\n\n')
      setMsgs((m) => [...m, { who: 'ai', text: '' }])
      for (let i = 2; i < full.length + 2; i += 2) {
        const t = full.slice(0, i)
        setMsgs((m) => m.map((x, k) => (k === m.length - 1 ? { ...x, text: t } : x)))
        await wait(16)
        if (!alive()) return
      }
      setMsgs((m) => m.map((x, k) => (k === m.length - 1 ? { ...x, text: full, answer: ans } : x)))
      setChips((ans.next ?? []).filter((n) => n !== 'brief').slice(0, 3))
      setPlaying(false)
    },
    [dial, wait],
  )

  // Start on its own as soon as it appears.
  useEffect(() => {
    const first = quick(dial)[0]
    if (first) void ask(first, true)
    return () => {
      run.current++
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight })
  }, [msgs, thinking])

  return (
    <div
      role="region"
      aria-label="Envestnet assistant, sample conversation"
      style={style}
      className={cn('dark flex flex-col overflow-hidden rounded-2xl border border-white/15 bg-card text-foreground shadow-2xl shadow-black/50', className)}
    >
      <header className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
        <Sparkles className="size-4 text-accent" />
        <span className="text-sm font-medium">Envestnet assistant</span>
        <span className="rounded-md border border-warn/40 px-1.5 py-0.5 font-mono text-[9px] tracking-wide text-warn uppercase">Sample answers</span>
      </header>

      <div ref={scroller} onWheel={(e) => e.stopPropagation()} className="min-h-[9rem] flex-1 space-y-3 overflow-y-auto px-4 py-4 text-sm">
        {msgs.length === 0 && !thinking && <p className="text-muted-foreground">Ask about the platform.</p>}
        {msgs.map((m, i) =>
          m.who === 'you' ? (
            <p key={i} className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-accent px-3.5 py-2 text-accent-foreground">
              {m.text}
            </p>
          ) : (
            <div key={i} className="space-y-3">
              <p className="leading-relaxed whitespace-pre-line text-foreground/90">{m.text}</p>
              {m.answer && (m.answer.tours?.length || m.answer.book) && (
                <div className="flex flex-wrap gap-2">
                  {m.answer.tours?.map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => onTour(t.key)}
                      className="rounded-lg border border-cta/40 bg-cta/10 px-3 py-1.5 text-left text-xs font-medium text-cta transition-colors hover:bg-cta/15"
                    >
                      Watch: {t.label}
                    </button>
                  ))}
                  {m.answer.book && (
                    <button type="button" onClick={onBook} className="rounded-lg bg-cta px-3 py-1.5 text-xs font-medium text-cta-foreground transition-colors hover:bg-cta/90">
                      Schedule a demo
                    </button>
                  )}
                </div>
              )}
            </div>
          ),
        )}
        {thinking && (
          <div className="flex gap-1 py-1" aria-label="Typing">
            {[0, 1, 2].map((d) => (
              <span key={d} className="size-1.5 animate-pulse rounded-full bg-muted-foreground" style={{ animationDelay: `${d * 160}ms` }} />
            ))}
          </div>
        )}
      </div>

      <div className="space-y-2.5 border-t border-white/10 p-3">
        {chips.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {chips.map((id) => (
              <button
                key={id}
                type="button"
                disabled={playing && pressed !== id}
                onClick={() => !playing && void ask(id)}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-left text-xs transition-colors disabled:opacity-40',
                  pressed === id ? 'border-cta bg-cta/15 text-cta' : 'text-foreground/90 hover:border-cta/60 hover:text-cta',
                )}
              >
                {promptLabel(id, dial)}
              </button>
            ))}
          </div>
        )}
        <div className="flex items-center gap-2 rounded-xl border bg-background/60 py-1.5 pr-1.5 pl-3">
          <Sparkles className="size-4 shrink-0 text-accent" />
          <div className="min-h-5 min-w-0 flex-1 text-sm">
            {draft ? (
              <>
                {draft}
                <span className="ml-px inline-block h-4 w-px translate-y-0.5 animate-pulse bg-foreground" />
              </>
            ) : (
              <span className="text-muted-foreground">{msgs.length ? 'Ask a follow-up' : 'Ask about the platform'}</span>
            )}
          </div>
          <span className={cn('grid size-8 shrink-0 place-items-center rounded-lg bg-cta text-cta-foreground transition-all', !draft && 'opacity-40', sending && 'scale-90')}>
            <ArrowUp className="size-4" />
          </span>
        </div>
      </div>
    </div>
  )
}
