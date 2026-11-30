// Explorations share one site, each picked with a query parameter. For the navigation, no parameter means A.
//
// ?nav=a|b (also 1, 2): the top navigation and search.
//   A  Side cards: lists on the left, cards beside them. Search drops down as a strip, with its selectors in a left column.
//   B  Columns and a persona bar (after Webflow): full-width lists and wide cards. "I'm … I want to …" sits across the top of
//      Solutions, Products & Platform and Search, and what it shows follows those choices. Search is a panel in the same space.
//      On phones it works the same way: the row sits at the top of Solutions, Products & Platform and Search.
//
// ?dial=a|b (also 1, 2): the Dial panel under the hero headline. B is the default, with either navigation.
//   A  The earlier panel: one sentence ("I'm an advisor ⇆. Here's how much I run myself:"), the answer, and the slider.
//   B  Two numbered questions with visible controls and the answer under the second.

export type NavVariant = 'a' | 'b'

const ALIAS: Record<string, NavVariant> = { a: 'a', b: 'b', '1': 'a', '2': 'b' }
const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : new URLSearchParams()
const navRaw = params.get('nav')?.toLowerCase() ?? ''
const dialRaw = params.get('dial')?.toLowerCase() ?? ''

export const NAV_VARIANT: NavVariant = ALIAS[navRaw] ?? 'a'
export const DIAL_VARIANT: NavVariant = ALIAS[dialRaw] ?? 'b'

/** Carry the chosen explorations into a same-site page loaded in an iframe (the showcase's desktop and phone frames). */
export const withNav = (src: string) => {
  const add: string[] = []
  if (navRaw in ALIAS) add.push(`nav=${NAV_VARIANT}`)
  if (dialRaw in ALIAS) add.push(`dial=${DIAL_VARIANT}`)
  return add.length ? `${src}${src.includes('?') ? '&' : '?'}${add.join('&')}` : src
}
