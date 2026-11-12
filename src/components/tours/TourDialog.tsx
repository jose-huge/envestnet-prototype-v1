import { useEffect, useState } from 'react'
import { CalendarClock, Pause, Play, RotateCcw } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { TourKey } from '@/data/dial'
import { TOURS } from './screens'
import { cn } from '@/lib/utils'

const STEP_MS = 2800

// Pocket tour: real-UI-style screens, one job per tour, captions first (legible with sound off).
export function TourDialog({ tour, onOpenChange, onBook }: { tour: TourKey | null; onOpenChange: (o: boolean) => void; onBook: () => void }) {
  const def = tour ? TOURS[tour] : null
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [run, setRun] = useState(0)

  useEffect(() => {
    setStep(0)
    setPlaying(true)
  }, [tour, run])

  const last = def ? def.steps.length - 1 : 0
  useEffect(() => {
    if (!def || !playing || step >= last + 1) return
    const id = window.setTimeout(() => setStep((s) => s + 1), STEP_MS)
    return () => window.clearTimeout(id)
  }, [def, playing, step, last])

  const done = def ? step > last : false
  const shown = Math.min(step, last)
  const Screen = def?.Screen

  return (
    <Dialog open={!!tour} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl gap-0 overflow-hidden p-0">
        {def && Screen && (
          <>
            <DialogHeader className="border-b px-6 py-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="font-mono text-[10px] uppercase">{def.product}</Badge>
                <Badge variant="warn" className="font-mono text-[10px] uppercase">Sample data</Badge>
              </div>
              <DialogTitle className="mt-2 text-2xl">{def.title}</DialogTitle>
              <DialogDescription>{def.job}</DialogDescription>
            </DialogHeader>

            {/* Mock app window */}
            <div className="bg-background/60 p-4 sm:p-6">
              <div className="overflow-hidden rounded-xl border bg-card shadow-xl shadow-foreground/10">
                <div className="flex items-center gap-2 border-b bg-muted/40 px-4 py-2.5">
                  <span className="size-2.5 rounded-full bg-foreground/15" />
                  <span className="size-2.5 rounded-full bg-foreground/15" />
                  <span className="size-2.5 rounded-full bg-foreground/15" />
                  <span className="ml-3 truncate font-mono text-[11px] text-muted-foreground">{def.window}</span>
                </div>
                <div key={`${tour}-${run}`} className="min-h-[340px] p-4 sm:p-6">
                  <Screen step={shown} />
                </div>
              </div>
            </div>

            {/* Captions + progress */}
            <div className="flex flex-col gap-4 border-t px-6 py-5 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <div className="flex gap-1.5">
                  {def.steps.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      aria-label={`Step ${i + 1}`}
                      onClick={() => { setStep(i); setPlaying(false) }}
                      className="relative h-1 flex-1 overflow-hidden rounded-full bg-muted"
                    >
                      <span
                        className={cn('absolute inset-y-0 left-0 bg-accent', i < shown || done ? 'w-full' : i === shown && playing ? 'animate-[grow_var(--d)_linear_forwards]' : i === shown ? 'w-full' : 'w-0')}
                        style={{ ['--d' as string]: `${STEP_MS}ms` }}
                      />
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-[15px] font-medium" aria-live="polite">
                  <span className="mr-2 font-mono text-xs text-muted-foreground">{shown + 1}/{def.steps.length}</span>
                  {def.steps[shown]}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Button variant="ghost" size="icon" aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying((p) => !p)} disabled={done}>
                  {playing ? <Pause /> : <Play />}
                </Button>
                <Button variant="ghost" size="icon" aria-label="Replay" onClick={() => setRun((r) => r + 1)}>
                  <RotateCcw />
                </Button>
                <Button variant={done ? 'accent' : 'outline'} onClick={onBook}>
                  <CalendarClock /> Book 15 minutes
                </Button>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
