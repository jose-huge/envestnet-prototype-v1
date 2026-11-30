import { useState } from 'react'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { NAV_CATEGORIES, type NavCard, type NavCategory } from '@/data/nav'

function ItemButton({ children, large }: { children: React.ReactNode; large?: boolean }) {
  // Inert, like the rest of the prototype's navigation: it shows the structure, it doesn't go anywhere.
  return (
    <button
      type="button"
      className={cn(
        'block w-full rounded-md py-1.5 text-left font-display tracking-tight text-foreground/90 transition-colors outline-none hover:text-cta focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-reduce:transition-none',
        large ? 'text-[22px] leading-tight' : 'text-lg',
      )}
    >
      {children}
    </button>
  )
}

function Columns({ category, large, className }: { category: NavCategory; large?: boolean; className?: string }) {
  return (
    <div className={className}>
      {category.columns.map((c, i) => (
        <div key={c.heading ?? i}>
          {c.heading && <p className="mb-2 font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">{c.heading}</p>}
          <ul>
            {c.items.map((label) => (
              <li key={label}><ItemButton large={large}>{label}</ItemButton></li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

// One card design across the whole menu: placeholder art (marked FPO) with a title, a line of text and an arrow that leads to a page on the site.
// Where a card sits depends on how crowded its panel is. See LAYOUT.
function Card({ card }: { card: NavCard }) {
  return (
    <button type="button" className="dark group relative block h-full min-h-44 w-full overflow-hidden rounded-2xl bg-card text-left text-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
      <img src={card.src} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none" style={{ objectPosition: card.position }} />
      <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
      <span className="absolute top-3 right-3 rounded-full border border-warn/30 bg-black/40 px-2 py-0.5 font-mono text-[10px] tracking-[0.08em] text-warn uppercase backdrop-blur">FPO</span>
      <span className="relative flex h-full min-h-44 items-end justify-between gap-4 p-5">
        <span className="min-w-0">
          <span className="block font-display text-2xl leading-tight font-semibold tracking-tight">{card.title}</span>
          <span className="mt-1 block text-sm text-foreground/85">{card.text}</span>
        </span>
        <span className="grid size-10 shrink-0 place-items-center rounded-full border border-foreground/60 transition-colors group-hover:bg-foreground group-hover:text-background motion-reduce:transition-none">
          <ArrowRight aria-hidden className="size-4" />
        </span>
      </span>
    </button>
  )
}

export const CardView = Card

// How each panel is laid out on desktop. Two patterns, one card design:
//  - A crowded panel (Products & Platform has three lists) piles its two cards up on the far right, the same size.
//  - A panel with a single list (Solutions, Insights & Proof, About) puts two equal cards beside it.
const SINGLE = 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1.8fr)_minmax(0,1.8fr)]'
const LAYOUT: Record<NavCategory['key'], { grid: string; stack?: boolean }> = {
  solutions: { grid: SINGLE },
  products: { grid: 'lg:grid-cols-[minmax(0,2.5fr)_minmax(0,1.3fr)]', stack: true },
  insights: { grid: SINGLE },
  about: { grid: SINGLE },
}

// Desktop: the panel for one top-line item, with the lists on the left and the cards filling the rest. The same for every visitor.
export function MegaPanel({ id, category }: { id: string; category: NavCategory }) {
  const layout = LAYOUT[category.key]
  return (
    <div id={id} className="mega-in absolute top-full inset-x-0 border-b bg-background shadow-xl shadow-black/10">
      <div className="mx-auto max-h-[calc(100svh-4.5rem)] max-w-7xl overflow-y-auto px-4 pt-8 pb-5 sm:px-6">
        <div className={cn('grid min-h-72 gap-8', layout.grid)}>
          <Columns category={category} large className={cn('grid gap-x-8', category.columns.length > 1 && 'grid-cols-3')} />
          {layout.stack ? (
            <div className="grid grid-rows-2 gap-4">
              {category.cards.map((c) => <CardView key={c.title} card={c} />)}
            </div>
          ) : (
            category.cards.map((c) => <CardView key={c.title} card={c} />)
          )}
        </div>
        <p className="mt-6 border-t pt-4 font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">Sample menu · Labels are placeholders</p>
      </div>
    </div>
  )
}

// Phones and tablets: each top-line item as an accordion, with its columns stacked.
export function MobileMega() {
  const [open, setOpen] = useState<NavCategory['key'] | null>('solutions')
  return (
    <div className="mx-auto max-w-7xl">
      <ul>
        {NAV_CATEGORIES.map((c) => (
          <li key={c.key} className="border-b">
            <button
              type="button"
              aria-expanded={open === c.key}
              aria-controls={`m-${c.key}`}
              onClick={() => setOpen(open === c.key ? null : c.key)}
              className="flex w-full items-center justify-between py-3.5 text-left font-display text-base font-semibold"
            >
              {c.label}
              <ChevronDown className={cn('size-4 text-muted-foreground transition-transform motion-reduce:transition-none', open === c.key && 'rotate-180')} />
            </button>
            {open === c.key && <Columns category={c} className="mega-in grid gap-5 pb-4" />}
          </li>
        ))}
      </ul>
      <p className="pt-3 font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">Sample menu · Labels are placeholders</p>
    </div>
  )
}
