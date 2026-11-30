import { useState } from 'react'
import { ArrowUpRight, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CardView } from '@/components/MegaMenu'
import { PersonaBar } from '@/components/PersonaSelect'
import { BLURBS, NAV_CATEGORIES, type NavCategory } from '@/data/nav'
import { fitsChoice, type FindState } from '@/data/find'

// Exploration B, after Webflow's menu. The lists run the full width of the panel and two wide cards sit under them. "I'm … I want
// to …" sits across the top of Solutions, Products & Platform and Search, and stays put as the visitor moves between them: what
// they choose there decides which solutions, products and search results show. Insights & Proof and About are the same for everyone.

const mono = 'font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase'

// The persona row, shared by the menu panels and the search panel. Status sits at the right, with a way to start over.
export function PersonaTopBar({ find, setFind, status }: { find: FindState; setFind: (n: Partial<FindState>) => void; status?: string }) {
  const chosen = !!(find.role || find.use)
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b pb-5">
      <PersonaBar find={find} setFind={setFind} />
      <p className="flex items-center gap-3 text-sm text-muted-foreground" role="status">
        {status}
        {chosen && (
          <button type="button" onClick={() => setFind({ role: null, use: null })} className="rounded-md text-foreground underline decoration-dotted underline-offset-4 outline-none hover:text-cta focus-visible:ring-[3px] focus-visible:ring-ring/50">
            Show everything
          </button>
        )}
      </p>
    </div>
  )
}

function ListButton({ children }: { children: React.ReactNode }) {
  // Inert, like the rest of the prototype's navigation.
  return (
    <button type="button" className="block w-full rounded-md py-1.5 text-left font-display text-[22px] leading-tight tracking-tight text-foreground/90 transition-colors outline-none hover:text-cta focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-reduce:transition-none">
      {children}
    </button>
  )
}

// A single list becomes a row of tiles, one per item, so the row fills the width: a title, one line about it and an arrow.
function Tile({ title }: { title: string }) {
  return (
    <button type="button" className="group flex h-full w-full flex-col rounded-xl border border-transparent p-4 text-left outline-none transition-colors hover:border-border hover:bg-secondary/60 focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-reduce:transition-none">
      <span className="font-display text-xl leading-tight font-semibold tracking-tight text-foreground/90 group-hover:text-cta">{title}</span>
      <span className="mt-1.5 text-sm text-muted-foreground">{BLURBS[title]}</span>
      <ArrowUpRight aria-hidden className="mt-auto size-4 self-end text-muted-foreground transition-colors group-hover:text-cta motion-reduce:transition-none" />
    </button>
  )
}

// What a category shows for the current choices. Solutions and Products & Platform follow the persona row; Insights & Proof and About
// don't. Shared by the desktop panel and the phone accordion.
function filterCategory(category: NavCategory, find: FindState) {
  const personal = category.key === 'solutions' || category.key === 'products'
  const total = category.columns.reduce((n, c) => n + c.items.length, 0)
  const columns = category.columns.map((c) => ({ ...c, items: personal ? c.items.filter((i) => fitsChoice(i, find)) : c.items }))
  const shown = columns.reduce((n, c) => n + c.items.length, 0)
  const status = find.role || find.use ? `Showing ${shown} of ${total}` : 'Choose either one to narrow this list.'
  return { personal, total, columns, shown, status }
}

export function MegaPanelB({ id, category, find, setFind }: {
  id: string
  category: NavCategory
  find: FindState
  setFind: (n: Partial<FindState>) => void
}) {
  const { personal, columns, shown, status } = filterCategory(category, find)
  const grouped = category.columns.length > 1
  const stacked = category.key === 'products'
  const tiles = columns.flatMap((c) => c.items)
  // Replays the list's entrance when the choices change, so the change is easy to see.
  const listKey = `${find.role}-${find.use}`

  return (
    <div id={id} className="mega-in absolute top-full inset-x-0 border-b bg-background shadow-xl shadow-black/10">
      <div className="mx-auto max-h-[calc(100svh-4.5rem)] max-w-7xl overflow-y-auto px-4 pt-6 pb-5 sm:px-6">
        {personal && <PersonaTopBar find={find} setFind={setFind} status={status} />}

        {/* Same card design as every other panel. Products & Platform is crowded, so its two cards pile up on the far right; the rest
            put two equal cards under the row of tiles. */}
        <div className={cn(stacked && 'grid gap-8 lg:grid-cols-[minmax(0,2.5fr)_minmax(0,1.3fr)]')}>
          <div key={listKey} className={personal ? 'mega-in' : undefined}>
            {shown === 0 ? (
              <p className="py-6 text-muted-foreground">Nothing here fits that combination yet. Try a different job, or show everything.</p>
            ) : grouped ? (
              <div className="grid grid-cols-3 gap-x-8">
                {columns.map((c) => (
                  <div key={c.heading}>
                    <p className={`${mono} mb-2`}>{c.heading}</p>
                    {c.items.length > 0 ? (
                      <ul>
                        {c.items.map((label) => <li key={label}><ListButton>{label}</ListButton></li>)}
                      </ul>
                    ) : (
                      <p className="py-1.5 text-sm text-muted-foreground">Nothing here for this choice.</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="-mx-4 grid gap-2" style={{ gridTemplateColumns: `repeat(${tiles.length}, minmax(0, 1fr))` }}>
                {tiles.map((label) => <Tile key={label} title={label} />)}
              </div>
            )}
          </div>

          {stacked && (
            <div className="grid grid-rows-2 gap-4">
              {category.cards.map((c) => <CardView key={c.title} card={c} />)}
            </div>
          )}
        </div>
        {!stacked && (
          <div className="mt-8 grid grid-cols-2 gap-4 [&>*]:h-44">
            {category.cards.map((c) => <CardView key={c.title} card={c} />)}
          </div>
        )}
        <p className="mt-5 font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">Sample menu · Labels are placeholders</p>
      </div>
    </div>
  )
}

// Phones: the same menu as accordions. Solutions and Products & Platform open with the same "I'm … I want to …" row and show the
// same filtered lists as on desktop. The choices are shared with search.
export function MobileMegaB({ find, setFind }: { find: FindState; setFind: (n: Partial<FindState>) => void }) {
  const [open, setOpen] = useState<NavCategory['key'] | null>('solutions')
  return (
    <div className="mx-auto max-w-7xl">
      <ul>
        {NAV_CATEGORIES.map((c) => {
          const { personal, columns, shown, status } = filterCategory(c, find)
          const grouped = c.columns.length > 1
          return (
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
              {open === c.key && (
                <div id={`m-${c.key}`} className="mega-in pb-4">
                  {personal && <PersonaTopBar find={find} setFind={setFind} status={status} />}
                  {shown === 0 ? (
                    <p className="py-2 text-sm text-muted-foreground">Nothing here fits that combination yet. Try a different job, or show everything.</p>
                  ) : grouped ? (
                    <div className="grid gap-5">
                      {columns.map((col) => (
                        <div key={col.heading}>
                          <p className={`${mono} mb-1`}>{col.heading}</p>
                          {col.items.length > 0 ? (
                            <ul>
                              {col.items.map((label) => (
                                <li key={label}><button type="button" className="block w-full py-1.5 text-left font-display text-lg tracking-tight text-foreground/90">{label}</button></li>
                              ))}
                            </ul>
                          ) : (
                            <p className="py-1 text-sm text-muted-foreground">Nothing here for this choice.</p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <ul className="grid gap-1">
                      {columns.flatMap((col) => col.items).map((label) => (
                        <li key={label}>
                          <button type="button" className="block w-full rounded-lg py-2 text-left">
                            <span className="block font-display text-lg leading-tight font-semibold tracking-tight text-foreground/90">{label}</span>
                            <span className="mt-0.5 block text-sm text-muted-foreground">{BLURBS[label]}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </li>
          )
        })}
      </ul>
      <p className="pt-3 font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">Sample menu · Labels are placeholders</p>
    </div>
  )
}
