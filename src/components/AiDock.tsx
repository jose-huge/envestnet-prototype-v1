import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowUp, ArrowUpRight, Check, Copy, Lock, PanelLeftClose, PanelLeftOpen, Play, Plus, Sparkles, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { BriefCanvas } from '@/components/BriefCanvas'
import type { DialState, Resolved, TourKey } from '@/data/dial'
import { SECTION_PROMPTS, BRIEF_ADDONS, BRIEF_PROMPT, BRIEF_STEPS, answerFor, matchQuestion, promptLabel, suggestionsFor, type Answer } from '@/data/assistant'
import { gsap, usePrefersReducedMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

type Msg = { role: 'user'; text: string } | { role: 'ai'; answer: Answer } | { role: 'choices'; step: number } | { role: 'build'; answers: string[] } | { role: 'share'; answers: string[] }

// Once the hero Dial scrolls away, the dock becomes an AI question field with prompts tailored to the Dial answer.
// Desktop: the first question opens a side panel (the page shifts over to make room). Phones: a bottom sheet.
// "Build a business case" also opens a canvas where the document fills in as the questions are answered.
// Answers are scripted and sourced (prototype only).
export function AiDock({ visible, autoMinimize = false, dial, resolved, onTour, onBook }: { visible: boolean; autoMinimize?: boolean; dial: DialState; resolved: Resolved; setDial: (n: Partial<DialState>) => void; onTour: (t: TourKey) => void; onBook: () => void }) {
  const dock = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const reduced = usePrefersReducedMotion()
  // The panel is hidden one way below 1024px (pushed down) and another above (pushed right). Without this, crossing the
  // breakpoint animates between the two and the hidden panel sweeps diagonally across the screen. For a moment after
  // the breakpoint changes, the panel's slide is off, so it jumps; opening and closing still slide.
  const [bpJump, setBpJump] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    let t = 0
    const on = () => {
      setBpJump(true)
      window.clearTimeout(t)
      t = window.setTimeout(() => setBpJump(false), 600)
    }
    mq.addEventListener('change', on)
    return () => { mq.removeEventListener('change', on); window.clearTimeout(t) }
  }, [])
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
  const closePanel = () => { setOpen(false); setMinimized(true); setCanvas(false) }
  // The page can fold the dock down to the bubble (and bring it back) as the visitor scrolls past where it was introduced.
  const autoMinimized = useRef(false)
  useEffect(() => {
    if (autoMinimize) {
      autoMinimized.current = true
      setInline(false)
      setMinimized(true)
    } else if (autoMinimized.current) {
      autoMinimized.current = false
      setMinimized(false)
    }
  }, [autoMinimize])
  const inlineScroller = useRef<HTMLDivElement>(null)
  // The section in the middle of the screen: suggested prompts and the placeholder follow it.
  const [section, setSection] = useState('top')
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>('main > section[id]')]
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setSection(e.target.id) }),
      { rootMargin: '-50% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  // Business case: answers to the three questions, add-ons picked, and the canvas that shows the document filling in.
  const [briefAnswers, setBriefAnswers] = useState<string[]>([])
  const [addons, setAddons] = useState<string[]>([])
  const [canvas, setCanvas] = useState(false) // desktop: document over the page area, left of the panel
  const [view, setView] = useState<'chat' | 'brief'>('chat') // phones: the sheet switches between chat and the document
  const [briefFresh, setBriefFresh] = useState(false) // phones: dot on the Brief tab when a section fills in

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
    // Any question (typed or a prompt) opens the side panel right away.
    setInline(false)
    setOpen(true)
    if (id === 'brief') {
      setBriefAnswers([])
      setAddons([])
      setCanvas(true)
      setView('chat')
      setMsgs((m) => [...m, { role: 'user', text: typed ?? BRIEF_PROMPT }])
      reply({ role: 'choices', step: 0 })
      return
    }
    const answer = answerFor(id, dial)
    setMsgs((m) => [...m, { role: 'user', text: typed ?? answer.q }])
    reply({ role: 'ai', answer })
  }
  // Other parts of the page can start a conversation (e.g. "Build your brief" in The first 90 days): window event 'assistant:ask'.
  const askRef = useRef(ask)
  askRef.current = ask
  useEffect(() => {
    const on = (e: Event) => askRef.current((e as CustomEvent<string>).detail)
    window.addEventListener('assistant:ask', on)
    return () => window.removeEventListener('assistant:ask', on)
  }, [])
  // One of the three business-case questions answered: ask the next one, or build the brief (always in the panel).
  const choose = (step: number, option: string) => {
    const answers = [...briefAnswers.slice(0, step), option]
    setBriefAnswers(answers)
    if (view === 'chat') setBriefFresh(true)
    setMsgs((m) => [...m, { role: 'user', text: option }])
    if (step < BRIEF_STEPS.length - 1) reply({ role: 'choices', step: step + 1 })
    else reply({ role: 'build', answers }, true)
  }
  // "Build your case": confirm the add-ons, then move to the share step.
  const confirmBuild = (answers: string[], added: string[]) => {
    setMsgs((m) => [...m, { role: 'user', text: added.length ? `Add ${added.map((a) => a.toLowerCase()).join(', ')}` : 'Keep it as is' }])
    reply({ role: 'share', answers })
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const q = draft.trim()
    if (!q) return
    setDraft('')
    ask(matchQuestion(q), q)
  }

  const here = SECTION_PROMPTS[section]
  const suggestions = here ? here.ids : suggestionsFor(dial)
  const last = msgs[msgs.length - 1]
  // From the second answer on, "Build a business case" leads the Ask next prompts, so the case is three steps away.
  const briefStarted = msgs.some((m) => m.role === 'choices')
  // The canvas shows from the moment the case is asked for, before the first question lands.
  const briefOn = briefStarted || canvas
  const nextFor = (a: Answer) => (asked >= 2 && !briefStarted ? ['brief', ...(a.next ?? []).filter((x) => x !== 'brief')].slice(0, 2) : a.next ?? [])
  const followUps = thinking || !last ? [] : last.role === 'ai' ? nextFor(last.answer) : last.role === 'share' ? ['switch', 'pricing'] : []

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
                    className={cn('rounded-full border px-3 py-1.5 text-xs transition-colors', chosen ? 'border-cta bg-cta/15 text-cta' : 'text-foreground/90 hover:border-cta/60 hover:text-cta', !active && !chosen && 'opacity-40')}
                  >
                    {o}
                  </button>
                )
              })}
            </div>
          </div>
        ) : (
          m.role === 'build' ? (
            <BuildStep key={i} answers={m.answers} active={i === msgs.length - 1 && !thinking} added={addons} onToggle={(o) => { setAddons((a) => (a.includes(o) ? a.filter((x) => x !== o) : [...a, o])); if (view === 'chat') setBriefFresh(true) }} onConfirm={(added) => confirmBuild(m.answers, added)} />
          ) : (
            <ShareStep key={i} answers={m.answers} onBook={onBook} />
          )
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
      <form onSubmit={submit} className="flex items-center gap-2 rounded-xl border bg-background/60 py-1.5 pr-1.5 pl-3 focus-within:border-cta/50">
        <Sparkles className="size-4 shrink-0 text-accent" />
        <label htmlFor={inPanel ? 'ai-q-panel' : 'ai-q'} className="sr-only">Ask about Envestnet</label>
        <input
          id={inPanel ? 'ai-q-panel' : 'ai-q'}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onFocus={() => !inPanel && msgs.length > 0 && setOpen(true)}
          placeholder={inPanel ? 'Ask a follow-up' : here ? `Ask about ${here.topic}` : 'Ask how Envestnet fits your firm'}
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        <button type="submit" aria-label="Ask" disabled={!draft.trim()} className="grid size-8 shrink-0 place-items-center rounded-lg bg-cta text-cta-foreground transition-opacity disabled:opacity-40">
          <ArrowUp className="size-4" />
        </button>
      </form>
      <div className={cn('mt-2.5 flex gap-2', inPanel ? 'flex-col' : 'items-center')}>
        {inPanel && (
          <span className="shrink-0 font-mono text-sm tracking-wide text-muted-foreground uppercase">{followUps.length ? 'Ask next' : 'Suggested'}</span>
        )}
        <div className={cn('flex min-w-0 gap-2', inPanel ? 'flex-wrap' : 'overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden')}>
          {((inPanel || inline) && followUps.length ? followUps : suggestions).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => ask(id)}
              disabled={thinking}
              className="shrink-0 rounded-full border px-3 py-1.5 text-left text-xs text-foreground/90 transition-colors hover:border-cta/60 hover:text-cta disabled:opacity-50"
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
              className="grid size-6 place-items-center rounded-full bg-[#1d242b] text-white shadow-md shadow-black/25 transition-transform hover:scale-110 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <X className="size-3.5" strokeWidth={2.75} />
            </button>
          </div>
          {inline ? (
            <div className="border-b">
              <div className="flex items-center gap-2 px-4 py-2.5">
                <Sparkles className="size-4 text-accent" />
                <p className="text-sm font-medium whitespace-nowrap">Envestnet assistant</p>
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
              <button type="button" onClick={() => setOpen(true)} className="flex w-full items-center gap-2 border-b px-4 py-2 text-left text-xs text-muted-foreground hover:text-foreground">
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
          'dark fixed right-5 bottom-5 z-40 grid size-14 place-items-center rounded-full border border-white/15 bg-card text-cta shadow-2xl shadow-black/40',
          !reduced && 'transition-[transform,opacity] duration-300',
          minimized && !open ? 'scale-100 opacity-100' : 'pointer-events-none scale-75 opacity-0',
        )}
      >
        <Sparkles className="size-6" />
        {msgs.length > 0 && <span className="absolute top-1 right-1 size-3 rounded-full border-2 border-card bg-cta" />}
      </button>

      {/* Desktop: the business case document takes over the page area while the chat builds it */}
      <div
        aria-hidden={!(canvas && open)}
        className={cn(
          'fixed inset-y-0 left-0 right-[var(--chat-w)] z-[44] hidden lg:block',
          !reduced && 'transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.65,0,0.2,1)]',
          canvas && open ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0',
        )}
      >
        {briefOn && <BriefCanvas answers={briefAnswers} added={addons} dial={dial} resolved={resolved} onClose={() => setCanvas(false)} />}
      </div>

      {/* Conversation: right-hand panel on desktop, bottom sheet on phones */}
      <aside
        aria-label="Envestnet assistant"
        aria-hidden={!open}
        className={cn(
          'dark fixed z-[45] flex flex-col border-white/10 bg-card text-foreground shadow-2xl shadow-black/40',
          'inset-x-0 bottom-0 h-[78svh] rounded-t-2xl border-t',
          'lg:inset-x-auto lg:top-0 lg:right-0 lg:h-auto lg:w-[var(--chat-w)] lg:rounded-none lg:border-t-0 lg:border-l',
          !reduced && !bpJump && 'transition-transform duration-500 ease-[cubic-bezier(0.65,0,0.2,1)]',
          open ? 'translate-x-0 translate-y-0' : 'pointer-events-none translate-y-full lg:translate-x-full lg:translate-y-0',
        )}
      >
        <button type="button" aria-label="Close assistant" onClick={closePanel} className="mx-auto mt-2 h-1.5 w-12 shrink-0 rounded-full bg-foreground/20 lg:hidden" />
        <div className="flex shrink-0 items-center gap-2 border-b px-4 py-3">
          <Sparkles className="size-4 text-accent" />
          <p className="text-sm font-medium whitespace-nowrap">Envestnet assistant</p>
          <Badge variant="warn" className="ml-1 font-mono text-[10px] uppercase">Sample answers</Badge>
          <span className="ml-auto flex items-center gap-1">
            {briefOn && (
              <button type="button" onClick={() => setCanvas((c) => !c)} aria-label={canvas ? 'Hide business case' : 'Show business case'} title={canvas ? 'Hide business case' : 'Show business case'} className={cn('hidden size-7 place-items-center rounded-md hover:text-foreground lg:grid', canvas ? 'text-cta' : 'text-muted-foreground')}>{canvas ? <PanelLeftClose className="size-4" /> : <PanelLeftOpen className="size-4" />}</button>
            )}
            <button type="button" onClick={() => { setMsgs([]); setInline(false); setBriefAnswers([]); setAddons([]); setCanvas(false); setView('chat') }} className="rounded-md px-2 py-1 text-xs text-muted-foreground hover:text-foreground">Clear</button>
            <button type="button" aria-label="Close assistant" onClick={closePanel} className="grid size-7 place-items-center rounded-md text-muted-foreground hover:text-foreground"><X className="size-4" /></button>
          </span>
        </div>
        {/* Phones: once a business case starts, the sheet switches between the chat and the document */}
        {briefOn && (
          <div className="flex shrink-0 gap-1 border-b p-2 lg:hidden" role="tablist" aria-label="Assistant view">
            {(['chat', 'brief'] as const).map((v) => (
              <button
                key={v}
                type="button"
                role="tab"
                aria-selected={view === v}
                onClick={() => { setView(v); if (v === 'brief') setBriefFresh(false) }}
                className={cn('relative flex-1 rounded-md py-1.5 text-sm transition-colors', view === v ? 'bg-secondary text-foreground' : 'text-muted-foreground')}
              >
                {v === 'chat' ? 'Chat' : 'Business case'}
                {v === 'brief' && briefFresh && view === 'chat' && <span className="absolute top-1.5 right-3 size-2 rounded-full bg-cta" aria-label="Updated" />}
              </button>
            ))}
          </div>
        )}
        {briefOn && view === 'brief' && (
          <div className="flex min-h-0 flex-1 flex-col lg:hidden">
            <BriefCanvas answers={briefAnswers} added={addons} dial={dial} resolved={resolved} embedded />
          </div>
        )}
        <div ref={scroller} className={cn('flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-4', briefOn && view === 'brief' && 'max-lg:hidden')} aria-live="polite">
          {msgs.length === 0 && <p className="text-sm text-muted-foreground">Ask how Envestnet fits your firm, or pick a question below.</p>}
          {open && thread}
        </div>
        <div className={cn('shrink-0 border-t', briefOn && view === 'brief' && 'max-lg:hidden')}>{composer(true)}</div>
      </aside>
    </>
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
    <div className="flex max-w-[94%] flex-col gap-3 self-start">
      <div className="space-y-2 text-sm leading-relaxed">
        {shown.map((p, i) => <p key={i}>{p}</p>)}
      </div>
      <div className={cn('flex flex-wrap items-center gap-2 transition-opacity duration-300', done ? 'opacity-100' : 'opacity-0')}>
        {answer.tours?.map((t) => (
          <button key={t.key} type="button" onClick={() => onTour(t.key)} className="inline-flex items-center gap-1.5 rounded-lg border border-cta/40 bg-cta/10 px-3 py-1.5 text-left text-xs font-medium text-cta hover:bg-cta/15">
            <Play className="size-3 shrink-0 fill-current" /> Tour: {t.label}
          </button>
        ))}
        {answer.book && (
          <button type="button" onClick={onBook} className="inline-flex items-center gap-1.5 rounded-lg bg-cta px-3 py-1.5 text-xs font-medium text-cta-foreground hover:bg-cta/90">
            Schedule a demo
          </button>
        )}

      </div>
      {answer.source && done && (
        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground underline-offset-4 hover:text-accent hover:underline">
          Source: {answer.source.label} <ArrowUpRight className="size-3 shrink-0" />
        </span>
      )}
    </div>
  )
}

// Step 1 after the questions: the brief is put together behind the scenes; the visitor picks what to add.
function BuildStep({ answers, active, added, onToggle, onConfirm }: { answers: string[]; active: boolean; added: string[]; onToggle: (o: string) => void; onConfirm: (added: string[]) => void }) {
  const options = BRIEF_ADDONS
  const toggle = onToggle
  return (
    <div className="flex max-w-[94%] shrink-0 flex-col gap-3 self-start">
      <p className="text-sm leading-relaxed">
        Your evaluation brief is ready: <span className="font-medium">{answers.join(' · ')}</span>. Build your case: add anything else your leadership will ask about.
      </p>
      <ul className="divide-y rounded-lg border">
        {options.map((o) => {
          const on = added.includes(o)
          return (
            <li key={o}>
              <button type="button" disabled={!active} onClick={() => toggle(o)} aria-pressed={on} className="flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm transition-colors hover:bg-white/5 disabled:cursor-default disabled:hover:bg-transparent">
                <span className={cn('grid size-6 shrink-0 place-items-center rounded-md border transition-colors', on ? 'border-cta bg-cta text-cta-foreground' : 'border-white/25')}>{on ? <Check className="size-3.5" /> : <Plus className="size-3.5" />}</span>
                {`Add ${o.toLowerCase()}`}
              </button>
            </li>
          )
        })}
      </ul>
      {active && (
        <button type="button" onClick={() => onConfirm(added)} className="self-start rounded-lg bg-foreground px-3.5 py-2 text-xs font-medium text-background hover:bg-foreground/90">
          Confirm selections
        </button>
      )}
    </div>
  )
}

// Step 2: share it. Publishing shows a secure link to copy; PDF and slides are prototype-only.
function ShareStep({ answers, onBook }: { answers: string[]; onBook: () => void }) {
  const [published, setPublished] = useState(false)
  const [note, setNote] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const slug = answers[0].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  const link = `https://envestnet.com/brief/${slug}-7kq2`
  const btn = 'inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-opacity'
  return (
    <div className="flex max-w-[94%] shrink-0 flex-col gap-3 self-start">
      <Sparkles className="size-5 text-accent" />
      <p className="font-medium">Ready to share your evaluation brief?</p>
      <p className="text-sm leading-relaxed text-muted-foreground">Publish a secure link for your leadership, download it as a PDF, or turn it into presentation-ready slides, so you’re ready for any conversation.</p>
      <div className={cn('flex flex-col items-start gap-2', published && 'opacity-40')}>
        <button type="button" disabled={published} onClick={() => setPublished(true)} className={cn(btn, 'bg-cta text-cta-foreground')}>
          Publish a secure link <Lock className="size-3.5" />
        </button>
        <button type="button" disabled={published} onClick={() => setNote('Your PDF is being prepared (prototype).')} className={cn(btn, 'border border-cta/50 text-foreground')}>Download as PDF</button>
        <button type="button" disabled={published} onClick={() => setNote('Your slides are being prepared (prototype).')} className={cn(btn, 'border border-cta/50 text-foreground')}>Convert to PPT slides</button>
      </div>
      {note && !published && <p className="text-xs text-accent" role="status">{note}</p>}
      {published && (
        <div className="flex flex-col gap-2" role="status">
          <p className="text-sm leading-relaxed text-muted-foreground">Your secure link is ready to share. Anyone with access can view it online or download it as a PDF or slides.</p>
          <div className="flex items-center gap-2">
            <span className="min-w-0 flex-1 truncate rounded-lg border px-3 py-2 font-mono text-xs text-accent">{link}</span>
            <button type="button" aria-label="Copy link" onClick={() => { navigator.clipboard?.writeText(link).catch(() => {}); setCopied(true) }} className="grid size-8 shrink-0 place-items-center rounded-lg border text-muted-foreground hover:text-cta">
              {copied ? <Check className="size-4 text-accent" /> : <Copy className="size-4" />}
            </button>
          </div>
          <button type="button" onClick={onBook} className="mt-1 inline-flex items-center gap-1.5 self-start rounded-lg border px-3 py-1.5 text-xs hover:border-cta/60 hover:text-cta">
            Schedule a demo with your team
          </button>
        </div>
      )}
    </div>
  )
}
