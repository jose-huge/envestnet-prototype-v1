import { Fragment, useEffect, useRef, type ComponentType, type ReactNode } from 'react'
import { ArrowLeftRight, BarChart3, Check, CircleCheck, FileText, GripVertical, Send, Sparkles, Table2, TriangleAlert } from 'lucide-react'
import type { TourKey } from '@/data/dial'
import { gsap } from '@/lib/motion'
import { cn } from '@/lib/utils'

// Sample data only. Numbers here illustrate the job; they are not Envestnet claims.
// Feature names and workflows follow Envestnet's published product pages and press releases (checked Nov 12, 2026):
// Tamarac trading (rebalancing at scale, model management, cash monitoring, tax-loss harvesting, compliance workflows),
// Tamarac Report Studio (drag-and-drop modules, interactive or PDF delivery, AI-assisted briefs in beta),
// MoneyGuide + Tamarac integration (goals, risk profile, net worth, held-away accounts into proposals and IPS),
// Envestnet UMA (1,700+ third-party SMAs, tax overlay, direct indexing), Envestnet PMC and Custom Model Solutions,
// Envestnet Insights Engine (held-away, planning, tax and predictive insights), and the pending Vestmark acquisition.

function Count({ to, prefix = '', suffix = '', decimals = 0, className }: { to: number; prefix?: string; suffix?: string; decimals?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const val = useRef({ v: to })
  useEffect(() => {
    const tw = gsap.to(val.current, {
      v: to,
      duration: 1.2,
      ease: 'power2.out',
      onUpdate: () => {
        if (ref.current) ref.current.textContent = prefix + val.current.v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix
      },
    })
    return () => { tw.kill() }
  }, [to, prefix, suffix, decimals])
  return <span ref={ref} className={cn('tabular-nums', className)}>{prefix}{val.current.v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}</span>
}

function Stat({ label, children, tone }: { label: string; children: ReactNode; tone?: 'accent' | 'warn' }) {
  return (
    <div className="rounded-lg border bg-background/40 p-3">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className={cn('mt-1 font-display text-2xl font-semibold transition-colors duration-500', tone === 'accent' && 'text-accent', tone === 'warn' && 'text-warn')}>{children}</p>
    </div>
  )
}

const T = 'transition-all duration-700 ease-out'

/* 1. Rebalance a model (Tamarac trading) */
const ACCOUNTS = [
  ['Alvarez Family Trust', 6.8], ['Chen IRA', 4.1], ['Okafor Joint', 7.9], ['Patel Roth', 3.2], ['Nguyen IRA rollover', 5.6], ['Brooks Revocable', 8.4], ['Ramos Custodial', 2.9],
] as const

function Rebalance({ step }: { step: number }) {
  const fixed = step >= 3
  return (
    <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
        <Stat label="Accounts in tolerance" tone={fixed ? 'accent' : 'warn'}><Count to={fixed ? 184 : 122} />/184</Stat>
        <Stat label="Trades generated"><Count to={step >= 1 ? 356 : 0} /></Stat>
        <Stat label="Losses harvested">{step >= 2 ? <Count to={12.6} prefix="$" suffix="K" decimals={1} /> : <span className="text-muted-foreground">—</span>}</Stat>
        <Stat label="Model">Growth 60/40</Stat>
      </div>
      <div className="min-w-0 rounded-lg border">
        <div className="grid grid-cols-[1fr_140px_56px] gap-3 border-b px-4 py-2 text-[11px] text-muted-foreground"><span>Account</span><span>Drift from model</span><span className="text-right">Drift</span></div>
        {ACCOUNTS.map(([name, d], i) => {
          const drift = fixed ? 0.3 + (i % 3) * 0.2 : d
          return (
            <div key={name} className="grid grid-cols-[1fr_140px_56px] items-center gap-3 border-b px-4 py-2.5 text-sm last:border-0">
              <span className="truncate">{name}</span>
              <span className="relative h-1.5 rounded-full bg-muted">
                <span className={cn('absolute inset-y-0 left-0 rounded-full', T, fixed ? 'bg-accent' : 'bg-warn')} style={{ width: `${(drift / 9) * 100}%`, transitionDelay: `${i * 60}ms` }} />
              </span>
              <span className={cn('text-right font-mono text-xs', fixed ? 'text-accent' : 'text-warn')}>{drift.toFixed(1)}%</span>
            </div>
          )
        })}
        <div className={cn('flex items-center gap-2 px-4 py-2.5 text-xs', T, step >= 2 ? 'opacity-100' : 'opacity-0')}>
          <CircleCheck className="size-4 text-accent" /> {fixed ? 'Compliance review passed · orders sent to custodian' : 'Losses harvested in taxable accounts · cash checked against model'}
        </div>
      </div>
    </div>
  )
}

/* 2. Plan to proposal (MoneyGuide -> Tamarac) */
const PREFILL = [['Goals', 'Retire at 62 · 2 college funds'], ['Risk profile', 'Moderate'], ['Net worth', '$2.4M'], ['Held-away accounts', '2 (401(k), brokerage)']]
function Planning({ step }: { step: number }) {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div className="rounded-lg border p-4">
        <p className="text-xs text-muted-foreground">Plan · MoneyGuide</p>
        <p className="mt-1 font-medium">The Okafors · Retire at 62</p>
        <ul className="mt-4 space-y-2 text-sm">
          {['Retirement income $9,500/mo', 'College for two, 2031 & 2034', 'Lake house, 2029'].map((g) => (
            <li key={g} className="flex items-center gap-2"><Check className="size-4 text-accent" />{g}</li>
          ))}
        </ul>
        <div className="mt-5">
          <p className="text-xs text-muted-foreground">Probability of success · Confidence Zone 75–90%</p>
          <div className="relative mt-2 h-2 rounded-full bg-muted">
            <span aria-hidden className="absolute inset-y-0 left-[75%] w-[15%] rounded-sm bg-accent/20" />
            <span className={cn('absolute inset-y-0 left-0 rounded-full bg-accent', T)} style={{ width: step >= 1 ? '82%' : '64%' }} />
          </div>
          <p className="mt-2 text-sm"><Count to={step >= 1 ? 82 : 64} suffix="%" className="font-display text-xl font-semibold" /> <span className="text-muted-foreground">{step >= 1 ? 'in the Confidence Zone' : 'below the zone'}</span></p>
        </div>
      </div>
      <div className="rounded-lg border p-4">
        <div className="flex items-center justify-between"><p className="text-xs text-muted-foreground">Proposal · Tamarac</p><span className={cn('rounded-full border px-2 py-0.5 text-[10px]', T, step >= 2 ? 'border-accent/40 text-accent' : 'text-muted-foreground')}>{step >= 2 ? 'Pre-filled from MoneyGuide' : 'Waiting for plan'}</span></div>
        <dl className="mt-3 divide-y text-sm">
          {PREFILL.map(([k, v], i) => (
            <div key={k} className="flex justify-between gap-3 py-2">
              <dt className="text-muted-foreground">{k}</dt>
              <dd className={cn('text-right', T, step >= 2 ? 'opacity-100' : 'opacity-0')} style={{ transitionDelay: `${i * 120}ms` }}>{v}</dd>
            </div>
          ))}
        </dl>
        <p className={cn('mt-3 flex items-center gap-2 text-xs', T, step >= 3 ? 'opacity-100' : 'opacity-0')}><ArrowLeftRight className="size-3.5 text-accent" />Model recommended · IPS documented, no re-keying</p>
      </div>
    </div>
  )
}

/* 3. Client report (Tamarac Report Studio) */
const MODULES = [
  ['KPI tiles', BarChart3], ['Performance chart', BarChart3], ['Holdings table', Table2], ['Attribution', Table2], ['Tax summary', Table2], ['Capital flows', Table2],
] as const
function Reporting({ step }: { step: number }) {
  return (
    <div className="grid gap-5 md:grid-cols-[1fr_210px]">
      <div className="rounded-lg border bg-background/40 p-5">
        <div className="flex items-center gap-2 text-sm font-medium"><FileText className="size-4 text-accent" />Q3 2026 Review · Chen Household</div>
        <div className={cn('mt-4 grid grid-cols-3 gap-3', T, step >= 0 ? 'opacity-100' : 'opacity-10')}>
          {[['Return QTD', '+3.4%'], ['Since inception', '+41.2%'], ['vs. benchmark', '+0.6%']].map(([a, b]) => (
            <div key={a} className="rounded-md border p-2.5"><p className="text-[10px] text-muted-foreground">{a}</p><p className="font-display text-lg font-semibold">{step >= 1 ? b : '—'}</p></div>
          ))}
        </div>
        <svg viewBox="0 0 300 70" className="mt-4 h-20 w-full" aria-hidden>
          <path d="M0 55 C40 50 60 40 90 42 S150 25 180 28 S240 12 300 8" fill="none" stroke="var(--accent)" strokeWidth="2" strokeDasharray="400" strokeDashoffset={step >= 1 ? 0 : 400} style={{ transition: 'stroke-dashoffset 1.4s ease-out' }} />
        </svg>
        <div className={cn('mt-3 rounded-md border border-accent/30 bg-accent/[0.06] p-3 text-xs', T, step >= 2 ? 'opacity-100' : 'opacity-0')}>
          <p className="flex items-center gap-1.5 font-medium text-accent"><Sparkles className="size-3.5" />AI client brief · beta</p>
          <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-muted-foreground">
            <li>Ahead of benchmark this quarter, led by fixed income</li>
            <li>Harvested losses offset gains from the June rebalance</li>
          </ul>
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <div className="rounded-lg border p-3">
          <p className="text-[11px] text-muted-foreground">Modules · drag onto the page</p>
          <ul className="mt-2 space-y-1.5 text-xs">
            {MODULES.map(([m, Icon], i) => (
              <li key={m} className={cn('flex items-center gap-2 rounded-md border px-2 py-1.5', T, i < 3 && step >= 0 ? 'border-accent/40 bg-accent/[0.06]' : '')}>
                <GripVertical className="size-3 text-muted-foreground" /><Icon className="size-3.5 text-accent" />{m}
              </li>
            ))}
          </ul>
        </div>
        <div className={cn('rounded-lg border p-3', T, step >= 3 ? 'border-accent/40 bg-accent/10' : '')}>
          <p className="text-[11px] text-muted-foreground">Deliver</p>
          <p className="mt-1 flex items-center gap-2 text-sm font-medium">{step >= 3 ? <><Send className="size-4 text-accent" />Interactive + PDF · client portal</> : 'Draft'}</p>
        </div>
      </div>
    </div>
  )
}

/* 4. Hand off to a managed solution (Envestnet PMC, UMA, Custom Model Solutions) */
const SOLUTIONS = [
  ['Envestnet PMC model portfolio', 'Asset allocation and manager selection by Envestnet PMC'],
  ['UMA · combine third-party SMAs', 'Choose from 1,700+ SMAs in one account, with tax overlay'],
  ['Custom Model Solutions', 'Asset-manager models under your firm’s name'],
]
function Managed({ step }: { step: number }) {
  return (
    <div className="grid gap-5 md:grid-cols-[1fr_1.1fr]">
      <div className="rounded-lg border">
        <p className="border-b px-4 py-2 text-[11px] text-muted-foreground">Accounts to hand off</p>
        {['Brooks Revocable', 'Patel Roth', 'Ramos Custodial', 'Nguyen IRA rollover', 'Alvarez Trust'].map((a, i) => (
          <div key={a} className="flex items-center gap-3 border-b px-4 py-2.5 text-sm last:border-0">
            <span className={cn('grid size-4 place-items-center rounded border', T, i < 4 ? 'border-accent bg-accent text-accent-foreground' : '')} style={{ transitionDelay: `${i * 120}ms` }}>{i < 4 && <Check className="size-3" />}</span>
            <span className="flex-1 truncate">{a}</span>
            <span className={cn('text-[11px]', T, step >= 2 && i < 4 ? 'text-accent' : 'text-muted-foreground')}>{step >= 2 && i < 4 ? 'Managed' : 'Self-managed'}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-3">
        {SOLUTIONS.map(([m, d], i) => (
          <div key={m} className={cn('rounded-lg border p-3 text-sm', T, step >= 1 && i === 1 ? 'border-accent/60 bg-accent/10' : 'opacity-70')}>
            <p className="font-medium">{m}</p>
            <p className="text-xs text-muted-foreground">{d}</p>
          </div>
        ))}
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Trading · billing · reporting" tone={step >= 2 ? 'accent' : undefined}>{step >= 2 ? 'Handled' : '—'}</Stat>
          <Stat label="Client relationship">{step >= 3 ? 'Yours' : '—'}</Stat>
        </div>
      </div>
    </div>
  )
}

/* 5. One model, every account (Tamarac UMA; Vestmark pending close) */
function Strategy({ step }: { step: number }) {
  const filled = step >= 2 ? (step >= 3 ? 120 : 84) : 0
  return (
    <div className="grid gap-5 md:grid-cols-[220px_1fr]">
      <div className="flex flex-col gap-3">
        <Stat label="Model">Dividend growth</Stat>
        <div className={cn('rounded-lg border p-3 text-xs', T, step >= 1 ? 'opacity-100' : 'opacity-20')}>
          <p className="text-[11px] text-muted-foreground">Rules</p>
          <ul className="mt-2 space-y-1.5">
            <li>Drift tolerance ±3%</li><li>Tax management overlay on taxable accounts</li><li>Restrict: tobacco · client’s employer stock</li>
          </ul>
        </div>
        <Stat label="Accounts aligned" tone={step >= 3 ? 'accent' : undefined}><Count to={filled * 25} /></Stat>
      </div>
      <div className="grid grid-cols-12 content-start gap-1.5 rounded-lg border p-4" aria-label="Accounts">
        {Array.from({ length: 120 }, (_, i) => (
          <span key={i} className={cn('aspect-square rounded-[3px] transition-colors duration-300', i < filled ? 'bg-accent' : 'bg-muted')} style={{ transitionDelay: `${(i % 60) * 12}ms` }} />
        ))}
        <p className="col-span-12 mt-2 text-[11px] text-muted-foreground">Each square ≈ 25 UMA accounts</p>
      </div>
    </div>
  )
}

/* 6. Integrations */
function Integrations({ step }: { step: number }) {
  const boxes = [['Your CRM', 'Keep yours, or use Tamarac CRM'], ['Envestnet', 'Planning · trading · reporting'], ['Custodians', 'Multi-custodian data, reconciled']]
  return (
    <div className="flex flex-col gap-6">
      <div className="grid items-center gap-3 md:grid-cols-[1fr_80px_1fr_80px_1fr]">
        {boxes.map(([a, b], i) => (
          <Fragment key={a}>
            <div className={cn('rounded-lg border p-4', T, i === 1 ? 'border-accent/50 bg-accent/10' : '', (i === 0 && step >= 0) || (i === 2 && step >= 1) || i === 1 ? 'opacity-100' : 'opacity-25')}>
              <p className="font-medium">{a}</p>
              <p className="text-xs text-muted-foreground">{b}</p>
            </div>
            {i < 2 && (
              <svg viewBox="0 0 80 12" className="hidden h-3 w-full md:block" aria-hidden>
                <line x1="0" y1="6" x2="80" y2="6" stroke="var(--accent)" strokeWidth="2" strokeDasharray="4 5" className={step >= 2 ? 'animate-[dash_0.8s_linear_infinite]' : ''} opacity={step >= i ? 1 : 0.2} />
              </svg>
            )}
          </Fragment>
        ))}
      </div>
      <div className={cn('flex flex-wrap items-center gap-2', T, step >= 2 ? 'opacity-100' : 'opacity-0')}>
        <span className="text-[11px] text-muted-foreground">Partners plug in:</span>
        {['MoneyGuide · planning', 'iCapital · alternatives', 'Canoe Intelligence · alt documents', 'Developer APIs'].map((c) => (
          <span key={c} className="rounded-full border px-2.5 py-1 text-xs">{c}</span>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Stat label="Records synced today" tone={step >= 2 ? 'accent' : undefined}><Count to={step >= 2 ? 12480 : 0} /></Stat>
        <Stat label="Custodians reconciled">{step >= 1 ? <Count to={4} /> : '—'}</Stat>
        <Stat label="Client record">{step >= 3 ? 'One, everywhere' : '—'}</Stat>
      </div>
    </div>
  )
}

/* 7. Data & AI (Envestnet Insights Engine) */
const SIGNALS = [
  ['Held-away', 'Held-away assets found for 9 households', '$3.4M held at other firms'],
  ['Tax management', 'Tax-loss harvesting opportunity', '14 lots below cost in taxable accounts'],
  ['Financial planning', '12 plans below their Confidence Zone', 'Probability of success dropped this month'],
]
function Data({ step }: { step: number }) {
  return (
    <div className="flex flex-col gap-3">
      {SIGNALS.map(([cat, a, b], i) => (
        <div key={a} className={cn('flex items-center gap-4 rounded-lg border p-4', T, step >= i ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0', step >= 1 && i === 0 && 'border-warn/40')}>
          <TriangleAlert className={cn('size-5 shrink-0', i === 0 ? 'text-warn' : 'text-muted-foreground')} />
          <div className="min-w-0 flex-1"><p className="font-mono text-[10px] tracking-wide text-muted-foreground uppercase">{cat}</p><p className="font-medium">{a}</p><p className="text-sm text-muted-foreground">{b}</p></div>
          <span className={cn('rounded-md border px-2.5 py-1 text-xs', T, step >= 2 ? 'border-accent/50 text-accent' : 'opacity-0')}>Review</span>
        </div>
      ))}
    </div>
  )
}

export interface TourDef {
  title: string
  product: string
  job: string
  window: string
  steps: string[]
  Screen: ComponentType<{ step: number }>
}

export const TOURS: Record<TourKey, TourDef> = {
  rebalance: { title: 'Rebalance a model in one pass', product: 'Tamarac · Trading & rebalancing', job: 'Bring every account on a model back in line, tax-aware.', window: 'tamarac / trading / growth-60-40', steps: ['Drift and cash flagged across every account on the model', 'Trades generated in one pass', 'Losses harvested before anything executes', 'Compliance review, then orders to the custodian'], Screen: Rebalance },
  planning: { title: 'From plan to proposal', product: 'MoneyGuide → Tamarac', job: 'The plan fills the proposal. No re-keying.', window: 'moneyguide / okafor-household / plan', steps: ['Goals and risk profile live in the MoneyGuide plan', 'Probability of success, checked against the Confidence Zone', 'Plan data fills the Tamarac proposal', 'Model recommended and the IPS documented'], Screen: Planning },
  reporting: { title: 'Build a client report', product: 'Tamarac · Report Studio', job: 'From data to a client-ready report in minutes, not hours.', window: 'tamarac / report-studio / q3-2026', steps: ['Drag in modules: KPIs, charts, holdings', 'Performance fills from reconciled data', 'AI-assisted client brief with talking points (beta)', 'Deliver as an interactive report or PDF, shared to the portal'], Screen: Reporting },
  managed: { title: 'Hand off to a managed solution', product: 'Envestnet PMC · UMA', job: 'Hand off investment management. Keep the relationship.', window: 'envestnet / wealth-solutions / select', steps: ['Choose the accounts to hand off', 'Pick a PMC model, third-party SMAs or a custom model', 'Trading, billing and reporting handled for you', 'You keep the client relationship'], Screen: Managed },
  strategy: { title: 'One model, every account', product: 'Tamarac UMA · Vestmark pending close', job: 'Build a strategy once. Run it at scale.', window: 'tamarac / models / dividend-growth', steps: ['Build the model once', 'Set rules: drift, tax overlay, restrictions', 'Roll it out across UMA accounts', 'Monitor and rebalance at scale'], Screen: Strategy },
  integrations: { title: 'Keep your CRM, connect the rest', product: 'Envestnet integrations', job: 'Keep the tools you have. Connect them once.', window: 'envestnet / integrations', steps: ['Keep your CRM, or use Tamarac CRM', 'Custodian data comes in reconciled', 'Partners plug in: planning, alternatives, documents', 'One client record everywhere'], Screen: Integrations },
  data: { title: 'Spot what needs attention', product: 'Envestnet Insights Engine', job: 'Insights across held-away assets, planning and tax, ranked for today.', window: 'envestnet / insights-engine / today', steps: ['Insights across every client', 'Ranked by what matters today', 'One click to act'], Screen: Data },
}
