import { cn } from '@/lib/utils'

// The homepage as a grey wireframe, for the wireframe version of the mobile → desktop demo. Open with ?wireframe=1.
// It mirrors the prototype's page order and uses the same breakpoints (sm 640, md 768, lg 1024, xl 1280), so it
// reflows the way the real page does: phone stack, tablet two-column hero, desktop nav and bento cards, and the big
// tile graphic on wide screens. Section ids match the prototype, so the demo's Section picker works here too.

const BLOCK = 'bg-[#dfe5ea]' // standard block
const DARK = 'bg-[#c9d1d8]' // emphasis: headlines, buttons, images
const LINE = 'bg-[#e6ebef]' // body text lines

const Bar = ({ className, width }: { className?: string; width?: string }) => <span className={cn('block h-3 rounded-full', LINE, className)} style={width ? { width } : undefined} />
// A headline: thick bars, one per line.
const Head = ({ widths, className }: { widths: string[]; className?: string }) => (
  <div className={cn('flex flex-col gap-2.5', className)}>
    {widths.map((w, i) => <span key={i} className={cn('block h-8 rounded-lg sm:h-10 lg:h-12', DARK)} style={{ width: w }} />)}
  </div>
)
// Body copy: thin bars, one per line.
const Lines = ({ widths, className }: { widths: string[]; className?: string }) => (
  <div className={cn('flex flex-col gap-2', className)}>{widths.map((w, i) => <Bar key={i} width={w} />)}</div>
)

function Header() {
  return (
    <header className="sticky top-0 z-10 border-b border-[#e6ebef] bg-white/95">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <span className="flex items-center gap-2"><span className={cn('size-7 rounded-md', DARK)} /><span className={cn('h-3.5 w-20 rounded-full', DARK)} /></span>
        <nav className="hidden items-center gap-6 lg:flex">{[14, 18, 18, 12, 16].map((w, i) => <span key={i} className={cn('h-2.5 rounded-full', BLOCK)} style={{ width: w * 4 }} />)}</nav>
        <span className="flex items-center gap-3">
          <span className={cn('hidden h-7 w-24 rounded-full md:block', BLOCK)} />
          <span className={cn('hidden h-2.5 w-10 rounded-full sm:block', BLOCK)} />
          <span className={cn('h-9 w-28 rounded-full', DARK)} />
          <span className={cn('size-8 rounded-md lg:hidden', BLOCK)} />
        </span>
      </div>
    </header>
  )
}

function Hero() {
  return (
    <section id="top" className="relative flex min-h-[90svh] flex-col overflow-hidden bg-[#eef1f4] max-sm:min-h-svh">
      <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 pt-10 pb-8 sm:px-6">
        {/* Wide desktop: the big tile graphic on the right */}
        <div className="absolute top-1/2 -right-8 hidden w-[clamp(26rem,46vw,46rem)] -translate-y-1/2 grid-cols-3 gap-3 xl:grid">
          {Array.from({ length: 9 }, (_, i) => <span key={i} className={cn('aspect-square rounded-2xl', i === 4 ? DARK : i < 5 ? 'bg-[#d6dde3]' : BLOCK)} />)}
        </div>
        <div className="max-w-2xl md:grid md:max-w-none md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:items-center md:gap-x-10 lg:gap-x-16 xl:block xl:max-w-2xl">
          <div className="min-w-0">
            <Head widths={['92%', '78%', '64%']} />
            <Lines widths={['95%', '88%', '60%']} className="mt-5 sm:mt-6" />
          </div>
          {/* Below wide desktop: the tiles, two columns */}
          <div className="mt-6 grid max-w-lg grid-cols-2 gap-2 sm:mt-8 md:mt-0 md:w-full md:max-w-md md:justify-self-end xl:hidden">
            {Array.from({ length: 8 }, (_, i) => <span key={i} className={cn('h-[3.25rem] rounded-xl', i < 4 ? 'bg-[#d6dde3]' : 'bg-[#e6ebef]')} />)}
          </div>
        </div>
      </div>
      {/* The Dial */}
      <div className="relative mx-auto w-full max-w-7xl px-4 pb-10 sm:px-6">
        <div className="grid gap-3 rounded-2xl border border-[#dfe5ea] bg-white/70 p-3.5 sm:gap-6 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-center lg:gap-10">
          <div className="flex flex-col gap-2.5"><Bar className="w-[70%]" /><span className={cn('h-6 w-[55%] rounded-lg', DARK)} /></div>
          <div>
            <div className="relative h-1.5 rounded-full bg-[#e6ebef]"><span className={cn('block h-1.5 w-[35%] rounded-full', DARK)} /><span className={cn('absolute top-1/2 left-[35%] size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-white', DARK)} /></div>
            <div className="mt-3 flex justify-between">{[0, 1, 2, 3].map((i) => <span key={i} className={cn('h-2 w-10 rounded-full', BLOCK)} />)}</div>
          </div>
        </div>
      </div>
    </section>
  )
}

function ForYou() {
  // Bento on desktop: 3+2 on the first row, 2+3 on the second. A swipeable row below that.
  const spans = ['lg:col-span-3', 'lg:col-span-2', 'lg:col-span-2', 'lg:col-span-3']
  return (
    <section id="for-you" className="px-4 pt-10 pb-24 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <Head widths={['70%']} className="max-w-5xl" />
        <Lines widths={['80%', '55%']} className="mt-5 max-w-3xl" />
        <div className="-mx-4 mt-10 flex gap-3 overflow-hidden px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:mt-14 lg:grid lg:grid-cols-5 lg:gap-4 lg:px-0">
          {spans.map((s, i) => (
            <div key={i} className={cn('flex h-80 w-[88%] shrink-0 flex-col rounded-3xl p-5 sm:w-[70%] sm:p-7 md:w-[calc(50%-0.375rem)] lg:h-[26rem] lg:w-auto', BLOCK, s)}>
              <div className="flex items-center justify-between"><span className="h-2.5 w-28 rounded-full bg-[#cfd6dc]" /><span className="h-9 w-20 rounded-full bg-[#cfd6dc]" /></div>
              <span className="mt-4 h-6 w-[80%] rounded-lg bg-[#cfd6dc]" />
              <span className="mt-2 h-6 w-[55%] rounded-lg bg-[#d6dde3]" />
              <span className="mt-auto h-24 rounded-2xl bg-white/80" />
            </div>
          ))}
        </div>
        <div className="mt-3 flex justify-center gap-1.5 lg:hidden">{[0, 1, 2, 3].map((i) => <span key={i} className={cn('h-1.5 rounded-full', i === 0 ? 'w-5 bg-[#c9d1d8]' : 'w-1.5 bg-[#dfe5ea]')} />)}</div>
      </div>
    </section>
  )
}

function Explainer() {
  const cards = [
    'left-[4%] top-[5%] w-[78%] sm:left-[5%] sm:w-[56%]',
    'left-[18%] top-[27%] w-[78%] sm:left-[39%] sm:w-[56%]',
    'left-[4%] top-[49%] w-[78%] sm:left-[5%] sm:w-[56%]',
    'left-[18%] top-[72%] w-[78%] sm:left-[39%] sm:w-[56%]',
  ]
  return (
    <section id="explainer" className="border-y border-[#e6ebef] bg-[#f5f7f9] px-4 py-24 sm:px-6">
      <div className="mx-auto grid max-w-7xl items-center gap-14 md:grid-cols-2 md:gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-20">
        <div className="min-w-0">
          <Head widths={['90%', '80%', '50%']} />
          <Lines widths={['95%', '90%', '85%', '60%']} className="mt-6 max-w-lg" />
          <span className={cn('mt-8 block h-3 w-36 rounded-full', DARK)} />
        </div>
        <div className={cn('relative mx-auto aspect-[5/8] w-full max-w-xl overflow-hidden rounded-3xl sm:aspect-[4/5] md:aspect-[5/8] lg:aspect-[4/5]', BLOCK)}>
          {cards.map((c) => (
            <div key={c} className={cn('absolute flex flex-col gap-2 rounded-2xl bg-white p-4', c)}>
              <span className="h-2.5 w-24 rounded-full bg-[#e6ebef]" /><span className="h-4 w-[70%] rounded-md bg-[#d6dde3]" /><span className="h-2.5 w-[50%] rounded-full bg-[#e6ebef]" />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function NinetyDays() {
  return (
    <section id="ninety-days" className="px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <span className={cn('block h-2.5 w-20 rounded-full', BLOCK)} />
        <Head widths={['45%']} className="mt-4" />
        <Lines widths={['60%']} className="mt-4" />
        <span className={cn('mt-6 block h-10 w-36 rounded-full', DARK)} />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 md:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex flex-col gap-2.5 border-t border-[#dfe5ea] pt-4">
              <span className={cn('size-6 rounded-full', BLOCK)} /><span className="h-2 w-16 rounded-full bg-[#e6ebef]" /><span className={cn('h-5 w-[60%] rounded-md', DARK)} /><Bar className="w-[90%]" /><Bar className="w-[70%]" />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Stories() {
  return (
    <section id="stories" className="bg-[#f5f7f9] px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <Head widths={['35%']} />
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {[0, 1].map((i) => (
            <div key={i}>
              <span className={cn('block aspect-[16/10] rounded-2xl', DARK)} />
              <Lines widths={['90%', '75%']} className="mt-4" />
              <span className={cn('mt-4 block h-3 w-32 rounded-full', BLOCK)} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function NextStep() {
  return (
    <section id="next" className="bg-[#d5dce2] px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-2xl">
          <span className="block h-2.5 w-20 rounded-full bg-[#c3ccd3]" />
          <div className="mt-4 flex flex-col gap-2.5">{['90%', '70%'].map((w) => <span key={w} className="block h-8 rounded-lg bg-[#bcc6ce] sm:h-10" style={{ width: w }} />)}</div>
          <div className="mt-8 flex flex-col gap-3">{['60%', '70%', '55%'].map((w) => <span key={w} className="flex items-center gap-3"><span className="size-4 rounded-full bg-[#c3ccd3]" /><span className="h-3 rounded-full bg-[#c3ccd3]" style={{ width: w }} /></span>)}</div>
          <span className="mt-8 block h-10 w-40 rounded-full bg-[#aeb9c2]" />
        </div>
      </div>
    </section>
  )
}

function Insights() {
  return (
    <section id="insights" className="px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center justify-between"><Head widths={['40%']} className="flex-1" /><span className="flex gap-2"><span className={cn('size-9 rounded-full', BLOCK)} /><span className={cn('size-9 rounded-full', BLOCK)} /></span></div>
        <div className="mt-8 flex gap-3">
          <span className={cn('h-72 min-w-0 flex-1 rounded-2xl', DARK)} />
          {[0, 1, 2, 3].map((i) => <span key={i} className={cn('hidden h-72 w-12 shrink-0 rounded-2xl sm:block', BLOCK)} />)}
        </div>
      </div>
    </section>
  )
}

function Faq() {
  return (
    <section id="faq" className="px-4 pb-20 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <Head widths={['20%']} />
        <div className="mt-8 flex flex-col gap-2">{[0, 1, 2, 3].map((i) => <span key={i} className="flex h-14 items-center justify-between rounded-xl border border-[#e6ebef] px-4"><span className={cn('h-3 rounded-full', BLOCK)} style={{ width: `${45 - i * 5}%` }} /><span className={cn('size-4 rounded', BLOCK)} /></span>)}</div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="bg-[#cfd6dc] px-4 py-14 sm:px-6">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,2fr)]">
        <div className="flex flex-col gap-3"><span className="flex items-center gap-2"><span className="size-7 rounded-md bg-[#b4bfc8]" /><span className="h-3.5 w-20 rounded-full bg-[#b4bfc8]" /></span><span className="h-2.5 w-48 rounded-full bg-[#bfc9d1]" /></div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {[0, 1, 2].map((c) => <div key={c} className="flex flex-col gap-3"><span className="h-3 w-20 rounded-full bg-[#b4bfc8]" />{[0, 1, 2, 3].map((i) => <span key={i} className="h-2.5 w-24 rounded-full bg-[#bfc9d1]" />)}</div>)}
        </div>
      </div>
    </footer>
  )
}

export function WireframePage() {
  return (
    <div className="min-h-svh bg-white">
      <Header />
      <Hero />
      <ForYou />
      <Explainer />
      <NinetyDays />
      <Stories />
      <NextStep />
      <Insights />
      <Faq />
      <Footer />
    </div>
  )
}
