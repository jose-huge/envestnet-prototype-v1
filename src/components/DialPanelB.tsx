import { RoleToggle, StopSlider } from '@/components/DialControls'
import { stopLabel, type DialState } from '@/data/dial'

// Exploration B of the Dial panel. The same slider and toggle, laid out as two numbered questions so it's clear there is something to
// answer and where: one says who you are, the other how much you want to run. The answer sits under the second question in the
// words the visitor would use, in teal and the same size as the questions. Who the visitor is stays in step 1, so it isn't repeated here.
// No intro or summary line, so the panel stays short.

function Step({ n, id, children }: { n: number; id: string; children: React.ReactNode }) {
  return (
    <p id={id} className="flex items-center gap-2.5 font-display text-lg font-semibold sm:text-xl">
      <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full border border-cta/50 font-mono text-xs text-cta">{n}</span>
      {children}
    </p>
  )
}

export function DialPanelB({ dial, setDial }: { dial: DialState; setDial: (n: Partial<DialState>) => void }) {
  const leader = dial.role === 'leader'
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] lg:gap-10">
      <section aria-labelledby="dial-q1" className="min-w-0">
        <Step n={1} id="dial-q1">Which describes you?</Step>
        <RoleToggle dial={dial} setDial={setDial} className="mt-3 [&_button]:h-10 [&_button]:text-[15px]" />
      </section>

      <section aria-labelledby="dial-q2" className="min-w-0">
        <Step n={2} id="dial-q2">{leader ? 'How much should your firm run itself?' : 'How much do you want to run yourself?'}</Step>
        <p className="mt-2 font-display text-lg leading-snug font-semibold text-cta sm:mt-3 sm:text-xl" data-swap key={`${dial.stop}-${dial.role}`}>
          {stopLabel(dial.stop, dial.role)}
        </p>
        <div className="mt-3 sm:mt-4">
          <StopSlider dial={dial} setDial={setDial} />
        </div>
        <div className="mt-2 flex justify-between text-xs text-muted-foreground max-sm:hidden">
          <span>{leader ? 'We do it all' : 'I do it all'}</span>
          <span>{leader ? 'Handle it for us' : 'Handle it for me'}</span>
        </div>
      </section>
    </div>
  )
}
