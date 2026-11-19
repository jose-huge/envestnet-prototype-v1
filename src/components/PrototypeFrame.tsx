import { useState } from 'react'
import { ChevronDown, Monitor, Smartphone, TriangleAlert } from 'lucide-react'
import { cn } from '@/lib/utils'
import { MobileShowcase } from '@/showcase/MobileShowcase'

type View = 'desktop' | 'mobile'

// Presentation shell. The prototype runs inside an iframe (src "?embed=1") so it gets real viewport widths: media queries,
// the phone menu and the 3D scene all respond as they would on a device. Desktop shows it full size; Mobile is a staged
// presentation (src/showcase) with the live phone pinned and cards fanning out of it as you scroll.
// Open the prototype directly with ?embed=1 (or ?toolbar=0) to skip this shell.
export function PrototypeFrame() {
  const [view, setView] = useState<View>('mobile')
  const [hidden, setHidden] = useState(false)
  const src = `${window.location.pathname}?embed=1`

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

  return (
    <div className="fixed inset-0 flex flex-col bg-[#12161a]">
      {!hidden && (
        <div className="flex min-h-12 shrink-0 flex-wrap items-center gap-x-4 gap-y-1 border-b border-[#d6dce2] bg-white px-4 py-1.5 text-[#1d242b]">
          {/* One alert: the label and the explanation together. */}
          <div role="note" className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg border border-warn/30 bg-warn/12 px-3 py-1.5">
            <TriangleAlert className="size-3.5 shrink-0 text-warn" aria-hidden />
            <p className="min-w-0 text-xs leading-snug text-[#4d5a67]">
              <span className="mr-1.5 font-mono text-[10px] font-semibold tracking-wide text-warn uppercase">High-fi wireframe</span>
              Shows structure, content and flow. This is not a design, and it does not recommend changes to Envestnet’s new brand or design.
            </p>
          </div>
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

      <div className="min-h-0 flex-1">
        {view === 'desktop' ? (
          <iframe title="Envestnet homepage prototype" src={src} className="size-full border-0 bg-background" />
        ) : (
          <MobileShowcase src={`${src}&showcase=1`} />
        )}
      </div>
    </div>
  )
}
