import { useEffect, useRef } from 'react'
import { PersonaTopBar } from '@/components/MegaMenuB'
import { Feature, ResultList, SearchField, type Props } from '@/components/SiteSearch'
import { isActive, runFind } from '@/data/find'

// Exploration B search: a panel in the same space as the menu, under the same "I'm … I want to …" row. Under it, the search field and
// results on the left and the featured piece that fits on the right, with the search field spread across the whole bottom. Phones get
// the same body, stacked, with the field first so it stays within reach.

export function SearchBodyB({ find, setFind, id, autoFocus = true }: Props & { id: string; autoFocus?: boolean }) {
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => { if (autoFocus) input.current?.focus({ preventScroll: true }) }, [autoFocus])
  const count = isActive(find) ? runFind(find).length : 0
  return (
    <>
      <PersonaTopBar find={find} setFind={setFind} status={find.role || find.use ? `${count} ${count === 1 ? 'match' : 'matches'}` : 'Choose either one to narrow the results.'} />

      <div className="flex flex-col gap-6 lg:gap-8">
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-10">
          <section aria-label="Results" className="min-w-0">
            <ResultList find={find} setFind={setFind} />
          </section>
          <Feature find={find} className="lg:h-auto" />
        </div>
        <section aria-label="Search" className="min-w-0 border-t pt-5 max-lg:order-first max-lg:border-t-0 max-lg:pt-0">
          <label htmlFor={`${id}-q`} className="block font-display text-lg font-semibold tracking-tight lg:text-xl">
            What do you need to get done?{' '}
            <span className="font-sans text-sm font-normal tracking-normal text-muted-foreground">Search by name or topic. Anything you picked above narrows what comes back.</span>
          </label>
          <SearchField find={find} setFind={setFind} id={id} inputRef={input} large className="mt-3" />
        </section>
      </div>
    </>
  )
}

export function SearchPanelB({ id, ...props }: { id: string } & Props) {
  return (
    <div id={id} className="mega-in absolute top-full inset-x-0 border-b bg-background shadow-xl shadow-black/10">
      <div className="mx-auto max-h-[calc(100svh-4.5rem)] max-w-7xl overflow-y-auto px-4 pt-6 pb-5 sm:px-6">
        <SearchBodyB {...props} id="find-b" />
        <p className="mt-5 font-mono text-[10px] tracking-[0.08em] text-muted-foreground uppercase">Sample search · Results and labels are placeholders</p>
      </div>
    </div>
  )
}
