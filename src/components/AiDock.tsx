import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUp, ArrowUpRight, Check, CalendarClock, Download, FileText, Link2, Play, Plus, Sparkles, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { STOPS, type DialState, type Resolved, type Role, type TourKey } from '@/data/dial'
import { InlineMenu } from '@/components/ForYou'
import { ANSWERS, BRIEF_PROMPT, BRIEF_STEPS, answerFor, buildBrief, matchQuestion, promptLabel, suggestionsFor, type Answer, type Brief, type Stakeholder } from '@/data/assistant'
import { gsap, usePrefersReducedMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

type Msg = { role: 'user'; text: string } | { role: 'ai'; answer: Answer } | { role: 'choices'; step: number } | { role: 'brief'; brief: Brief }

// Once the hero Dial scrolls away, the dock becomes an AI question field with prompts tailored to the Dial answer.
// Desktop: the first answer appears right in the dock; asking again moves the conversation into a side panel
// (the page shifts over to make room). Phones: the conversation opens as a bottom sheet.
// Answers are scripted and sourced (prototype only).
export function AiDock({ visible, dial, setDial, onTour, onBook }: { visible: boolean; dial: DialState; resolved: Resolved; setDial: (n: Partial<DialState>) => void; onTour: (t: TourKey) => void; onBook: () => void }) {
  const dock = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const reduced = usePrefersReducedMotion()
  const [open, setOpen] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [thinking, setThinking] = useState(false)
  const [draft, setDraft] = useState('')
  const [inline, setInline] = useState(false) // desktop: first exchange shown inside the dock
  const [minimized, setMinimized] = useState(false) // dock closed down to a chat bubble
  // Once the conversation reaches the side panel, it stays a panel until the page reloads:
  // closing it minimizes to the bubble, and the bubble reopens the panel (the dock doesn't come back).
  const [panelMode, setPanelMode] = useState(false)
  useEffect(() => { if (open) setPanelMode(true) }, [open])
  const closePanel = () => { setOpen(false); setMinimized(true) }
  const inlineScroller = useRef<HTMLDivElement>(null)
  // Business case: answers to the three questions, and answers the visitor pinned to the brief.
  const [briefAnswers, setBriefAnswers] = useState<string[]>([])
  const [pinned, setPinned] = useState<string[]>([])
  const togglePin = (id: string) => setPinned((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))

  // Collapsed dock: slides up once the hero scrolls away, hides while the panel is open.
  useLayoutEffect(() => {
    const show = (visible || inline) && !open && !minimized && !panelMode
    gsap.to(dock.current, { y: show ? 0 : 140, opacity: show ? 1 : 0, duration: reduced ? 0 : 0.45, ease: show ? 'power3.out' : 'power2.in' })
  }, [visible, open, inline, minimized, panelMode, reduced])

  // Desktop: the page makes room for the panel instead of being covered (see .chat-open in index.css).
  useEffect(() => {
    document.documentElement.classList.toggle('chat-open', open)
    return () => document.documentElement.classList.remove('chat-open')
  }, [open])

  useEffect(() => {
    for (const el of [scroller.current, inlineScroller.current]) el?.scrollTo({ top: el.scrollHeight, behavior: reduced ? 'auto' : 'smooth' })
  }, [msgs, thinking, open, reduced])

  useEffect(() => {
    if (!open && !inline) return
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.querySelector('[role=dialog]')) { if (open) closePanel(); else setInline(false) } }
    document.addEventListener('keydown', esc)
    return () => document.removeEventListener('keydown', esc)
  }, [open, inline])

  const desktop = () => window.matchMedia('(min-width: 1024px)').matches
  const asked = msgs.filter((m) => m.role === 'user').length
  const reply = (msg: Msg, toPanel = false) => {
    setThinking(true)
    window.setTimeout(() => {
      setThinking(false)
      setMsgs((m) => [...m, msg])
      if (toPanel) { setInline(false); setOpen(true) }
    }, reduced ? 0 : 850)
  }
  const ask = (id: string, typed?: string) => {
    // First question on desktop stays in the dock; the next one opens the side panel.
    if (desktop() && asked === 0) setInline(true)
    else { setInline(false); setOpen(true) }
    if (id === 'brief') {
      setBriefAnswers([])
      setMsgs((m) => [...m, { role: 'user', text: typed ?? BRIEF_PROMPT }])
      reply({ role: 'choices', step: 0 })
      return
    }
    const answer = answerFor(id, dial)
    setMsgs((m) => [...m, { role: 'user', text: typed ?? answer.q }])
    reply({ role: 'ai', answer })
  }
  // One of the three business-case questions answered: ask the next one, or build the brief (always in the panel).
  const choose = (step: number, option: string) => {
    const answers = [...briefAnswers.slice(0, step), option]
    setBriefAnswers(answers)
    setMsgs((m) => [...m, { role: 'user', text: option }])
    if (step < BRIEF_STEPS.length - 1) reply({ role: 'choices', step: step + 1 })
    else reply({ role: 'brief', brief: buildBrief(answers, []) }, true)
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const q = draft.trim()
    if (!q) return
    setDraft('')
    ask(matchQuestion(q), q)
  }

  const suggestions = suggestionsFor(dial)
  // "For Advisor · Run": both parts switch the Dial answer, and the suggested prompts follow.
  const contextControl = (prefix: string, up: boolean) => (
    <span className="shrink-0 font-mono text-[10px] tracking-wide whitespace-nowrap text-muted-foreground uppercase">
      {prefix}{' '}
      <InlineMenu
        up={up}
        label={dial.role === 'leader' ? 'Firm leader' : 'Advisor'}
        ariaLabel="Change who you are"
        value={dial.role}
        options={[{ value: 'advisor', label: 'Advisor' }, { value: 'leader', label: 'Firm leader' }]}
        onSelect={(v) => setDial({ role: v as Role })}
      />
      {' · '}
      <InlineMenu
        up={up}
        label={STOPS[dial.stop].tick}
        ariaLabel="Change how much you run yourself"
        value={String(dial.stop)}
        options={STOPS.map((st, i) => ({ value: String(i), label: `${st.tick}: ${st.label}` }))}
        onSelect={(v) => setDial({ stop: Number(v) })}
      />
    </span>
  )
  const last = msgs[msgs.length - 1]
  const followUps = thinking || !last ? [] : last.role === 'ai' ? last.answer.next ?? [] : last.role === 'brief' ? ['switch', 'pricing'] : []
  const pinnedAnswers = pinned.map((id) => answerFor(id, dial))

  const thread = (
    <>
      {msgs.map((m, i) =>
        m.role === 'user' ? (
          <p key={i} className="max-w-[85%] self-end rounded-2xl rounded-br-md bg-accent px-3.5 py-2 text-sm text-accent-foreground">{m.text}</p>
        ) : m.role === 'ai' ? (
          <AiMessage
            key={i}
            answer={m.answer}
            animate={i === msgs.length - 1 && !reduced}
            onTour={onTour}
            onBook={onBook}
            pinned={pinned.includes(m.answer.id)}
            onPin={m.answer.id in ANSWERS && m.answer.id !== 'fallback' && m.answer.id !== 'pricing' ? () => togglePin(m.answer.id) : undefined}
          />
        ) : m.role === 'choices' ? (
          <div key={i} className="flex max-w-[94%] flex-col gap-2.5 self-start">
            <p className="text-sm leading-relaxed">{BRIEF_STEPS[m.step].q}</p>
            <div className="flex flex-wrap gap-2">
              {BRIEF_STEPS[m.step].options.map((o) => {
                const chosen = briefAnswers[m.step] === o
                const active = i === msgs.length - 1 && !thinking
                return (
                  <button
                    key={o}
                    type="button"
                    disabled={!active}
                    onClick={() => choose(m.step, o)}
                    className={cn('rounded-full border px-3 py-1.5 text-xs transition-colors', chosen ? 'border-accent bg-accent/15 text-accent' : 'text-foreground/90 hover:border-accent/60 hover:text-accent', !active && !chosen && 'opacity-40')}
                  >
                    {o}
                  </button>
                )
              })}
            </div>
          </div>
        ) : (
          <BriefCard key={i} brief={m.brief} research={pinnedAnswers} onBook={onBook} />
        ),
      )}
      {thinking && (
        <span className="flex items-center gap-1 self-start rounded-2xl bg-secondary px-3.5 py-3" aria-label="Thinking">
          {[0, 1, 2].map((d) => <span key={d} className="size-1.5 animate-pulse rounded-full bg-muted-foreground" style={{ animationDelay: `${d * 150}ms` }} />)}
        </span>
      )}
    </>
  )

  const composer = (inPanel: boolean) => (
    <div className="px-3 pt-3 pb-3">
      <form onSubmit={submit} className="flex items-center gap-2 rounded-xl border bg-background/60 py-1.5 pr-1.5 pl-3 focus-within:border-accent/50">
        <Sparkles className="size-4 shrink-0 text-accent" />
        <label htmlFor={inPanel ? 'ai-q-panel' : 'ai-q'} className="sr-only">Ask about Envestnet</label>
        <input
          id={inPanel ? 'ai-q-panel' : 'ai-q'}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onFocus={() => !inPanel && msgs.length > 0 && !inline && (desktop() ? setInline(true) : setOpen(true))}
          placeholder={inPanel ? 'Ask a follow-up' : 'Ask how Envestnet fits your firm'}
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        <button type="submit" aria-label="Ask" disabled={!draft.trim()} className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground transition-opacity disabled:opacity-40">
          <ArrowUp className="size-4" />
        </button>
      </form>
      <div className={cn('mt-2.5 flex gap-2', inPanel ? 'flex-col' : 'items-center')}>
        {inPanel ? (
          <span className="shrink-0 font-mono text-[10px] tracking-wide text-muted-foreground uppercase">{followUps.length ? 'Ask next' : 'Suggested'}</span>
        ) : (
          <span className="hidden sm:inline">{contextControl('For', true)}</span>
        )}
        <div className={cn('flex min-w-0 gap-2', inPanel ? 'flex-wrap' : 'overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden')}>
          {((inPanel || inline) && followUps.length ? followUps : suggestions).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => ask(id)}
              disabled={thinking}
              className="shrink-0 rounded-full border px-3 py-1.5 text-left text-xs text-foreground/90 transition-colors hover:border-accent/60 hover:text-accent disabled:opacity-50"
            >
              {promptLabel(id, dial)}
            </button>
          ))}
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Collapsed dock */}
      <div
        ref={dock}
        aria-hidden={!(visible || inline) || open || minimized || panelMode}
        className={cn('dark fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 text-foreground sm:px-4', (!(visible || inline) || open || minimized || panelMode) && 'pointer-events-none')}
        style={{ opacity: 0, transform: 'translateY(140px)' }}
      >
        <div className="group relative w-full max-w-2xl rounded-2xl border border-white/10 bg-card/95 shadow-2xl shadow-black/40 backdrop-blur-xl">
          {/* Close on hover: a solid circle floating above the dock's top-right corner. The wrapper's bottom padding
              bridges the gap so moving the pointer up to the button keeps it visible. Minimizes to a chat bubble. */}
          <div className="pointer-events-none absolute right-0 bottom-full z-10 pb-2 opacity-0 transition-opacity duration-200 group-hover:pointer-events-auto group-hover:opacity-100 focus-within:pointer-events-auto focus-within:opacity-100 [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:opacity-100">
            <button
              type="button"
              aria-label="Minimize assistant"
              onClick={() => { setInline(false); setMinimized(true) }}
              className="grid size-6 place-items-center rounded-full bg-[#0a1e2d] text-white shadow-md shadow-black/25 transition-transform hover:scale-110 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <X className="size-3.5" strokeWidth={2.75} />
            </button>
          </div>
          {inline ? (
            <div className="border-b">
              <div className="flex items-center gap-2 px-4 py-2.5">
                <Sparkles className="size-4 text-accent" />
                <p className="text-sm font-medium">Envestnet assistant</p>
                <Badge variant="warn" className="ml-1 font-mono text-[10px] uppercase">Sample answers</Badge>
                <span className="ml-auto flex items-center gap-1">
                  <button type="button" onClick={() => { setInline(false); setOpen(true) }} className="rounded-md px-2 py-1 text-xs text-muted-foreground hover:text-foreground">Open in panel</button>
                  <button type="button" aria-label="Collapse" onClick={() => setInline(false)} className="grid size-7 place-items-center rounded-md text-muted-foreground hover:text-foreground"><X className="size-4" /></button>
                </span>
              </div>
              <div ref={inlineScroller} className="flex max-h-[min(46vh,420px)] flex-col gap-4 overflow-y-auto px-4 pb-4" aria-live="polite">
                {thread}
              </div>
            </div>
          ) : (
            msgs.length > 0 && (
              <button type="button" onClick={() => (desktop() ? setInline(true) : setOpen(true))} className="flex w-full items-center gap-2 border-b px-4 py-2 text-left text-xs text-muted-foreground hover:text-foreground">
                <Sparkles className="size-3.5 text-accent" /> Continue your conversation · {asked} {asked === 1 ? 'question' : 'questions'}
              </button>
            )
          )}
          {composer(false)}
        </div>
      </div>

      {/* Minimized: a standard chat bubble in the corner */}
      <button
        type="button"
        aria-label={msgs.length ? 'Open the assistant, conversation in progress' : 'Ask Envestnet'}
        onClick={() => { setMinimized(false); if (panelMode) setOpen(true) }}
        className={cn(
          'dark fixed right-5 bottom-5 z-40 grid size-14 place-items-center rounded-full border border-white/15 bg-card text-accent shadow-2xl shadow-black/40',
          !reduced && 'transition-[transform,opacity] duration-300',
          minimized && !open ? 'scale-100 opacity-100' : 'pointer-events-none scale-75 opacity-0',
        )}
      >
        <Sparkles className="size-6" />
        {msgs.length > 0 && <span className="absolute top-1 right-1 size-3 rounded-full border-2 border-card bg-accent" />}
      </button>

      {/* Conversation: right-hand panel on desktop, bottom sheet on phones */}
      <aside
        aria-label="Envestnet assistant"
        aria-hidden={!open}
        className={cn(
          'dark fixed z-[45] flex flex-col border-white/10 bg-card text-foreground shadow-2xl shadow-black/40',
          'inset-x-0 bottom-0 h-[78svh] rounded-t-2xl border-t',
          'lg:inset-x-auto lg:top-0 lg:right-0 lg:h-auto lg:w-[var(--chat-w)] lg:rounded-none lg:border-t-0 lg:border-l',
          !reduced && 'transition-transform duration-500 ease-[cubic-bezier(0.65,0,0.2,1)]',
          open ? 'translate-x-0 translate-y-0' : 'pointer-events-none translate-y-full lg:translate-x-full lg:translate-y-0',
        )}
      >
        <button type="button" aria-label="Close assistant" onClick={closePanel} className="mx-auto mt-2 h-1.5 w-12 shrink-0 rounded-full bg-foreground/20 lg:hidden" />
        <div className="flex shrink-0 items-center gap-2 border-b px-4 py-3">
          <Sparkles className="size-4 text-accent" />
          <p className="text-sm font-medium">Envestnet assistant</p>
          <Badge variant="warn" className="ml-1 font-mono text-[10px] uppercase">Sample answers</Badge>
          <span className="ml-auto flex items-center gap-1">
            <button type="button" onClick={() => { setMsgs([]); setInline(false) }} className="rounded-md px-2 py-1 text-xs text-muted-foreground hover:text-foreground">Clear</button>
            <button type="button" aria-label="Close assistant" onClick={closePanel} className="grid size-7 place-items-center rounded-md text-muted-foreground hover:text-foreground"><X className="size-4" /></button>
          </span>
        </div>
        <div className="relative z-10 shrink-0 border-b px-4 py-2">{contextControl('Tailored to', false)}</div>
        <div ref={scroller} className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-4" aria-live="polite">
          {msgs.length === 0 && <p className="text-sm text-muted-foreground">Ask how Envestnet fits your firm, or pick a question below.</p>}
          {open && thread}
        </div>
        <div className="shrink-0 border-t">{composer(true)}</div>
      </aside>
    </>
  )
}

// One assistant reply: text types in, then the actions (tour, book) and source appear.
function AiMessage({ answer, animate, onTour, onBook, pinned, onPin }: { answer: Answer; animate: boolean; onTour: (t: TourKey) => void; onBook: () => void; pinned: boolean; onPin?: () => void }) {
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
    <div className="flex max-w-[94%] flex-col gap-3 self-start">
      <div className="space-y-2 text-sm leading-relaxed">
        {shown.map((p, i) => <p key={i}>{p}</p>)}
      </div>
      <div className={cn('flex flex-wrap items-center gap-2 transition-opacity duration-300', done ? 'opacity-100' : 'opacity-0')}>
        {answer.tours?.map((t) => (
          <button key={t.key} type="button" onClick={() => onTour(t.key)} className="inline-flex items-center gap-1.5 rounded-lg border border-accent/40 bg-accent/10 px-3 py-1.5 text-left text-xs font-medium text-accent hover:bg-accent/15">
            <Play className="size-3 shrink-0 fill-current" /> Tour: {t.label}
          </button>
        ))}
        {answer.book && (
          <button type="button" onClick={onBook} className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-accent-foreground hover:bg-accent/90">
            <CalendarClock className="size-3.5" /> Schedule a demo
          </button>
        )}
        {onPin && (
          <button type="button" onClick={onPin} aria-pressed={pinned} className={cn('inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs transition-colors', pinned ? 'text-accent' : 'text-muted-foreground hover:text-foreground')}>
            {pinned ? <Check className="size-3.5" /> : <Plus className="size-3.5" />} {pinned ? 'Added to brief' : 'Add to brief'}
          </button>
        )}
      </div>
      {answer.source && done && (
        <a href={answer.source.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px] text-muted-foreground underline-offset-4 hover:text-accent hover:underline">
          Source: {answer.source.label} <ArrowUpRight className="size-3 shrink-0" />
        </a>
      )}
    </div>
  )
}

// The evaluation brief: a one-page summary for leadership, with a tab per stakeholder.
const TABS: Stakeholder[] = ['Summary', 'CEO', 'COO', 'CTO', 'Compliance']
function BriefCard({ brief, research, onBook }: { brief: Brief; research: Answer[]; onBook: () => void }) {
  const [tab, setTab] = useState<Stakeholder>('Summary')
  const [note, setNote] = useState<string | null>(null)
  const flash = (t: string) => { setNote(t); window.setTimeout(() => setNote(null), 2200) }
  const label = 'font-mono text-[10px] tracking-wide text-muted-foreground uppercase'

  return (
    <div className="shrink-0 self-stretch overflow-hidden rounded-xl border border-accent/30 bg-background/40">
      <div className="border-b px-4 py-3">
        <p className="flex items-center gap-2 text-sm font-semibold"><FileText className="size-4 text-accent" />Evaluation brief</p>
        <p className="mt-1 text-xs text-muted-foreground">{brief.firm} · {brief.stack} · Priority: {brief.priority}</p>
      </div>
      <div role="tablist" aria-label="Brief for" className="flex gap-1 overflow-x-auto border-b px-3 py-2 [scrollbar-width:none]">
        {TABS.map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={cn('shrink-0 rounded-md px-2.5 py-1 text-xs transition-colors', tab === t ? 'bg-accent/15 font-medium text-accent' : 'text-muted-foreground hover:text-foreground')}>
            {t === 'Summary' ? t : `For the ${t}`}
          </button>
        ))}
      </div>
      <div className="space-y-4 px-4 py-4 text-sm leading-relaxed" role="tabpanel">
        {tab === 'Summary' ? (
          <>
            <p>{brief.summary}</p>
            <div>
              <p className={label}>How it fits: {brief.priority.toLowerCase()}</p>
              <ul className="mt-2 space-y-2">
                {brief.fit.map((f) => (
                  <li key={f.need}><span className="font-medium">{f.need}.</span> <span className="text-muted-foreground">{f.how}</span></li>
                ))}
              </ul>
            </div>
            <div>
              <p className={label}>Time back</p>
              <p className="mt-1 text-muted-foreground">{brief.savings}</p>
            </div>
            <div>
              <p className={label}>Proposed switching plan</p>
              <ol className="mt-2 list-decimal space-y-1 pl-4 text-muted-foreground">{brief.switching.map((s) => <li key={s}>{s}</li>)}</ol>
            </div>
            {research.length > 0 && (
              <div>
                <p className={label}>From your research</p>
                <ul className="mt-2 space-y-2">{research.map((r) => <li key={r.id}><span className="font-medium">{r.q}</span> <span className="text-muted-foreground">{r.text[0]}</span></li>)}</ul>
              </div>
            )}
            <div>
              <p className={label}>Questions for the demo</p>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-muted-foreground">{brief.questions.map((q) => <li key={q}>{q}</li>)}</ul>
            </div>
          </>
        ) : (
          <ul className="list-disc space-y-2 pl-4">{brief.stakeholders[tab].map((b) => <li key={b}>{b}</li>)}</ul>
        )}
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          {brief.sources.map((s) => (
            <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px] text-muted-foreground underline-offset-4 hover:text-accent hover:underline">
              {s.label} <ArrowUpRight className="size-3 shrink-0" />
            </a>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t px-4 py-3">
        <button type="button" onClick={onBook} className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-medium text-accent-foreground hover:bg-accent/90">
          <CalendarClock className="size-3.5" /> Schedule a demo with your team
        </button>
        <button type="button" onClick={() => { navigator.clipboard?.writeText(window.location.href).catch(() => {}); flash('Share link copied') }} className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs hover:border-accent/60 hover:text-accent">
          <Link2 className="size-3.5" /> Copy share link
        </button>
        <button type="button" onClick={() => flash('PDF ready (prototype)')} className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs hover:border-accent/60 hover:text-accent">
          <Download className="size-3.5" /> Download PDF
        </button>
        {note && <span className="text-xs text-accent" role="status">{note}</span>}
      </div>
    </div>
  )
}
