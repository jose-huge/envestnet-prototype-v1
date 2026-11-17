import type { ReactNode } from 'react'
import { ArrowRight, Check, Link2, Sparkles } from 'lucide-react'
import type { NodeKey } from '@/data/dial'
import { cn } from '@/lib/utils'

// Placeholder product graphics for the "How it connects" cards. Sample data, drawn in HTML so they reskin with the theme.
// Swap each for real product UI or illustration when design lands.

function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn('rounded-2xl border border-white/70 bg-white p-4 shadow-[0_8px_30px_-12px_rgba(20,30,40,0.25)] ring-4 ring-white/40', className)}>
      {children}
    </div>
  )
}

const label = 'font-mono text-[10px] tracking-wide text-muted-foreground uppercase'

function Planning() {
  return (
    <Panel className="w-72">
      <p className={label}>MoneyGuide · Retirement plan</p>
      <div className="mt-3 flex items-center gap-4">
        <div className="grid size-16 shrink-0 place-items-center rounded-full" style={{ background: 'conic-gradient(var(--accent) 0 87%, color-mix(in oklch, var(--accent) 15%, transparent) 87% 100%)' }}>
          <span className="grid size-12 place-items-center rounded-full bg-white font-display text-lg font-semibold text-foreground">87%</span>
        </div>
        <div className="min-w-0 text-sm">
          <p className="font-medium text-foreground">On track</p>
          <p className="text-xs text-muted-foreground">Plan data fills the proposal</p>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between rounded-lg bg-accent/10 px-3 py-2 text-xs text-foreground">
        <span>Send to proposal</span>
        <ArrowRight className="size-3.5 text-accent" />
      </div>
    </Panel>
  )
}

function Trading() {
  const rows = [
    ['Account 1042', 62, true],
    ['Account 2210', 38, true],
    ['Account 3375', 8, false],
    ['Account 4120', 3, false],
  ] as const
  return (
    <Panel className="w-80">
      <div className="flex items-center justify-between">
        <p className={label}>Tamarac · Rebalance</p>
        <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-medium text-accent">Ready</span>
      </div>
      <ul className="mt-3 flex flex-col gap-2.5">
        {rows.map(([name, drift, off]) => (
          <li key={name} className="flex items-center gap-3 text-xs">
            <span className="w-24 shrink-0 text-foreground">{name}</span>
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-foreground/10">
              <span className={cn('block h-full rounded-full', off ? 'bg-accent' : 'bg-accent/40')} style={{ width: `${drift + 20}%` }} />
            </span>
            <span className="w-8 text-right font-mono text-muted-foreground">{drift / 10}%</span>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

function Reporting() {
  const bars = [38, 52, 44, 66, 58, 80]
  return (
    <Panel className="w-72">
      <div className="flex items-center justify-between">
        <p className={label}>Tamarac · Q3 client report</p>
        <span className="text-[10px] text-muted-foreground">Portal</span>
      </div>
      <p className="mt-2 font-display text-2xl font-semibold text-foreground">$1.24M</p>
      <p className="text-xs text-accent">+4.2% this quarter</p>
      <div className="mt-3 flex h-16 items-end gap-2">
        {bars.map((h, i) => (
          <span key={i} className={cn('flex-1 rounded-t-md', i === bars.length - 1 ? 'bg-accent' : 'bg-accent/30')} style={{ height: `${h}%` }} />
        ))}
      </div>
    </Panel>
  )
}

function Integrations() {
  const chip = 'rounded-xl border border-white/80 bg-white px-3 py-2 text-xs font-medium text-foreground shadow-sm'
  return (
    <div className="flex items-center gap-3">
      <div className="flex flex-col gap-2">
        <span className={chip}>Your CRM</span>
        <span className={chip}>Custodian</span>
        <span className={chip}>Planning</span>
      </div>
      <div className="flex flex-col items-center gap-1 text-accent">
        <Link2 className="size-4" />
        <span className="h-px w-8 bg-accent/50" />
      </div>
      <Panel className="grid size-24 place-items-center p-0 text-center">
        <span className="font-display text-sm font-semibold text-foreground">Envestnet</span>
      </Panel>
    </div>
  )
}

function Data() {
  const items = ['Held-away assets found: 9 households', 'Tax-loss harvesting: 14 lots', '3 plans below their Confidence Zone']
  return (
    <Panel className="w-72">
      <p className={cn(label, 'flex items-center gap-1.5')}>
        <Sparkles className="size-3 text-accent" /> Insights Engine
      </p>
      <ul className="mt-3 flex flex-col gap-2">
        {items.map((t, i) => (
          <li key={t} className={cn('flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-foreground', i === 0 ? 'bg-accent/15' : 'bg-foreground/5')}>
            <span className={cn('size-1.5 shrink-0 rounded-full', i === 0 ? 'bg-accent' : 'bg-foreground/30')} />
            {t}
          </li>
        ))}
      </ul>
    </Panel>
  )
}

function Managed() {
  const parts = [
    ['Equity', 55, 'bg-accent'],
    ['Bonds', 30, 'bg-accent/55'],
    ['Cash', 15, 'bg-accent/25'],
  ] as const
  return (
    <Panel className="w-72">
      <div className="flex items-center justify-between">
        <p className={label}>PMC · Balanced model</p>
        <span className="flex items-center gap-1 text-[10px] font-medium text-accent"><Check className="size-3" />Managed for you</span>
      </div>
      <div className="mt-3 flex h-3 overflow-hidden rounded-full">
        {parts.map(([n, w, c]) => (
          <span key={n} className={c} style={{ width: `${w}%` }} />
        ))}
      </div>
      <div className="mt-3 flex justify-between text-xs text-muted-foreground">
        {parts.map(([n, w]) => (
          <span key={n}>{n} <b className="font-medium text-foreground">{w}%</b></span>
        ))}
      </div>
    </Panel>
  )
}

function Uma() {
  return (
    <div className="flex items-center gap-3">
      <Panel className="grid w-24 place-items-center py-5 text-center">
        <span className="font-display text-sm font-semibold text-foreground">One model</span>
      </Panel>
      <div className="flex flex-col gap-1.5">
        {['Household A', 'Household B', 'Household C'].map((n) => (
          <span key={n} className="flex items-center gap-2 rounded-lg border border-white/80 bg-white px-3 py-1.5 text-xs text-foreground shadow-sm">
            <span className="h-px w-4 bg-accent/60" />
            {n}
            <span className="ml-1 font-mono text-[10px] text-accent">tax-aware</span>
          </span>
        ))}
      </div>
    </div>
  )
}

function Strategy() {
  return (
    <Panel className="w-72">
      <p className={label}>Build once, run at scale</p>
      <div className="mt-3 flex flex-col gap-2 text-xs">
        {[
          ['Strategy', 'Core growth'],
          ['Rules', 'Tax-aware, 5% bands'],
          ['Deploy to', '1,200 accounts'],
        ].map(([k, v]) => (
          <div key={k} className="flex items-center justify-between rounded-lg bg-foreground/5 px-3 py-2">
            <span className="text-muted-foreground">{k}</span>
            <span className="font-medium text-foreground">{v}</span>
          </div>
        ))}
      </div>
    </Panel>
  )
}

// Second, smaller panel shown beside the main one on wide desktop cards, so the card is filled instead of leaving empty sides.
function List({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <Panel className="w-64">
      <p className={label}>{title}</p>
      <ul className="mt-3 flex flex-col gap-2 text-xs">
        {rows.map(([k, v]) => (
          <li key={k} className="flex items-center justify-between gap-3 rounded-lg bg-foreground/5 px-3 py-2">
            <span className="text-muted-foreground">{k}</span>
            <span className="font-medium text-foreground">{v}</span>
          </li>
        ))}
      </ul>
    </Panel>
  )
}

const SECONDARY: Record<NodeKey, () => ReactNode> = {
  planning: () => <List title="Goals" rows={[['Retire at 62', 'Funded'], ['College · 2031', 'On track'], ['Legacy', 'Review']]} />,
  trading: () => <List title="Trade queue" rows={[['Tax-loss harvest', '14 lots'], ['Model drift', '3 accounts'], ['Trades staged', '38']]} />,
  reporting: () => <List title="Client portal" rows={[['New documents', '3'], ['Portfolio', '$1.24M'], ['Last viewed', 'Today']]} />,
  integrations: () => <List title="Sync" rows={[['CRM contacts', '1,204'], ['Custodian feed', '2 min ago'], ['Planning data', 'Up to date']]} />,
  data: () => <List title="Capacity" rows={[['Advisors at limit', '4'], ['Open seats', '11'], ['Avg. book', '$82M']]} />,
  managed: () => <List title="Managed accounts" rows={[['Handed off', '212'], ['Still yours', '88'], ['One view', 'Yes']]} />,
  uma: () => <List title="Tax overlay" rows={[['Losses harvested', '$18.4k'], ['Wash-sale flags', '0'], ['Households', '3']]} />,
  strategy: () => <List title="Rollout" rows={[['Accounts live', '1,200'], ['Rebalance bands', '5%'], ['Next run', 'Tonight']]} />,
}

const VISUALS: Record<NodeKey, () => ReactNode> = {
  planning: Planning,
  trading: Trading,
  reporting: Reporting,
  integrations: Integrations,
  data: Data,
  managed: Managed,
  uma: Uma,
  strategy: Strategy,
}

export function NodeVisual({ node, wide = false }: { node: NodeKey; wide?: boolean }) {
  const V = VISUALS[node]
  const S = SECONDARY[node]
  return (
    <div aria-hidden className="pointer-events-none relative -mx-5 mt-6 -mb-5 flex sm:-mx-7 sm:-mb-7 h-64 items-start justify-center gap-5 overflow-hidden px-6 pt-6 [mask-image:linear-gradient(to_bottom,black_60%,transparent)] lg:absolute lg:inset-x-0 lg:top-36 lg:-bottom-7 lg:mt-0 lg:mb-0 lg:h-auto">
      <V />
      {wide && (
        <div className="mt-10 hidden lg:block">
          <S />
        </div>
      )}
    </div>
  )
}
