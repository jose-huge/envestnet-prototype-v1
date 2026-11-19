import { EyeOff } from 'lucide-react'

// Inside the demos shell, the shell owns whether a demo's controls show (one switch for the banner, menu and every
// demo's bar). Standalone, each demo keeps its own state and its own H key. `controls` undefined means standalone.
export type ChromeProps = { controls?: boolean; onHide?: () => void }

// The last item in every demo's bottom bar.
export function HideButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[#4d5a67] transition-colors hover:text-[#1d242b]" aria-label="Hide the menu and controls (H)">
      <EyeOff className="size-3.5" /> Hide
    </button>
  )
}

// The bottom bar's look, shared so every demo's controls match.
export const BAR = 'flex shrink-0 flex-wrap items-center gap-3 border-t border-black/10 bg-white/80 px-4 py-2.5 text-xs backdrop-blur'
