import { useEffect, useRef } from 'react'
import { Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { InlineMenu } from '@/components/ForYou'
import {
  ANY, EMPTY_FIND, FIND_SUGGESTIONS, ROLE_OPTIONS, USE_OPTIONS, isActive, pickFeatured, rolePhrase, runFind, usePhrase,
  type FindRole, type FindState, type FindUse,
} from '@/data/find'

// Search is the primary way in. The left third is where visitors start: say who they are ("I'm …") and what they want to do ("I want to …"),
// or search by name if they already know what they want. The right two thirds answer: results, the featured piece that fits, and a way to reach a
// person. The menu stays the same for everyone; this is where personalization lives.

export interface Props {
  find: FindState
  setFind: (n: Partial<FindState>) => void
}

const MAX_RESULTS = 6
export const eyebrow = 'font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase'

export function Feature({ find, className }: { find: FindState; className?: string }) {
  const f = pickFeatured(find)
  return (
    // Inert, like the rest of the prototype's navigation.
    <button type="button" className={cn('dark group relative block min-h-56 w-full overflow-hidden rounded-2xl bg-card text-left text-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 lg:h-full', className)}>
      <img src={f.src} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none" style={{ objectPosition: f.position }} />
      <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/35 to-black/10" />
      <span className="absolute top-3 right-3 rounded-full border border-warn/30 bg-black/40 px-2 py-0.5 font-mono text-[10px] tracking-[0.08em] text-warn uppercase backdrop-blur">FPO</span>
      <span key={f.title} className="mega-in relative flex h-full min-h-56 flex-col justify-end p-5">
        <span className="font-mono text-[10px] tracking-[0.08em] text-foreground/80 uppercase">{f.eyebrow}</span>
        <span className="mt-1 font-display text-2xl leading-tight font-semibold tracking-tight">{f.title}</span>
        <span className="mt-1 text-sm text-foreground/85">{f.text}</span>
        <span className="mt-4 inline-flex h-9 w-fit items-center rounded-full border border-white/60 px-4 text-sm font-medium transition-colors group-hover:bg-white/15 motion-reduce:transition-none">{f.cta}</span>
      </span>
    </button>
  )
}

export function ResultList({ find, setFind }: Pick<Props, 'find' | 'setFind'>) {
  if (!isActive(find)) {
    return (
      <div>
        <p className={eyebrow}>Try searching</p>
        <ul className="mt-2">
          {FIND_SUGGESTIONS.map((s) => (
            <li key={s.label}>
              <button
                type="button"
                onClick={() => setFind({ ...EMPTY_FIND, ...s.state })}
                className="block w-full rounded-md py-2 text-left font-display text-xl leading-tight font-semibold tracking-tight text-foreground/90 transition-colors outline-none hover:text-cta focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-reduce:transition-none"
              >
                {s.label}
              </button>
            </li>
          ))}
        </ul>
      </div>
    )
  }
  const all = runFind(find)
  const shown = all.slice(0, MAX_RESULTS)
  return (
    <div>
      <p className={eyebrow} role="status">
        {all.length === 0 ? 'No matches yet' : `${all.length} ${all.length === 1 ? 'result' : 'results'}${all.length > MAX_RESULTS ? `, showing ${MAX_RESULTS}` : ''}`} · Sample results
      </p>
      {all.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">Try fewer words, or choose a different role or job.</p>
      ) : (
        // Keyed by the result set, so the list plays in again as it narrows.
        <ul key={shown.map((e) => e.title).join('|')} className="mega-in mt-2">
          {shown.map((e) => (
            <li key={`${e.path}-${e.title}`}>
              <button type="button" className="group block w-full rounded-md py-2 text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
                <span className="block font-display text-xl leading-tight font-semibold tracking-tight text-foreground/90 transition-colors group-hover:text-cta motion-reduce:transition-none">{e.title}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">{e.path}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

// The keyword field. Anything chosen in the two selectors narrows what it returns, and the X clears the lot.
export function SearchField({ find, setFind, id, inputRef, className, large = false }: Pick<Props, 'find' | 'setFind'> & { id: string; inputRef: React.RefObject<HTMLInputElement | null>; className?: string; large?: boolean }) {
  return (
    <form role="search" onSubmit={(e) => e.preventDefault()} className={cn('flex items-center gap-3 rounded-xl border bg-card px-4 focus-within:ring-[3px] focus-within:ring-ring/50', large ? 'h-14' : 'h-12', className)}>
      <Search aria-hidden className="size-5 shrink-0 text-muted-foreground" />
      <input
        ref={inputRef}
        id={`${id}-q`}
        type="search"
        value={find.q}
        onChange={(e) => setFind({ q: e.target.value })}
        placeholder="Try “Tamarac” or “direct indexing”"
        autoComplete="off"
        className={cn('min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden', large ? 'text-lg' : 'text-base')}
      />
      {isActive(find) && (
        <button type="button" aria-label="Clear search and choices" onClick={() => { setFind(EMPTY_FIND); inputRef.current?.focus() }} className="grid size-7 place-items-center rounded-md text-muted-foreground hover:text-foreground">
          <X className="size-4" />
        </button>
      )}
    </form>
  )
}

export function SearchBody({ find, setFind, compact = false, autoFocus = false }: Props & { compact?: boolean; autoFocus?: boolean }) {
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => { if (autoFocus) input.current?.focus({ preventScroll: true }) }, [autoFocus])
  const id = compact ? 'find-m' : 'find'

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-x-10 lg:gap-y-8">
      {/* Left third, top: say who you are and what you want. */}
      <section aria-label="Find what fits" className="min-w-0 lg:col-start-1 lg:row-start-1">
        <h2 className={cn('font-display font-semibold tracking-tight', compact ? 'text-xl' : 'text-3xl leading-tight')}>What do you need to get done?</h2>
        <p className="mt-2 text-sm text-muted-foreground">Tell us a little about you, and we’ll show what fits.</p>
        <div className="mt-5 grid gap-3 font-display text-xl leading-snug tracking-tight">
          <p>
            I’m{' '}
            <InlineMenu
              size="lg"
              ariaLabel="I’m"
              label={rolePhrase(find)}
              value={find.role ?? ANY}
              options={ROLE_OPTIONS}
              onSelect={(v) => setFind({ role: v === ANY ? null : (v as FindRole) })}
            />
          </p>
          <p>
            I want to{' '}
            <InlineMenu
              size="lg"
              ariaLabel="I want to"
              label={usePhrase(find)}
              value={find.use ?? ANY}
              options={USE_OPTIONS}
              onSelect={(v) => setFind({ use: v === ANY ? null : (v as FindUse) })}
            />
          </p>
        </div>
      </section>

      {/* Search: on a phone it follows the two selectors. On desktop it spreads across the whole bottom of the panel. */}
      <div className="min-w-0 border-t pt-5 lg:col-span-2 lg:row-start-2">
        <label htmlFor={`${id}-q`} className="block font-display text-lg font-semibold tracking-tight">
          Already know what you’re looking for?{' '}
          <span className="font-sans text-sm font-normal tracking-normal text-muted-foreground">Search by name or topic. Anything you picked above narrows what comes back.</span>
        </label>
        <SearchField find={find} setFind={setFind} id={id} inputRef={input} large={!compact} className="mt-3" />
      </div>

      {/* Right two thirds: results and the featured piece that fits. */}
      <section aria-label="Results" className="min-w-0 lg:col-start-2 lg:row-start-1">
        <div className={cn('grid grid-cols-[minmax(0,1fr)] gap-6', !compact && 'lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-8')}>
          <ResultList find={find} setFind={setFind} />
          <Feature find={find} />
        </div>
      </section>
    </div>
  )
}

// Desktop: a panel under the header, like the menu panels.
export function SearchPanel({ id, ...props }: { id: string } & Props) {
  return (
    <div id={id} className="mega-in absolute top-full inset-x-0 border-b bg-background shadow-xl shadow-black/10">
      <div className="mx-auto max-h-[calc(100svh-4.5rem)] max-w-7xl overflow-y-auto px-4 pt-8 pb-5 sm:px-6">
        <SearchBody {...props} autoFocus />
        <p className="mt-6 font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">Sample search · Results and labels are placeholders</p>
      </div>
    </div>
  )
}
