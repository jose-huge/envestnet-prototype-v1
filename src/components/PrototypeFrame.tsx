import { useState } from 'react'
import { ChevronDown, Contrast, Monitor, Palette, Smartphone, TriangleAlert } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

type View = 'desktop' | 'mobile'

// Presentation shell. The prototype runs inside an iframe (src "?embed=1") so Desktop and Mobile are
// real viewport widths: media queries, the phone menu and the 3D scene all respond as they would on a device.
// Open the prototype directly with ?embed=1 (or ?toolbar=0) to skip this shell.
export function PrototypeFrame() {
  const [view, setView] = useState<View>('desktop')
  const [hidden, setHidden] = useState(false)
  // Color or black & white: a quick way to review the wireframe without the visual design. Applies to the whole preview.
  const [mono, setMono] = useState(false)
  const frameStyle = { filter: mono ? 'grayscale(1)' : 'none', transition: 'filter 0.4s ease' }
  const src = `${window.location.pathname}?embed=1`

  const seg = (v: View, label: string, icon: React.ReactNode) => (
    <button
      type="button"
      role="radio"
      aria-checked={view === v}
      onClick={() => setView(v)}
      className={cn(
        'inline-flex h-7 items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors',
        view === v ? 'bg-[#0a1e2d] text-white' : 'text-[#566b7d] hover:text-[#0a1e2d]',
      )}
    >
      {icon}
      {label}
    </button>
  )

  return (
    <div className="fixed inset-0 flex flex-col bg-[#020f1c]">
      {!hidden && (
        <div className="flex min-h-12 shrink-0 flex-wrap items-center gap-x-4 gap-y-1 border-b border-[#dbe4ec] bg-white px-4 py-1.5 text-[#0a1e2d]">
          <Badge variant="warn" className="shrink-0 gap-1.5 px-2.5 font-mono text-[10px] tracking-wide uppercase"><TriangleAlert className="size-3" aria-hidden />High-fi wireframe</Badge>
          <p className="min-w-0 flex-1 text-xs leading-snug text-[#3f566b]">
            Shows structure, content and flow. This is not a design, and it does not recommend changes to Envestnet’s design.
          </p>
          <div role="radiogroup" aria-label="Preview size" className="flex gap-1 rounded-lg border border-[#dbe4ec] bg-[#eef3f8] p-0.5">
            {seg('desktop', 'Desktop', <Monitor className="size-3.5" />)}
            {seg('mobile', 'Mobile', <Smartphone className="size-3.5" />)}
          </div>
          <div role="radiogroup" aria-label="Color" className="flex gap-1 rounded-lg border border-[#dbe4ec] bg-[#eef3f8] p-0.5">
            {[[false, 'Color', <Palette key="c" className="size-3.5" />], [true, 'B&W', <Contrast key="m" className="size-3.5" />]].map(([v, label, icon]) => (
              <button
                key={String(label)}
                type="button"
                role="radio"
                aria-checked={mono === v}
                onClick={() => setMono(v as boolean)}
                className={cn('inline-flex h-7 items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors', mono === v ? 'bg-[#0a1e2d] text-white' : 'text-[#566b7d] hover:text-[#0a1e2d]')}
              >
                {icon}
                {label as string}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setHidden(true)} className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs text-[#566b7d] transition-colors hover:text-[#0a1e2d]" aria-label="Hide toolbar">
            Hide <ChevronDown className="size-3.5 rotate-180" />
          </button>
        </div>
      )}
      {hidden && (
        <button
          type="button"
          onClick={() => setHidden(false)}
          className="absolute top-2 right-2 z-10 inline-flex h-7 items-center gap-1 rounded-full border border-[#dbe4ec] bg-white px-3 text-[11px] text-[#566b7d] shadow-md transition-colors hover:text-[#0a1e2d]"
        >
          Show toolbar <ChevronDown className="size-3.5" />
        </button>
      )}

      <div className={cn('min-h-0 flex-1', view === 'mobile' && 'grid place-items-center overflow-auto bg-[radial-gradient(60%_80%_at_50%_0%,oklch(0.3_0.06_240/0.4),transparent_70%)] p-4')}>
        {view === 'desktop' ? (
          <iframe title="Envestnet homepage prototype" src={src} style={frameStyle} className="size-full border-0 bg-background" />
        ) : (
          <div className="h-full max-h-[844px] w-[390px] max-w-full overflow-hidden rounded-[2rem] border-[6px] border-[#1c3347] bg-background shadow-2xl shadow-black/50">
            <iframe title="Envestnet homepage prototype, mobile" src={src} style={frameStyle} className="size-full border-0 bg-background" />
          </div>
        )}
      </div>
    </div>
  )
}
