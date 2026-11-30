import { cn } from '@/lib/utils'
import { BAR, HideButton, type ChromeProps } from '@/showcase/chrome'

// The long term vision: the RIA journey as interactive mobile wireframes, a self-contained page served from
// public/long-term-vision.html (published from Claude, then copied here so it ships with the showcase). Shown full size beside the menu,
// with the same bottom bar as the other demos.
export function VisionFrame({ controls = true, onHide }: ChromeProps) {
  return (
    <div className="absolute inset-0 flex flex-col bg-[#12161a]">
      <iframe title="Long term vision: Envestnet RIA journey" src="/long-term-vision.html" className="min-h-0 flex-1 border-0 bg-white" />
      {controls && (
        <div className={cn(BAR, 'text-[#1d242b]')}>
          <span className="text-[#4d5a67]/70">Envestnet RIA journey · Wealth Solutions, mobile wireframes · H hide</span>
          {onHide && <HideButton onClick={onHide} />}
        </div>
      )}
    </div>
  )
}
