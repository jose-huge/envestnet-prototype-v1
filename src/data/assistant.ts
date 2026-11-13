// Scripted answers for the AI assistant prototype. Not a live model: each answer is pre-written from
// Envestnet's published product pages and press releases (checked Nov 12, 2026), so nothing is invented.
// Free-text questions are matched by keyword; anything unmatched routes to a specialist.

import type { DialState, StopKey, TourKey } from './dial'
import { STOPS } from './dial'

export interface Answer {
  id: string
  q: string // the prompt as shown on a chip
  text: string[] // paragraphs
  tours?: { key: TourKey; label: string }[]
  book?: boolean
  source?: { label: string; url: string }
  next?: string[] // follow-up prompt ids
}

const SRC_TAMARAC = { label: 'Envestnet press release, Sep 3, 2026', url: 'https://www.envestnet.com/newsroom/press-releases/envestnet-deepens-1-billion-wealthtech-commitment-more-doubling-technology' }
const SRC_VESTMARK = { label: 'Envestnet press release, Sep 9, 2026', url: 'https://www.envestnet.com/newsroom/press-releases/envestnet-acquire-vestmark-extending-its-capabilities-meet-advisor-markets' }
const SRC_UMA = { label: 'envestnet.com/wealth-management/unified-managed-accounts', url: 'https://www.envestnet.com/wealth-management/unified-managed-accounts' }

export const ANSWERS: Record<string, Answer> = {
  crm: {
    id: 'crm',
    q: 'Can I keep my CRM and custodian?',
    text: [
      'Yes. Keep the CRM you use today, or use Tamarac CRM if you want one built in.',
      'Custodian data comes into Envestnet reconciled across custodians, and partners such as MoneyGuide, iCapital and Canoe Intelligence plug into the same platform.',
    ],
    tours: [{ key: 'integrations', label: 'Keep your CRM, connect the rest' }],
    next: ['switch', 'fit'],
  },
  planning: {
    id: 'planning',
    q: 'How does MoneyGuide connect to Tamarac?',
    text: [
      'A MoneyGuide plan carries its goals, risk profile, net worth and held-away accounts straight into Tamarac proposals, IPS documentation and client records.',
      'Nobody re-keys the plan, so the portfolio you propose starts from the plan the client agreed to.',
    ],
    tours: [{ key: 'planning', label: 'From plan to proposal' }],
    source: SRC_TAMARAC,
    next: ['reporting', 'fit'],
  },
  reporting: {
    id: 'reporting',
    q: 'What does the AI in Report Studio do?',
    text: [
      'Report Studio lets you drag KPIs, charts and holdings onto a report, then deliver it as an interactive report or a PDF through the client portal.',
      'AI-enabled Report Studio, in beta, builds reports from a plain-language description and drafts client briefs with talking points in your voice. Envestnet estimates about 55 minutes saved per report.',
    ],
    tours: [{ key: 'reporting', label: 'Build a client report' }],
    source: SRC_TAMARAC,
    next: ['planning', 'fit'],
  },
  handoff: {
    id: 'handoff',
    q: 'Can I hand off investing and keep my clients?',
    text: [
      'Yes. Choose an Envestnet PMC model, combine third-party SMAs in one UMA account (1,700+ are available), or run asset-manager models under your own name with Custom Model Solutions.',
      'Trading, billing and reporting are handled for you. The plan and the client relationship stay with you.',
    ],
    tours: [{ key: 'managed', label: 'Hand off to a managed solution' }],
    source: SRC_UMA,
    next: ['planning', 'fit'],
  },
  models: {
    id: 'models',
    q: 'Can I run one model across every account, tax-aware?',
    text: [
      'Yes. Build a model once in Tamarac, set drift tolerance, a tax management overlay and security restrictions, then roll it out across UMA accounts and rebalance at scale.',
      'Envestnet’s pending acquisition of Vestmark adds institutional-grade trading and tax transition, with no forced migration for existing clients.',
    ],
    tours: [{ key: 'strategy', label: 'One model, every account' }],
    source: SRC_VESTMARK,
    next: ['handoff', 'fit'],
  },
  switch: {
    id: 'switch',
    q: 'What does switching involve?',
    text: [
      'You don’t have to move everything at once. Envestnet’s stated approach is no forced migration: start with the piece you need and connect the rest when you’re ready.',
      'A specialist can sketch a first-90-days plan for your firm: map your data, convert it, run old and new side by side, then go live.',
    ],
    book: true,
    source: SRC_VESTMARK,
    next: ['crm', 'fit'],
  },
  scale: {
    id: 'scale',
    q: 'How do firms standardize as they grow?',
    text: [
      'Tamarac is built to standardize where it counts and personalize where it matters: shared models, workflows and reporting across every advisor, with room for each advisor’s clients.',
      'Data and AI insights flag what needs attention across the whole firm, from held-away assets to tax opportunities.',
    ],
    tours: [{ key: 'data', label: 'Spot what needs attention' }],
    next: ['models', 'switch'],
  },
  pricing: {
    id: 'pricing',
    q: 'How does pricing work?',
    text: ['Pricing depends on which pieces you use and how your firm is set up, so it’s best covered in a short call. Bring your current stack and we’ll map what fits.'],
    book: true,
    next: ['crm', 'switch'],
  },
  fallback: {
    id: 'fallback',
    q: '',
    text: ['That’s a good one for a specialist. In 15 minutes we can look at how your firm runs today and which parts of Envestnet fit.'],
    book: true,
    next: ['crm', 'switch'],
  },
}

// "How would Envestnet fit a firm like mine?" is built from the visitor's Dial answer.
export function fitAnswer(dial: DialState): Answer {
  const stop = STOPS[dial.stop]
  const leader = dial.role === 'leader'
  const byStop: Record<StopKey, string> = {
    build: 'Firms that build their own strategies usually start with Tamarac model management and UMA, with a tax overlay, connected to trading and reporting.',
    run: 'Firms that run their own portfolios usually start with Tamarac trading and reporting, connected to MoneyGuide so proposals start from the plan.',
    mix: 'Firms that run some accounts and hand off others keep self-managed and managed accounts on one platform, with one view of every client.',
    handoff: 'Firms that want the investing handled usually pair a MoneyGuide plan with managed solutions, so the time goes to clients.',
  }
  const tourFor: Record<StopKey, { key: TourKey; label: string }> = {
    build: { key: 'strategy', label: 'One model, every account' },
    run: { key: 'rebalance', label: 'Rebalance a model in one pass' },
    mix: { key: 'managed', label: 'Hand off to a managed solution' },
    handoff: { key: 'managed', label: 'Hand off to a managed solution' },
  }
  return {
    id: 'fit',
    q: 'How would Envestnet fit a firm like mine?',
    text: [
      `Going by your Dial answer, “${stop.label.toLowerCase()}”${leader ? ' as a firm leader' : ''}: ${byStop[stop.key]}`,
      leader
        ? 'For the whole firm, the focus is shared standards across advisors and one view of every book.'
        : 'Use all of it or just the piece you need, and connect the rest later.',
    ],
    tours: [tourFor[stop.key]],
    book: true,
    next: ['crm', 'switch'],
  }
}

// Suggested prompts change with the Dial answer and role.
export function suggestionsFor(dial: DialState): string[] {
  if (dial.role === 'leader') return ['fit', 'scale', 'switch', 'crm']
  const byStop: Record<StopKey, string[]> = {
    build: ['fit', 'models', 'crm', 'switch'],
    run: ['fit', 'reporting', 'planning', 'crm'],
    mix: ['fit', 'handoff', 'crm', 'switch'],
    handoff: ['fit', 'handoff', 'planning', 'switch'],
  }
  return byStop[STOPS[dial.stop].key]
}

export function answerFor(id: string, dial: DialState): Answer {
  return id === 'fit' ? fitAnswer(dial) : ANSWERS[id] ?? ANSWERS.fallback
}

export function promptLabel(id: string, dial: DialState) {
  return answerFor(id, dial).q
}

// Keyword match for typed questions.
export function matchQuestion(text: string): string {
  const t = text.toLowerCase()
  if (/crm|custodian|integrat|salesforce|redtail|wealthbox|connect/.test(t)) return 'crm'
  if (/moneyguide|plan|proposal|ips/.test(t)) return 'planning'
  if (/report|portal|\bai\b|brief/.test(t)) return 'reporting'
  if (/hand ?off|managed|outsourc|sma|uma|pmc/.test(t)) return 'handoff'
  if (/model|tax|rebalanc|overlay|direct index|vestmark/.test(t)) return 'models'
  if (/switch|migrat|move|onboard|implement|90/.test(t)) return 'switch'
  if (/scale|standard|firm|advisors|grow|acqui/.test(t)) return 'scale'
  if (/price|pricing|cost|fee/.test(t)) return 'pricing'
  if (/fit|my firm|like mine|right for/.test(t)) return 'fit'
  return 'fallback'
}
