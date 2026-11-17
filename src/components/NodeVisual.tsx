import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { ArrowRight, Check, Link2, Sparkles } from 'lucide-react'
import type { NodeKey } from '@/data/dial'
import { usePrefersReducedMotion } from '@/lib/motion'
import { cn } from '@/lib/utils'

// The data on each card animates in when the card comes into view (bars grow, the ring fills, numbers count up, rows rise)
// and resets when it leaves, so it plays again. The motion is CSS keyed off data-play on the root (see .nv in index.css);
// numbers count in JS. Reduced motion shows everything at rest.
const Play = createContext(true)
const d = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties

function Count({ to, decimals = 0, prefix = '', suffix = '', delay = 0 }: { to: number; decimals?: number; prefix?: string; suffix?: string; delay?: number }) {
  const play = useContext(Play)
  const [v, setV] = useState(play ? to : 0)
  useEffect(() => {
    if (!play) {
      setV(0)
      return
    }
    let raf = 0
    const t0 = performance.now() + delay
    const tick = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - t0) / 1100))
      setV(to * (1 - Math.pow(1 - k, 3)))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [play, to, delay])
  return (
    <span className="tabular-nums">
      {prefix}
      {v.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  )
}

// A value like "1,204", "$18.4k" or "38" counts up; anything else ("Funded", "2 min ago") just shows.
function Val({ v, delay = 0 }: { v: string; delay?: number }) {
  const m = /^(\$?)([\d,]+(?:\.\d+)?)(.*)$/.exec(v)
  if (!m || /\d/.test(m[3])) return <>{v}</>
  const n = Number(m[2].replace(/,/g, ''))
  return <Count to={n} decimals={(m[2].split('.')[1] ?? '').length} prefix={m[1]} suffix={m[3]} delay={delay} />
}

// Placeholder product graphics for the "How it connects" cards. Sample data, drawn in HTML so they reskin with the theme.
// Swap each for real product UI or illustration when design lands.

function Panel({ className, children, a, delay = 0 }: { className?: string; children: ReactNode; a?: 'pop' | 'rise'; delay?: number }) {
  return (
    <div data-a={a} style={a ? d(delay) : undefined} className={cn('rounded-2xl border border-white/70 bg-white p-4 shadow-[0_8px_30px_-12px_rgba(20,30,40,0.25)] ring-4 ring-white/40', className)}>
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
        <div data-a="ring" className="grid size-16 shrink-0 place-items-center rounded-full" style={{ '--to': 87, background: 'conic-gradient(var(--accent) 0 calc(var(--nv-p) * 1%), color-mix(in oklch, var(--accent) 15%, transparent) calc(var(--nv-p) * 1%) 100%)' } as CSSProperties}>
          <span className="grid size-12 place-items-center rounded-full bg-white font-display text-lg font-semibold text-foreground"><Count to={87} suffix="%" /></span>
        </div>
        <div data-a="rise" style={d(500)} className="min-w-0 text-sm">
          <p className="font-medium text-foreground">On track</p>
          <p className="text-xs text-muted-foreground">Plan data fills the proposal</p>
        </div>
      </div>
      <div data-a="rise" style={d(800)} className="mt-3 flex items-center justify-between rounded-lg bg-accent/10 px-3 py-2 text-xs text-foreground">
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
        <span data-a="pop" style={d(900)} className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-medium text-accent">Ready</span>
      </div>
      <ul className="mt-3 flex flex-col gap-2.5">
        {rows.map(([name, drift, off], i) => (
          <li key={name} className="flex items-center gap-3 text-xs">
            <span className="w-24 shrink-0 text-foreground">{name}</span>
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-foreground/10">
              <span data-a="x" className={cn('block h-full rounded-full', off ? 'bg-accent' : 'bg-accent/40')} style={{ width: `${drift + 20}%`, ...d(i * 120) }} />
            </span>
            <span className="w-8 text-right font-mono text-muted-foreground"><Count to={drift / 10} decimals={1} suffix="%" delay={i * 120} /></span>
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
      <p className="mt-2 font-display text-2xl font-semibold text-foreground"><Count to={1.24} decimals={2} prefix="$" suffix="M" /></p>
      <p data-a="rise" style={d(600)} className="text-xs text-accent">+<Count to={4.2} decimals={1} suffix="%" delay={600} /> this quarter</p>
      <div className="mt-3 flex h-16 items-end gap-2">
        {bars.map((h, i) => (
          <span key={i} data-a="y" className={cn('flex-1 rounded-t-md', i === bars.length - 1 ? 'bg-accent' : 'bg-accent/30')} style={{ height: `${h}%`, ...d(200 + i * 90) }} />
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
        <span data-a="rise" style={d(0)} className={chip}>Your CRM</span>
        <span data-a="rise" style={d(120)} className={chip}>Custodian</span>
        <span data-a="rise" style={d(240)} className={chip}>Planning</span>
      </div>
      <div className="flex flex-col items-center gap-1 text-accent">
        <Link2 className="size-4" />
        <span data-a="x" style={d(450)} className="h-px w-8 bg-accent/50" />
      </div>
      <Panel a="pop" delay={650} className="grid size-24 place-items-center p-0 text-center">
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
          <li key={t} data-a="rise" style={d(150 + i * 140)} className={cn('flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-foreground', i === 0 ? 'bg-accent/15' : 'bg-foreground/5')}>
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
        <span data-a="pop" style={d(900)} className="flex items-center gap-1 text-[10px] font-medium text-accent"><Check className="size-3" />Managed for you</span>
      </div>
      <div className="mt-3 flex h-3 overflow-hidden rounded-full">
        {parts.map(([n, w, c], i) => (
          <span key={n} data-a="x" className={c} style={{ width: `${w}%`, ...d(i * 150) }} />
        ))}
      </div>
      <div className="mt-3 flex justify-between text-xs text-muted-foreground">
        {parts.map(([n, w], i) => (
          <span key={n}>{n} <b className="font-medium text-foreground"><Count to={w} suffix="%" delay={i * 150} /></b></span>
        ))}
      </div>
    </Panel>
  )
}

function Uma() {
  return (
    <div className="flex items-center gap-3">
      <Panel a="pop" className="grid w-24 place-items-center py-5 text-center">
        <span className="font-display text-sm font-semibold text-foreground">One model</span>
      </Panel>
      <div className="flex flex-col gap-1.5">
        {['Household A', 'Household B', 'Household C'].map((n, i) => (
          <span key={n} data-a="rise" style={d(250 + i * 130)} className="flex items-center gap-2 rounded-lg border border-white/80 bg-white px-3 py-1.5 text-xs text-foreground shadow-sm">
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
        ].map(([k, v], i) => (
          <div key={k} data-a="rise" style={d(i * 140)} className="flex items-center justify-between rounded-lg bg-foreground/5 px-3 py-2">
            <span className="text-muted-foreground">{k}</span>
            <span className="font-medium text-foreground">{i === 2 ? <><Count to={1200} delay={i * 140} /> accounts</> : v}</span>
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
        {rows.map(([k, v], i) => (
          <li key={k} data-a="rise" style={d(300 + i * 130)} className="flex items-center justify-between gap-3 rounded-lg bg-foreground/5 px-3 py-2">
            <span className="text-muted-foreground">{k}</span>
            <span className="font-medium text-foreground"><Val v={v} delay={300 + i * 130} /></span>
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

// `play` drives it from outside (the Mobile stage's fan cards); without it the card plays when it scrolls or swipes into view.
export function NodeVisual({ node, wide = false, play }: { node: NodeKey; wide?: boolean; play?: boolean }) {
  const V = VISUALS[node]
  const S = SECONDARY[node]
  const root = useRef<HTMLDivElement>(null)
  const reduced = usePrefersReducedMotion()
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = root.current
    if (play !== undefined || !el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.4) setSeen(true)
        else if (!e.isIntersecting) setSeen(false)
      },
      { threshold: [0, 0.4] },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [play])
  const on = reduced || (play ?? seen)
  return (
    <Play.Provider value={on}>
    <div ref={root} data-play={on ? '1' : '0'} aria-hidden className="nv pointer-events-none relative -mx-5 mt-6 -mb-5 flex sm:-mx-7 sm:-mb-7 h-64 items-start justify-center gap-5 overflow-hidden px-6 pt-6 [mask-image:linear-gradient(to_bottom,black_60%,transparent)] lg:absolute lg:inset-x-0 lg:top-36 lg:-bottom-7 lg:mt-0 lg:mb-0 lg:h-auto">
      <V />
      {wide && (
        <div className="mt-10 hidden lg:block">
          <S />
        </div>
      )}
    </div>
    </Play.Provider>
  )
}
