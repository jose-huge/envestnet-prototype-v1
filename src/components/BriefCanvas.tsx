import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUpRight, Check, Clock, FileText, Link2, Presentation, ShieldCheck, X } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { BRIEF_BASE, BRIEF_STEPS, FIRM_FIT, PRIORITY_FIT, STACK_FIT } from '@/data/assistant'
import { STORIES } from '@/data/content'
import { NODES, type DialState, type Resolved } from '@/data/dial'
import { cn } from '@/lib/utils'

// Business case canvas: the document the chat is building, shown web-formatted while it fills in.
// Sections fill as each question is answered; add-ons ticked in the chat appear live.
// Export formats are shown as options only (prototype): the final file would be reformatted from this page.

const FORMATS = [
  { key: 'link', label: 'Secure link', icon: Link2 },
  { key: 'pdf', label: 'PDF', icon: FileText },
  { key: 'word', label: 'Word', icon: FileText },
  { key: 'slides', label: 'Slides', icon: Presentation },
] as const

const STORY = STORIES.find((s) => s.firm === 'LibertyFi')!

interface Props {
  answers: string[]
  added: string[]
  dial: DialState
  resolved: Resolved
  onClose?: () => void
  embedded?: boolean // phones: rendered inside the chat sheet instead of over the page
}

export function BriefCanvas({ answers, added, dial, resolved, onClose, embedded = false }: Props) {
  const [firm, stack, priority] = answers
  const [format, setFormat] = useState<string | null>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const date = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  const products = resolved.flow.map((k) => NODES.find((n) => n.key === k)!)

  // Bring the newest filled section into view.
  const fresh = `${answers.length}-${added.length}`
  useEffect(() => {
    const el = scroller.current?.querySelector('[data-fresh="true"]')
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [fresh])
  const lastAdded = added[added.length - 1]

  return (
    <div className={cn('flex min-h-0 flex-col bg-surface text-foreground', embedded ? 'flex-1' : 'h-full')}>
      {/* Output options: shown, not generated */}
      <div className="flex shrink-0 flex-wrap items-center gap-2 border-b bg-background/80 px-4 py-3 backdrop-blur sm:px-6">
        <span className="mr-1 font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">Output</span>
        {FORMATS.map((f) => (
          <button
            key={f.key}
            type="button"
            aria-pressed={format === f.key}
            onClick={() => setFormat(f.key)}
            className={cn('inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-colors [&_svg]:size-3.5', format === f.key ? 'border-accent/60 bg-accent/10 text-accent' : 'bg-card text-muted-foreground hover:text-foreground')}
          >
            <f.icon /> {f.label}
          </button>
        ))}
        <Badge variant="warn" className="ml-auto font-mono text-[10px] uppercase">Draft · sample content</Badge>
        {onClose && (
          <button type="button" onClick={onClose} aria-label="Hide business case" className="grid size-7 place-items-center rounded-md text-muted-foreground hover:text-foreground"><X className="size-4" /></button>
        )}
      </div>
      {format && (
        <p className="shrink-0 border-b bg-accent/[0.06] px-4 py-2 text-xs text-muted-foreground sm:px-6" role="status">
          {format === 'link'
            ? 'Shared as this web page, behind a secure link. Viewers can download it as PDF, Word or slides.'
            : `The ${FORMATS.find((f) => f.key === format)!.label} version is reformatted from this page for print or presenting. Prototype: not generated.`}
        </p>
      )}

      <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-10">
        <article className="mx-auto max-w-3xl rounded-2xl border bg-card p-6 shadow-[0_20px_60px_-30px_rgba(10,30,45,0.35)] sm:p-10">
          {/* Title block */}
          <header className="border-b pb-6">
            <p className="font-mono text-[11px] tracking-[0.08em] text-accent uppercase">Business case · {date}</p>
            <h1 className="mt-3 font-display text-[clamp(1.6rem,3vw,2.2rem)] leading-tight font-semibold text-balance">
              {firm ? <>Envestnet for {article(firm)} <span className="text-accent">{firmLabel(firm)}</span></> : 'Envestnet for your firm'}
            </h1>
            <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <Meta k="Prepared by" v={dial.role === 'leader' ? 'Firm leader' : 'Advisor'} />
              <Meta k="Approach" v={resolved.label} />
              {priority && <Meta k="Priority" v={priority} />}
            </dl>
          </header>

          <Section n={1} title="Summary" ready={!!firm} fresh={answers.length === 1} after={BRIEF_STEPS[0].q}>
            <p>{FIRM_FIT[firm]}{stack && <> {STACK_FIT[stack]}</>}</p>
          </Section>

          <Section n={2} title="Where you are today" ready={!!stack} fresh={answers.length === 2} after={BRIEF_STEPS[1].q}>
            <p><span className="font-medium">{stack}.</span> {STACK_FIT[stack]}</p>
            <p className="mt-4 text-sm font-medium">A phased switch</p>
            <ol className="mt-2 grid gap-2 sm:grid-cols-2">
              {BRIEF_BASE.switching.map((s, i) => (
                <li key={s} className="flex gap-3 rounded-lg border bg-background/60 px-3 py-2.5 text-sm">
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-accent/15 font-mono text-[10px] text-accent">{i + 1}</span>{s}
                </li>
              ))}
            </ol>
          </Section>

          <Section n={3} title={priority ? `What fits: ${priority.toLowerCase()}` : 'What fits your priority'} ready={!!priority} fresh={answers.length === 3 && !lastAdded} after={BRIEF_STEPS[2].q}>
            <div className="grid gap-3 sm:grid-cols-2">
              {(PRIORITY_FIT[priority] ?? []).map((f) => (
                <div key={f.need} className="rounded-xl border bg-accent/[0.05] p-4">
                  <p className="font-medium">{f.need}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{f.how}</p>
                </div>
              ))}
            </div>
            <p className="mt-5 text-sm font-medium">The pieces for how you work</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {products.map((n) => (
                <span key={n.key} className="rounded-full border bg-background/60 px-3 py-1 text-sm"><span className="text-muted-foreground">{n.product} ·</span> {n.title}</span>
              ))}
            </div>
          </Section>

          <Section n={4} title="For each stakeholder" ready={!!priority} after={BRIEF_STEPS[2].q}>
            <div className="grid gap-3 sm:grid-cols-2">
              {(['CEO', 'COO', 'CTO', 'Compliance'] as const).map((k) => (
                <div key={k} className="rounded-xl border p-4">
                  <p className="font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">{k}</p>
                  <ul className="mt-2 space-y-1.5 text-sm">
                    {BRIEF_BASE.stakeholders[k].slice(0, 2).map((p) => (
                      <li key={p} className="flex gap-2"><Check className="mt-0.5 size-3.5 shrink-0 text-accent" />{p}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Section>

          {/* Add-ons picked in the chat's "Build your case" step */}
          {added.includes('A time-savings estimate') && (
            <Section title="Time-savings estimate" ready fresh={lastAdded === 'A time-savings estimate'} icon={<Clock />}>
              <div className="flex flex-col gap-4 rounded-xl border bg-accent/[0.06] p-5 sm:flex-row sm:items-center">
                <p className="shrink-0 font-display text-4xl font-semibold text-accent">~1,077<span className="ml-1 text-base font-medium text-foreground">hours a year</span></p>
                <p className="text-sm text-muted-foreground">{BRIEF_BASE.savings}</p>
              </div>
            </Section>
          )}
          {added.includes('Client stories') && (
            <Section title="A firm like yours" ready fresh={lastAdded === 'Client stories'}>
              <div className="rounded-xl border p-5">
                <p className="font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">{STORY.firm} · {STORY.place}</p>
                <p className="mt-2 font-display text-lg leading-snug font-medium">{STORY.outcome}</p>
                <p className="mt-2 text-sm text-muted-foreground">{STORY.fact}</p>
                <a href={STORY.url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline">Read the story <ArrowUpRight className="size-3.5" /></a>
              </div>
            </Section>
          )}
          {added.includes('Product capabilities') && (
            <Section title="Product capabilities" ready fresh={lastAdded === 'Product capabilities'}>
              <ul className="divide-y rounded-xl border">
                {products.map((n) => (
                  <li key={n.key} className="flex flex-col gap-0.5 px-4 py-3 sm:flex-row sm:gap-4">
                    <span className="w-56 shrink-0 font-medium">{n.title}</span>
                    <span className="text-sm text-muted-foreground">{n.line}</span>
                  </li>
                ))}
              </ul>
            </Section>
          )}
          {added.includes('Security and compliance information') && (
            <Section title="Security and compliance" ready fresh={lastAdded === 'Security and compliance information'} icon={<ShieldCheck />}>
              <ul className="space-y-2 text-sm">
                {BRIEF_BASE.stakeholders.Compliance.map((p) => (
                  <li key={p} className="flex gap-2"><Check className="mt-0.5 size-3.5 shrink-0 text-accent" />{p}</li>
                ))}
              </ul>
            </Section>
          )}

          <Section title="Questions for the demo" ready={answers.length === 3}>
            <ul className="space-y-1.5 text-sm">
              {BRIEF_BASE.questions.map((q) => <li key={q}>{q}</li>)}
            </ul>
          </Section>

          <footer className="mt-8 border-t pt-4 text-xs text-muted-foreground">
            Sources:{' '}
            {BRIEF_BASE.sources.map((s, i) => (
              <span key={s.url}>{i > 0 && ' · '}<a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-accent">{s.label}</a></span>
            ))}
          </footer>
        </article>
      </div>
    </div>
  )
}

function Meta({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex gap-1.5">
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="font-medium">{v}</dd>
    </div>
  )
}

// A section either shows its content or a placeholder naming the question it's waiting on.
function Section({ n, title, ready, fresh = false, after, icon, children }: { n?: number; title: string; ready: boolean; fresh?: boolean; after?: string; icon?: ReactNode; children: ReactNode }) {
  return (
    <section data-fresh={ready && fresh} className="mt-8 text-[15px] leading-relaxed">
      <h2 className={cn('flex items-center gap-2.5 font-display text-xl font-semibold [&_svg]:size-5 [&_svg]:text-accent', !ready && 'text-muted-foreground/70')}>
        {n && <span className={cn('grid size-6 place-items-center rounded-full font-mono text-[11px]', ready ? 'bg-accent text-accent-foreground' : 'border border-dashed border-foreground/25')}>{n}</span>}
        {icon}
        {title}
      </h2>
      {ready ? (
        <div key="ready" className="mt-3 animate-in fade-in-0 slide-in-from-bottom-2 duration-500">{children}</div>
      ) : (
        <div className="mt-3 rounded-xl border border-dashed p-4">
          <div className="space-y-2" aria-hidden>
            <span className="block h-2.5 w-11/12 rounded-full bg-foreground/[0.07]" />
            <span className="block h-2.5 w-4/5 rounded-full bg-foreground/[0.07]" />
            <span className="block h-2.5 w-2/3 rounded-full bg-foreground/[0.07]" />
          </div>
          {after && <p className="mt-3 text-xs text-muted-foreground">Fills in when you answer: “{after.replace(/^.*?\. (?=What)/, '')}”</p>}
        </div>
      )}
    </section>
  )
}

const article = (firm: string) => (/^RIA/.test(firm) ? 'an' : 'a')
// "RIA $1B+" reads as "RIA over $1B" in a title; other answers go lowercase mid-sentence.
const firmLabel = (firm: string) => (/^RIA/.test(firm) ? firm.replace('$1B+', 'over $1B') : firm.charAt(0).toLowerCase() + firm.slice(1))
