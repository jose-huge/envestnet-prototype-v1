// Whitelabel mode: the whole prototype and showcase with generic names in place of Envestnet's brands, products and
// client firms. Turned on with ?wl=1 (the showcase's left-nav switch sets it and reloads). The content files stay
// as they are: this swaps the names in whatever text is on screen, including later updates, so turning it off gives
// the branded version back exactly. Pages loaded in iframes (the prototype inside the showcase) carry ?wl=1 through
// withWhitelabel(), so they swap their own text too.

export const WHITELABEL = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('wl')

// Order matters: longer names first, so "Envestnet | Tamarac" and "Insights Engine" swap as wholes.
const SWAPS: [RegExp, string][] = [
  [/envestnet\.com/gi, 'acme.com'],
  [/ENVESTNET/g, 'ACME'],
  [/Envestnet/g, 'Acme'],
  [/MONEYGUIDE/g, 'PLANNER'],
  [/MoneyGuide/g, 'Planner'],
  [/TAMARAC/g, 'PORTFOLIO SUITE'],
  [/Tamarac/g, 'Portfolio Suite'],
  [/VESTMARK/g, 'MODEL BUILDER'],
  [/Vestmark/g, 'Model Builder'],
  [/Insights Engine/g, 'Insights'],
  [/\bPMC\b/g, 'Managed Desk'],
  [/LibertyFi/g, 'Northbridge Advisors'],
  [/Keebeck/g, 'Harbor Wealth'],
  [/\bOrion\b/g, 'other platforms'],
  // Lowercase, as in the tours' URL-style breadcrumbs ("moneyguide / okafor-household / plan").
  [/envestnet/g, 'acme'],
  [/moneyguide/g, 'planner'],
  [/tamarac/g, 'portfolio-suite'],
  [/vestmark/g, 'model-builder'],
  [/libertyfi/g, 'northbridge'],
  [/keebeck/g, 'harbor-wealth'],
]
const ATTRS = ['aria-label', 'title', 'alt', 'placeholder']
const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT'])

const swap = (s: string) => SWAPS.reduce((t, [re, to]) => t.replace(re, to), s)

function swapText(n: Text) {
  const v = n.nodeValue ?? ''
  if (!v.trim() || (n.parentElement && SKIP.has(n.parentElement.tagName))) return
  // The "E" logo mark (a text node that is just the letter) becomes a neutral "A".
  const next = v.trim() === 'E' ? v.replace('E', 'A') : swap(v)
  if (next !== v) n.nodeValue = next
}
function swapAttrs(el: Element) {
  for (const a of ATTRS) {
    const v = el.getAttribute(a)
    if (v) {
      const next = swap(v)
      if (next !== v) el.setAttribute(a, next)
    }
  }
}
function sweep(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) return swapText(root as Text)
  if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) return
  if (root.nodeType === Node.ELEMENT_NODE) swapAttrs(root as Element)
  const doc = root.nodeType === Node.DOCUMENT_NODE ? (root as Document) : root.ownerDocument!
  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT)
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (n.nodeType === Node.TEXT_NODE) swapText(n as Text)
    else swapAttrs(n as Element)
  }
}

/** Swap brand names in this document now and as it changes. Call once, before or after the app renders. */
export function startWhitelabel(doc: Document = document) {
  sweep(doc.documentElement)
  const mo = new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === 'characterData') swapText(r.target as Text)
      else if (r.type === 'attributes') swapAttrs(r.target as Element)
      else r.addedNodes.forEach(sweep)
    }
  })
  mo.observe(doc.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS })
  return () => mo.disconnect()
}

/** Carry whitelabel mode into a same-site page loaded in an iframe. */
export const withWhitelabel = (src: string) => (WHITELABEL ? `${src}${src.includes('?') ? '&' : '?'}wl=1` : src)
