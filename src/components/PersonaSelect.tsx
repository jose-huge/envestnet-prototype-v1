import { useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ANY, ROLE_OPTIONS, USE_OPTIONS, rolePhrase, usePhrase, type FindRole, type FindState, type FindUse } from '@/data/find'

// "I'm …" and "I want to …" as bordered selects, the way Webflow's menu shows "I'm a Marketer" and Onebrief's shows its language picker.
// Used in explorations B (foot of the menu) and C (top right of the overlay). The other exploration uses the dotted inline version.

function PersonaSelect({ label, ariaLabel, value, options, onSelect, up = false, align = 'left' }: {
  label: string
  ariaLabel: string
  value: string
  options: { value: string; label: string }[]
  onSelect: (v: string) => void
  up?: boolean
  align?: 'left' | 'right'
}) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLSpanElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const away = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', away)
    return () => document.removeEventListener('mousedown', away)
  }, [open])

  return (
    <span
      ref={root}
      className="relative inline-block"
      // Escape closes this list first. The panel around it stays open until the next Escape.
      onKeyDown={(e) => { if (open && e.key === 'Escape') { e.stopPropagation(); setOpen(false); trigger.current?.focus() } }}
    >
      <button
        ref={trigger}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${ariaLabel}: ${label}`}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'inline-flex h-10 max-w-[min(20rem,70vw)] max-sm:max-w-[calc(100vw-2rem)] items-center gap-2 rounded-lg border bg-card px-3.5 text-sm text-foreground transition-colors outline-none hover:border-cta/50 focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-reduce:transition-none',
          open && 'border-cta/60',
        )}
      >
        <span className="truncate">{label}</span>
        <ChevronDown aria-hidden className={cn('size-4 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none', open && 'rotate-180')} />
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label={ariaLabel}
          className={cn(
            'absolute z-30 w-max max-w-[calc(100vw-2rem)] min-w-52 rounded-lg border bg-popover p-1 text-sm text-popover-foreground shadow-xl',
            up ? 'bottom-full mb-2' : 'top-full mt-2',
            align === 'right' ? 'right-0' : 'left-0',
          )}
        >
          {options.map((o) => (
            <li key={o.value} role="option" aria-selected={o.value === value}>
              <button
                type="button"
                onClick={() => { onSelect(o.value); setOpen(false); trigger.current?.focus() }}
                className={cn('w-full rounded-md px-3 py-2 text-left transition-colors hover:bg-secondary', o.value === value && 'font-medium text-cta')}
              >
                {o.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </span>
  )
}

export function PersonaBar({ find, setFind, up = false, align = 'left', className }: {
  find: FindState
  setFind: (n: Partial<FindState>) => void
  up?: boolean
  align?: 'left' | 'right'
  className?: string
}) {
  return (
    <div className={cn('flex flex-wrap items-center gap-x-2.5 gap-y-2 text-sm', className)}>
      <span className="text-foreground/90">I’m</span>
      <PersonaSelect
        ariaLabel="I’m"
        label={rolePhrase(find)}
        value={find.role ?? ANY}
        options={ROLE_OPTIONS}
        up={up}
        align={align}
        onSelect={(v) => setFind({ role: v === ANY ? null : (v as FindRole) })}
      />
      <span className="ml-1 text-foreground/90">I want to</span>
      <PersonaSelect
        ariaLabel="I want to"
        label={usePhrase(find)}
        value={find.use ?? ANY}
        options={USE_OPTIONS}
        up={up}
        align={align}
        onSelect={(v) => setFind({ use: v === ANY ? null : (v as FindUse) })}
      />
    </div>
  )
}
