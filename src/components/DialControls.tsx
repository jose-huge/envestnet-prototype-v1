import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { STOPS, type DialState, type Role } from '@/data/dial'
import { cn } from '@/lib/utils'

export function StopSlider({
  dial,
  setDial,
  compact = false,
}: {
  dial: DialState
  setDial: (n: Partial<DialState>) => void
  compact?: boolean
}) {
  return (
    <div className="w-full">
      <Slider
        value={[dial.stop]}
        min={0}
        max={STOPS.length - 1}
        step={1}
        onValueChange={([v]) => setDial({ stop: v })}
        aria-label="How much do you want to run yourself?"
        aria-valuetext={STOPS[dial.stop].label}
      />
      {/* Ticks sit exactly under each stop (0%, 33%, 66%, 100%), not in equal columns */}
      <div className={cn('relative mt-3 h-4 text-xs', compact && 'mt-2 text-[11px]')}>
        {STOPS.map((s, i) => {
          const pct = (i / (STOPS.length - 1)) * 100
          return (
            <button
              key={s.key}
              type="button"
              onClick={() => setDial({ stop: i })}
              style={{ left: `${pct}%` }}
              className={cn(
                'absolute top-0 whitespace-nowrap transition-colors hover:text-foreground',
                i === 0 ? 'translate-x-0' : i === STOPS.length - 1 ? '-translate-x-full' : '-translate-x-1/2',
                i === dial.stop ? 'text-foreground font-medium' : 'text-muted-foreground',
              )}
            >
              {s.tick}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function RoleToggle({ dial, setDial, className }: { dial: DialState; setDial: (n: Partial<DialState>) => void; className?: string }) {
  return (
    <ToggleGroup
      type="single"
      value={dial.role}
      onValueChange={(v) => v && setDial({ role: v as Role })}
      aria-label="I'm looking as"
      className={className}
    >
      <ToggleGroupItem value="advisor">An advisor</ToggleGroupItem>
      <ToggleGroupItem value="leader">A firm leader</ToggleGroupItem>
    </ToggleGroup>
  )
}

export function ClientSwitch({ dial, setDial, id = 'client-switch' }: { dial: DialState; setDial: (n: Partial<DialState>) => void; id?: string }) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-center justify-between gap-3 text-sm">
      <span>My firm already uses Envestnet</span>
      <Switch id={id} checked={dial.client} onCheckedChange={(c) => setDial({ client: c })} />
    </label>
  )
}
