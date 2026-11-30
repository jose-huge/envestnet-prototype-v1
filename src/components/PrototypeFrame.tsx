import { useState } from 'react'
import { ChevronDown, Monitor, Smartphone } from 'lucide-react'
import { cn } from '@/lib/utils'
import { withWhitelabel } from '@/lib/whitelabel'
import { withNav } from '@/lib/navVariant'
import { WireframeNote } from '@/components/WireframeNote'
import { MobileShowcase } from '@/showcase/MobileShowcase'
import { BAR, HideButton, type ChromeProps } from '@/showcase/chrome'

type View = 'desktop' | 'mobile'

// Presentation shell. The prototype runs inside an iframe (src "?embed=1") so it gets real viewport widths: media queries,
// the phone menu and the 3D scene all respond as they would on a device. Desktop shows it full size; Mobile is a staged
// presentation (src/showcase) with the live phone pinned and cards fanning out of it as you scroll.
// Open the prototype directly with ?embed=1 (or ?toolbar=0) to skip this shell.
// Embedded: inside the demos shell (src/showcase/DemosShell). The shell shows the wireframe note across the top, so the
// controls move to a bottom bar that matches the other demos, and the shell decides when they show.
export function PrototypeFrame({ embedded = false, controls = true, onHide }: { embedded?: boolean } & ChromeProps = {}) {
  const [view, setView] = useState<View>('mobile')
  const [hidden, setHidden] = useState(false)
  const src = withNav(withWhitelabel(`${window.location.pathname}?embed=1`))

  const seg = (v: View, label: string, icon: React.ReactNode) => (
    <button
      type="button"
      role="radio"
      aria-checked={view === v}
      onClick={() => setView(v)}
      className={cn(
        'inline-flex h-7 items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors',
        view === v ? 'bg-[#1d242b] text-white' : 'text-[#5d6975] hover:text-[#1d242b]',
      )}
    >
      {icon}
      {label}
    </button>
  )
  const stage = (
    <div className="min-h-0 flex-1">
      {view === 'desktop' ? (
        <iframe title="Envestnet homepage prototype" src={src} className="size-full border-0 bg-background" />
      ) : (
        <MobileShowcase src={`${src}&showcase=1`} />
      )}
    </div>
  )

  if (embedded) {
    return (
      <div className="absolute inset-0 flex flex-col bg-[#12161a]">
        {stage}
        {controls && (
          <div className={cn(BAR, 'text-[#1d242b]')}>
            <div role="radiogroup" aria-label="Preview size" className="flex gap-1 rounded-lg border border-black/15 p-0.5">
              {seg('desktop', 'Desktop', <Monitor className="size-3.5" />)}
              {seg('mobile', 'Mobile', <Smartphone className="size-3.5" />)}
            </div>
            <span className="text-[#4d5a67]/70">Mobile is the staged presentation · Desktop is the full homepage · H hide</span>
            {onHide && <HideButton onClick={onHide} />}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="fixed inset-0 flex flex-col bg-[#12161a]">
      {!hidden && (
        <div className="flex min-h-12 shrink-0 flex-wrap items-center gap-x-4 gap-y-1 border-b border-[#d6dce2] bg-white px-4 py-1.5 text-[#1d242b]">
          <WireframeNote />
          <div role="radiogroup" aria-label="Preview size" className="flex gap-1 rounded-lg border border-[#d6dce2] bg-[#e7ebef] p-0.5">
            {seg('desktop', 'Desktop', <Monitor className="size-3.5" />)}
            {seg('mobile', 'Mobile', <Smartphone className="size-3.5" />)}
          </div>
          <button type="button" onClick={() => setHidden(true)} className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs text-[#5d6975] transition-colors hover:text-[#1d242b]" aria-label="Hide toolbar">
            Hide <ChevronDown className="size-3.5 rotate-180" />
          </button>
        </div>
      )}
      {hidden && (
        <button
          type="button"
          onClick={() => setHidden(false)}
          className="absolute top-2 right-2 z-10 inline-flex h-7 items-center gap-1 rounded-full border border-[#d6dce2] bg-white px-3 text-[11px] text-[#5d6975] shadow-md transition-colors hover:text-[#1d242b]"
        >
          Show toolbar <ChevronDown className="size-3.5" />
        </button>
      )}
      {stage}
    </div>
  )
}
