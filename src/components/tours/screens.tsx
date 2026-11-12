import { Fragment, useEffect, useRef, type ComponentType, type ReactNode } from 'react'
import { ArrowLeftRight, Check, CircleCheck, FileText, Send, TriangleAlert } from 'lucide-react'
import type { TourKey } from '@/data/dial'
import { gsap } from '@/lib/motion'
import { cn } from '@/lib/utils'

// Sample data only. Numbers here illustrate the job; they are not Envestnet claims.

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

/* 1. Rebalance 200 accounts */
const ACCOUNTS = [
  ['Alvarez Family Trust', 6.8], ['Chen IRA', 4.1], ['Okafor Joint', 7.9], ['Patel Roth', 3.2], ['Nguyen 401(k) rollover', 5.6], ['Brooks Revocable', 8.4], ['Ramos Custodial', 2.9],
] as const

function Rebalance({ step }: { step: number }) {
  const fixed = step >= 3
  return (
    <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
        <Stat label="Accounts in tolerance" tone={fixed ? 'accent' : 'warn'}><Count to={fixed ? 200 : 138} />/200</Stat>
        <Stat label="Trades generated"><Count to={step >= 1 ? 412 : 0} /></Stat>
        <Stat label="Est. realized gains">{step >= 2 ? <Count to={18.4} prefix="$" suffix="K" decimals={1} /> : <span className="text-muted-foreground">—</span>}</Stat>
        <Stat label="Model">Growth 60/40</Stat>
      </div>
      <div className="min-w-0 rounded-lg border">
        <div className="grid grid-cols-[1fr_140px_56px] gap-3 border-b px-4 py-2 text-[11px] text-muted-foreground"><span>Account</span><span>Drift from target</span><span className="text-right">Drift</span></div>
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
          <CircleCheck className="size-4 text-accent" /> Tax budget respected · wash-sale checks passed · 193 more accounts
        </div>
      </div>
    </div>
  )
}

/* 2. Plan to portfolio */
function Planning({ step }: { step: number }) {
  const target = step >= 2
  const alloc = target ? [55, 38, 7] : [72, 22, 6]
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
          <p className="text-xs text-muted-foreground">Probability of success</p>
          <div className="mt-2 flex items-center gap-3">
            <span className="relative h-2 flex-1 rounded-full bg-muted"><span className={cn('absolute inset-y-0 left-0 rounded-full bg-accent', T)} style={{ width: step >= 1 ? '84%' : '61%' }} /></span>
            <Count to={step >= 1 ? 84 : 61} suffix="%" className="font-display text-xl font-semibold" />
          </div>
        </div>
      </div>
      <div className="rounded-lg border p-4">
        <div className="flex items-center justify-between"><p className="text-xs text-muted-foreground">Portfolio · Tamarac</p><span className={cn('rounded-full border px-2 py-0.5 text-[10px]', T, step >= 3 ? 'border-accent/40 text-accent' : 'text-muted-foreground')}>{step >= 3 ? 'In sync with plan' : 'Out of sync'}</span></div>
        {['Equity', 'Fixed income', 'Cash'].map((l, i) => (
          <div key={l} className="mt-4">
            <div className="flex justify-between text-sm"><span>{l}</span><span className="font-mono text-xs">{alloc[i]}%</span></div>
            <span className="relative mt-1.5 block h-2 rounded-full bg-muted"><span className={cn('absolute inset-y-0 left-0 rounded-full', T, i === 0 ? 'bg-accent' : i === 1 ? 'bg-accent/60' : 'bg-accent/30')} style={{ width: `${alloc[i]}%` }} /></span>
          </div>
        ))}
        <p className={cn('mt-5 flex items-center gap-2 text-xs text-muted-foreground', T, step >= 2 ? 'opacity-100' : 'opacity-0')}><ArrowLeftRight className="size-3.5 text-accent" />Target set by the plan, no re-keying</p>
      </div>
    </div>
  )
}

/* 3. Quarterly report */
function Reporting({ step }: { step: number }) {
  return (
    <div className="grid gap-5 md:grid-cols-[1fr_200px]">
      <div className="rounded-lg border bg-background/40 p-5">
        <div className="flex items-center gap-2 text-sm font-medium"><FileText className="size-4 text-accent" />Q3 2026 Performance Review · Chen Household</div>
        <div className={cn('mt-4 grid grid-cols-3 gap-3', T, step >= 1 ? 'opacity-100' : 'opacity-10')}>
          {[['Return QTD', '+3.4%'], ['Since inception', '+41.2%'], ['vs. benchmark', '+0.6%']].map(([a, b]) => (
            <div key={a} className="rounded-md border p-2.5"><p className="text-[10px] text-muted-foreground">{a}</p><p className="font-display text-lg font-semibold">{b}</p></div>
          ))}
        </div>
        <svg viewBox="0 0 300 70" className={cn('mt-4 h-20 w-full', T, step >= 1 ? 'opacity-100' : 'opacity-10')} aria-hidden>
          <path d="M0 55 C40 50 60 40 90 42 S150 25 180 28 S240 12 300 8" fill="none" stroke="var(--accent)" strokeWidth="2" strokeDasharray="400" strokeDashoffset={step >= 1 ? 0 : 400} style={{ transition: 'stroke-dashoffset 1.4s ease-out' }} />
        </svg>
        <div className={cn('mt-3 space-y-1.5', T, step >= 2 ? 'opacity-100' : 'opacity-10')}>
          <span className="block h-2 w-11/12 rounded bg-muted" /><span className="block h-2 w-10/12 rounded bg-muted" /><span className="block h-2 w-7/12 rounded bg-muted" />
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <Stat label="Template">Quarterly · household</Stat>
        <div className={cn('rounded-lg border p-3', T, step >= 3 ? 'border-accent/40 bg-accent/10' : '')}>
          <p className="text-[11px] text-muted-foreground">Client portal</p>
          <p className="mt-1 flex items-center gap-2 font-medium">{step >= 3 ? <><Send className="size-4 text-accent" />Published to <Count to={148} /> clients</> : 'Draft'}</p>
        </div>
      </div>
    </div>
  )
}

/* 4. Hand off to a model */
const MODELS = ['Growth 70/30 · multi-manager', 'Income 40/60 · tax-aware', 'Core equity · direct indexing']
function Managed({ step }: { step: number }) {
  return (
    <div className="grid gap-5 md:grid-cols-[1fr_1.1fr]">
      <div className="rounded-lg border">
        <p className="border-b px-4 py-2 text-[11px] text-muted-foreground">Accounts to hand off</p>
        {['Brooks Revocable', 'Patel Roth', 'Ramos Custodial', 'Nguyen rollover', 'Alvarez Trust'].map((a, i) => (
          <div key={a} className="flex items-center gap-3 border-b px-4 py-2.5 text-sm last:border-0">
            <span className={cn('grid size-4 place-items-center rounded border', T, step >= 0 && i < 4 ? 'border-accent bg-accent text-accent-foreground' : '')} style={{ transitionDelay: `${i * 120}ms` }}>{i < 4 && <Check className="size-3" />}</span>
            <span className="flex-1 truncate">{a}</span>
            <span className={cn('text-[11px]', T, step >= 2 && i < 4 ? 'text-accent' : 'text-muted-foreground')}>{step >= 2 && i < 4 ? 'On model' : 'Self-managed'}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-3">
        {MODELS.map((m, i) => (
          <div key={m} className={cn('rounded-lg border p-3 text-sm', T, step >= 1 && i === 0 ? 'border-accent/60 bg-accent/10' : 'opacity-70')}>
            <p className="font-medium">{m}</p>
            <p className="text-xs text-muted-foreground">Third-party strategist · fee-based</p>
          </div>
        ))}
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Accounts moved" tone={step >= 2 ? 'accent' : undefined}><Count to={step >= 2 ? 48 : 0} /></Stat>
          <Stat label="Client relationship">{step >= 3 ? 'Yours' : '—'}</Stat>
        </div>
      </div>
    </div>
  )
}

/* 5. One model, every account */
function Strategy({ step }: { step: number }) {
  const filled = step >= 2 ? (step >= 3 ? 120 : 84) : 0
  return (
    <div className="grid gap-5 md:grid-cols-[220px_1fr]">
      <div className="flex flex-col gap-3">
        <Stat label="Model">Dividend growth</Stat>
        <div className={cn('rounded-lg border p-3 text-xs', T, step >= 1 ? 'opacity-100' : 'opacity-20')}>
          <p className="text-[11px] text-muted-foreground">Rules</p>
          <ul className="mt-2 space-y-1.5">
            <li>Drift band ±3%</li><li>Tax budget $2,500 / account</li><li>Restrict: tobacco, client-held ESG list</li>
          </ul>
        </div>
        <Stat label="Accounts aligned" tone={step >= 3 ? 'accent' : undefined}><Count to={filled * 25} /></Stat>
      </div>
      <div className="grid grid-cols-12 content-start gap-1.5 rounded-lg border p-4" aria-label="Accounts">
        {Array.from({ length: 120 }, (_, i) => (
          <span key={i} className={cn('aspect-square rounded-[3px] transition-colors duration-300', i < filled ? 'bg-accent' : 'bg-muted')} style={{ transitionDelay: `${(i % 60) * 12}ms` }} />
        ))}
        <p className="col-span-12 mt-2 text-[11px] text-muted-foreground">Each square ≈ 25 accounts</p>
      </div>
    </div>
  )
}

/* 6. Integrations */
function Integrations({ step }: { step: number }) {
  const boxes = [['Your CRM', 'Salesforce · Wealthbox · Redtail'], ['Envestnet', 'Planning · trading · reporting'], ['Custodian', 'Schwab · Fidelity · Pershing']]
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
      <div className="grid grid-cols-3 gap-3">
        <Stat label="Records synced today" tone={step >= 2 ? 'accent' : undefined}><Count to={step >= 2 ? 12480 : 0} /></Stat>
        <Stat label="Direction">{step >= 2 ? 'Two-way' : '—'}</Stat>
        <Stat label="Client record">{step >= 3 ? 'One, everywhere' : '—'}</Stat>
      </div>
    </div>
  )
}

/* 7. Data & AI */
const SIGNALS = [
  ['12 clients drifting off plan', 'Probability of success fell below 70%'],
  ['4 accounts with cash above target', '$1.2M idle across households'],
  ['3 required distributions due this quarter', 'Before Dec 31'],
]
function Data({ step }: { step: number }) {
  return (
    <div className="flex flex-col gap-3">
      {SIGNALS.map(([a, b], i) => (
        <div key={a} className={cn('flex items-center gap-4 rounded-lg border p-4', T, step >= i ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0', step >= 1 && i === 0 && 'border-warn/40')}>
          <TriangleAlert className={cn('size-5 shrink-0', i === 0 ? 'text-warn' : 'text-muted-foreground')} />
          <div className="min-w-0 flex-1"><p className="font-medium">{a}</p><p className="text-sm text-muted-foreground">{b}</p></div>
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
  rebalance: { title: 'Rebalance 200 accounts', product: 'Tamarac · Trading & rebalancing', job: 'Bring every account back to model in one pass.', window: 'tamarac / rebalancing / growth-60-40', steps: ['Drift found across 62 of 200 accounts', 'Trades generated in one pass', 'Tax impact checked before anything executes', 'Every account back in tolerance'], Screen: Rebalance },
  planning: { title: 'From plan to portfolio', product: 'MoneyGuide → Tamarac', job: 'The plan sets the target. The portfolio follows.', window: 'moneyguide / okafor-household / plan', steps: ['Client goals live in the plan', 'Probability of success updates', 'The plan sets the target allocation', 'The portfolio follows the plan'], Screen: Planning },
  reporting: { title: 'Build a quarterly report', product: 'Tamarac · Reporting & portal', job: 'From template to client portal without exporting a file.', window: 'tamarac / reports / q3-2026', steps: ['Start from a household template', 'Performance and holdings fill in', 'Add your commentary', 'Published to the client portal'], Screen: Reporting },
  managed: { title: 'Hand off to a model', product: 'Managed solutions', job: 'Hand off investment management. Keep the relationship.', window: 'envestnet / managed-solutions / select', steps: ['Choose the accounts to hand off', 'Pick a model', 'Accounts move to the model', 'You keep the client relationship'], Screen: Managed },
  strategy: { title: 'One model, every account', product: 'Models & UMA · Vestmark after close', job: 'Build a strategy once. Run it at scale.', window: 'envestnet / models / dividend-growth', steps: ['Build the model once', 'Set rules: drift, tax, restrictions', 'Roll it out to every account', 'Monitor every account at scale'], Screen: Strategy },
  integrations: { title: 'Keep your CRM, sync the rest', product: 'Integrations', job: 'Keep the tools you have. Connect them once.', window: 'envestnet / integrations', steps: ['Keep your CRM', 'Connect your custodian', 'Data syncs both ways', 'One client record everywhere'], Screen: Integrations },
  data: { title: 'Spot what needs attention', product: 'Data & AI insights', job: 'Signals across every client, ranked for today.', window: 'envestnet / insights / today', steps: ['Signals across every client', 'Ranked by what matters today', 'One click to act'], Screen: Data },
}
