// Search content. The nav menu is the same for every visitor; personalization lives in search and browsing. In search, visitors say
// who they are ("I'm a…") and what they want to do ("I want to…"), or just type, and the results narrow to what matches.
// The index below is illustrative: it is built from the menu, plus a few items that only search surfaces.

import { NAV_CATEGORIES } from '@/data/nav'

export type FindRole = 'ria' | 'bd' | 'am' | 'fp' | 'fi'
export type FindUse = 'manage' | 'lead' | 'handoff' | 'build'

export const FIND_ROLES: { key: FindRole; label: string }[] = [
  { key: 'ria', label: 'RIA' },
  { key: 'bd', label: 'Broker-dealer' },
  { key: 'am', label: 'Asset manager' },
  { key: 'fp', label: 'Financial professional' },
  { key: 'fi', label: 'Financial institution' },
]

// "I want to…", worded as in the Navigation paths slide.
export const FIND_USES: { key: FindUse; label: string }[] = [
  { key: 'manage', label: 'Manage my clients’ portfolios' },
  { key: 'lead', label: 'Lead my firm and set the strategy' },
  { key: 'handoff', label: 'Have investment management handled for me' },
  { key: 'build', label: 'Build investment strategies' },
]

export const ANY = ''
const lower = (t: string) => t.charAt(0).toLowerCase() + t.slice(1)

// "I'm …": the role as it reads in the sentence, with its article.
export const ROLE_PHRASE: Record<FindRole, string> = { ria: 'an RIA', bd: 'a broker-dealer', am: 'an asset manager', fp: 'a financial professional', fi: 'a financial institution' }
export const ROLE_OPTIONS = [{ value: ANY, label: 'Just exploring' }, ...FIND_ROLES.map((r) => ({ value: r.key as string, label: r.label }))]
export const USE_OPTIONS = [{ value: ANY, label: 'See what’s possible' }, ...FIND_USES.map((u) => ({ value: u.key as string, label: u.label }))]

export interface FindState {
  q: string
  role: FindRole | null
  use: FindUse | null
}

export const EMPTY_FIND: FindState = { q: '', role: null, use: null }

// The two halves of the sentence "I'm … I want to …", as they read after a choice (or before one).
export const rolePhrase = (s: FindState) => (s.role ? ROLE_PHRASE[s.role] : 'just exploring')
export const usePhrase = (s: FindState) => {
  const u = FIND_USES.find((x) => x.key === s.use)
  return u ? lower(u.label) : 'see what’s possible'
}

// Sample searches. Each sets what it can read from the sentence, so the results narrow the way they would for a real visitor.
export const FIND_SUGGESTIONS: { label: string; state: Partial<FindState> }[] = [
  { label: 'Tax-smart direct indexing for RIAs', state: { q: 'direct indexing', role: 'ria' } },
  { label: 'How does Tamarac handle billing?', state: { q: 'tamarac billing' } },
  { label: 'Client stories from firms like mine', state: { q: 'client stories' } },
]

export interface FindEntry {
  title: string
  path: string
  uses?: FindUse[]
  roles?: FindRole[]
  keywords?: string
}

const ADVISOR: FindRole[] = ['ria', 'bd', 'fp']
const ALL_USES: FindUse[] = ['manage', 'lead', 'handoff', 'build']

// Who each menu item is for. An item with no `roles` is for everyone; an item with no `uses` is not about a job (it only turns up
// in typed searches).
const TAGS: Record<string, Pick<FindEntry, 'uses' | 'roles' | 'keywords'>> = {
  'Portfolio management': { uses: ['manage', 'lead'], roles: ADVISOR, keywords: 'rebalancing trading models' },
  'Planning & advice': { uses: ['handoff', 'lead'], roles: ['ria', 'fp', 'bd', 'fi'], keywords: 'financial planning proposals' },
  'Outsourced investing': { uses: ['handoff'], keywords: 'managed accounts turnkey' },
  'Strategy building': { uses: ['build', 'lead'], roles: ['ria', 'am', 'bd'], keywords: 'models strategies' },
  Tamarac: { uses: ['manage', 'build', 'lead'], roles: ADVISOR, keywords: 'billing rebalancing reporting trading' },
  MoneyGuide: { uses: ['handoff', 'lead'], roles: ADVISOR, keywords: 'planning' },
  'Trading & UMAs': { uses: ['manage', 'build'], roles: ['ria', 'bd', 'fp', 'am'], keywords: 'unified managed accounts rebalancing' },
  Billing: { uses: ['manage', 'handoff', 'lead'], roles: ['ria', 'bd', 'fp', 'fi'], keywords: 'tamarac invoicing fees' },
  'CRM & Portal': { uses: ['manage', 'lead'], roles: ADVISOR, keywords: 'client portal crm' },
  'Wealth data': { uses: ['lead'], roles: ['bd', 'fi', 'am'] },
  'Bank data': { uses: ['lead'], roles: ['fi'], keywords: 'banking' },
  Analytics: { uses: ['manage', 'build', 'lead'], keywords: 'insights ai' },
  'Open banking': { uses: ['lead'], roles: ['fi'] },
  Integrations: { uses: ['lead'], roles: ['ria', 'bd', 'fi'], keywords: 'crm custodian' },
  'Direct indexing': { uses: ['manage', 'build', 'handoff'], roles: ['ria', 'bd', 'fp', 'am'], keywords: 'tax-smart tax aware' },
  'Tax management': { uses: ['manage', 'handoff'], roles: ['ria', 'bd', 'fp', 'fi'], keywords: 'tax overlay tax-smart' },
  Alternatives: { uses: ['build'], roles: ['ria', 'am'] },
  'Sustainable investing': { uses: ['build', 'handoff'], roles: ['ria', 'fp', 'bd', 'am'], keywords: 'esg' },
  'High net worth': { uses: ['manage', 'handoff'], roles: ['ria', 'fp', 'bd', 'fi'], keywords: 'hnw' },
  Retirement: { uses: ['handoff'], roles: ['fp', 'bd', 'fi'] },
  'Why Envestnet': { uses: ['lead'] },
  'Client stories': { uses: ALL_USES, keywords: 'proof case studies firms' },
  Research: { uses: ['build', 'lead'], roles: ['am', 'fi', 'bd', 'ria'] },
  Guides: { uses: ['handoff', 'manage'], roles: ['ria', 'fp'] },
}

// Does a menu item fit what the visitor said about themselves? Used by exploration B, where Solutions and Products & Platform
// show only what matches the role and job chosen. Items with no tags (the "All solutions" link) always fit.
export function fitsChoice(title: string, s: FindState): boolean {
  const t = TAGS[title]
  if (!t) return true
  if (s.role && t.roles && !t.roles.includes(s.role)) return false
  if (s.use && !t.uses?.includes(s.use)) return false
  return true
}

const FROM_MENU: FindEntry[] = NAV_CATEGORIES.flatMap((c) =>
  c.columns.flatMap((col) =>
    col.items.map((title) => ({ title, path: col.heading ? `${c.label} › ${col.heading}` : c.label, ...TAGS[title] })),
  ),
)

// Found by search, not listed in the menu.
const SEARCH_ONLY: FindEntry[] = [
  { title: 'Wealth Management Platform', path: 'Products & Platform › Platform', uses: ['manage', 'lead', 'build'], roles: ADVISOR, keywords: 'envestnet platform planning trading reporting' },
  { title: 'Data Solution', path: 'Products & Platform › Data & Integrations', uses: ['lead', 'manage'], keywords: 'data analytics insights' },
]

export const FIND_INDEX: FindEntry[] = [...FROM_MENU, ...SEARCH_ONLY]

export function isActive(s: FindState): boolean {
  return s.q.trim() !== '' || s.role !== null || s.use !== null
}

// Every typed word has to appear somewhere in the entry. Choosing a role drops entries made for other roles; choosing a job keeps
// only entries tagged with that job.
export function runFind(s: FindState): FindEntry[] {
  if (!isActive(s)) return []
  const tokens = s.q.toLowerCase().split(/\s+/).filter(Boolean)
  const hits = FIND_INDEX.filter((e) => {
    const hay = `${e.title} ${e.path} ${e.keywords ?? ''}`.toLowerCase()
    if (!tokens.every((t) => hay.includes(t))) return false
    if (s.role && e.roles && !e.roles.includes(s.role)) return false
    if (s.use && !e.uses?.includes(s.use)) return false
    return true
  })
  // Title matches first, then the rest in menu order.
  const titleHit = (e: FindEntry) => (tokens.length > 0 && tokens.every((t) => e.title.toLowerCase().includes(t)) ? 0 : 1)
  return hits.map((e, i) => ({ e, i })).sort((a, b) => titleHit(a.e) - titleHit(b.e) || a.i - b.i).map((x) => x.e)
}

// Featured content that follows the search. The best match for what the visitor typed and chose is shown beside the results.
// Placeholder art and titles until real content is chosen.
export interface FeaturedItem {
  eyebrow: string
  title: string
  text: string
  cta: string
  src: string
  position: string
  uses?: FindUse[]
  roles?: FindRole[]
  keywords?: string
}

const FEATURED: FeaturedItem[] = [
  { eyebrow: 'Client story', title: 'How a growing RIA moved its book onto one platform', text: 'One firm, one platform, and what changed in the first 90 days.', cta: 'Read the story', src: '/nav/thumb-2.jpg', position: '50% 30%', keywords: 'client stories proof case study firm' },
  { eyebrow: 'Product tour', title: 'Rebalance every account in one pass', text: 'Trade, rebalance and report in one place.', cta: 'Watch the tour', src: '/nav/thumb-1.jpg', position: '50% 62%', uses: ['manage'], roles: ADVISOR, keywords: 'tamarac rebalancing trading portfolio management umas' },
  { eyebrow: 'Product tour', title: 'Build a strategy once and run it across every account', text: 'Models, overlay and roll-out in one workflow.', cta: 'Watch the tour', src: '/nav/thumb-2.jpg', position: '50% 55%', uses: ['build'], roles: ['ria', 'am', 'bd'], keywords: 'strategy models direct indexing umas alternatives' },
  { eyebrow: 'Guide', title: 'Set shared standards for every advisor in your firm', text: 'What leaders put in place first, and how to measure it.', cta: 'Read the guide', src: '/nav/thumb-1.jpg', position: '50% 40%', uses: ['lead'], keywords: 'firm leadership standards analytics integrations data' },
  { eyebrow: 'Product tour', title: 'See a plan become a managed account', text: 'Hand off the investing and keep the client relationship.', cta: 'Watch the tour', src: '/nav/thumb-2.jpg', position: '50% 75%', uses: ['handoff'], roles: ['ria', 'fp', 'bd'], keywords: 'moneyguide planning outsourced managed accounts retirement' },
  { eyebrow: 'Research', title: 'Tax-smart investing: what advisors should know', text: 'Direct indexing and tax management, explained.', cta: 'Read the research', src: '/nav/thumb-1.jpg', position: '50% 20%', uses: ['manage', 'build', 'handoff'], keywords: 'tax direct indexing tax management tax-smart' },
  { eyebrow: 'Guide', title: 'How Tamarac handles billing', text: 'Fee schedules, invoices and reconciliation in one place.', cta: 'Read the guide', src: '/nav/thumb-2.jpg', position: '50% 45%', uses: ['manage', 'lead'], roles: ['ria', 'bd', 'fp', 'fi'], keywords: 'tamarac billing invoicing fees' },
]

// Words in the query count most, then the visitor's job, then their role. With no choices yet, the first item is the default.
export function pickFeatured(s: FindState): FeaturedItem {
  const tokens = s.q.toLowerCase().split(/\s+/).filter(Boolean)
  let best = FEATURED[0]
  let top = -1
  for (const f of FEATURED) {
    const hay = `${f.title} ${f.keywords ?? ''}`.toLowerCase()
    const score = tokens.filter((t) => hay.includes(t)).length * 3 + (s.use && f.uses?.includes(s.use) ? 2 : 0) + (s.role && f.roles?.includes(s.role) ? 1 : 0)
    if (score > top) { top = score; best = f }
  }
  return best
}
