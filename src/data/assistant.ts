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
      'With Vestmark now part of Envestnet, you get institutional-grade trading and tax transition, with no forced migration for existing clients.',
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
  what: {
    id: 'what',
    q: 'What does Envestnet actually do?',
    text: [
      'Envestnet gives advisors and firms the software to plan (MoneyGuide), invest and report (Tamarac), and run the business, plus managed solutions when they want to hand off investment management.',
      'More than a third of advisors use Envestnet across its platforms. Each piece works alone or connected.',
    ],
    source: { label: 'Envestnet press release, Sep 9, 2026', url: 'https://www.envestnet.com/newsroom/press-releases/envestnet-acquire-vestmark-extending-its-capabilities-meet-advisor-markets' },
    next: ['fit', 'crm'],
  },
  stories: {
    id: 'stories',
    q: 'Which firms like mine use Envestnet?',
    text: [
      'LibertyFi, an RIA in Birmingham, now part of a firm serving over $20B in client assets. Osaic, with 11,000 advisors and more than a decade on Envestnet. Park Avenue Securities in New York, and Keebeck, which runs billing and reporting on Tamarac.',
      'Each story is on envestnet.com in the client stories section.',
    ],
    source: { label: 'envestnet.com/client-stories', url: 'https://www.envestnet.com/client-stories' },
    next: ['fit', 'switch'],
  },
  research: {
    id: 'research',
    q: 'What is Envestnet seeing in the market?',
    text: [
      'Planning-led advice is growing: the average planning retainer fee is up 52% since 2023, and 38% of advisors now use retainer fees.',
      'Envestnet also expects more advisors to adopt AI-powered tools this year, and sees tax management moving from a year-end task to a year-round one.',
    ],
    source: { label: 'Retainer fees and the move to planning-led advice, Oct 7, 2026', url: 'https://www.envestnet.com/financial-planning/retainer-fees-and-the-move-to-planning-led-advice' },
    next: ['planning', 'fit'],
  },
  agenda: {
    id: 'agenda',
    q: 'What happens in the demo?',
    text: [
      'Fifteen minutes, in three parts: five minutes on how your firm runs today, five on the parts of Envestnet that fit, and five on next steps, only if it makes sense.',
    ],
    book: true,
    next: ['pricing', 'switch'],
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
  if (dial.role === 'leader') return ['brief', 'fit', 'scale', 'switch']
  const byStop: Record<StopKey, string[]> = {
    build: ['fit', 'brief', 'models', 'crm'],
    run: ['fit', 'brief', 'reporting', 'planning'],
    mix: ['fit', 'brief', 'handoff', 'crm'],
    handoff: ['fit', 'brief', 'handoff', 'planning'],
  }
  return byStop[STOPS[dial.stop].key]
}

export function answerFor(id: string, dial: DialState): Answer {
  return id === 'fit' ? fitAnswer(dial) : ANSWERS[id] ?? ANSWERS.fallback
}

export function promptLabel(id: string, dial: DialState) {
  return id === 'brief' ? BRIEF_PROMPT : answerFor(id, dial).q
}

// Keyword match for typed questions.
export function matchQuestion(text: string): string {
  const t = text.toLowerCase()
  if (/business case|leadership|c-suite|ceo|board|evaluat|brief|compare/.test(t)) return 'brief'
  if (/crm|custodian|integrat|salesforce|redtail|wealthbox|connect/.test(t)) return 'crm'
  if (/moneyguide|plan|proposal|ips/.test(t)) return 'planning'
  if (/report|portal|\bai\b|brief/.test(t)) return 'reporting'
  if (/hand ?off|managed|outsourc|sma|uma|pmc/.test(t)) return 'handoff'
  if (/model|tax|rebalanc|overlay|direct index|vestmark/.test(t)) return 'models'
  if (/switch|migrat|move|onboard|implement|90/.test(t)) return 'switch'
  if (/scale|standard|firm|advisors|grow|acqui/.test(t)) return 'scale'
  if (/price|pricing|cost/.test(t)) return 'pricing'
  if (/stor|client|firms like|who uses|customers/.test(t)) return 'stories'
  if (/research|trend|market|seeing|latest/.test(t)) return 'research'
  if (/demo|agenda|call|meeting/.test(t)) return 'agenda'
  if (/what (is|does) envestnet|what do you do/.test(t)) return 'what'
  if (/fit|my firm|like mine|right for/.test(t)) return 'fit'
  return 'fallback'
}

/* ---------------------------------------------------------------------------------------------
   Business case: for someone evaluating platforms who has to report back to their leadership.
   Three quick questions, then an evaluation brief with tabs per stakeholder. Every claim below is
   from Envestnet's published pages and press releases (checked Nov 12, 2026); the switching plan is
   labeled as proposed.
--------------------------------------------------------------------------------------------- */

export const BRIEF_PROMPT = 'Build a business case'

export const BRIEF_STEPS = [
  { q: 'Happy to. Three quick questions, then I’ll put together a brief you can share with your leadership. What kind of firm are you evaluating for?', options: ['RIA under $1B', 'RIA $1B+', 'Broker-dealer or enterprise'] },
  { q: 'What does your technology look like today?', options: ['A mix of vendors', 'One platform we want to replace', 'Mostly spreadsheets and custodian tools'] },
  { q: 'What matters most to your leadership?', options: ['Give advisors time back', 'Scale without adding staff', 'Personalize portfolios at scale', 'Consolidate our technology'] },
]

// Add-ons offered in the "Build your case" step.
export const BRIEF_ADDONS = ['Product capabilities', 'Security and compliance information', 'Client stories', 'A time-savings estimate']

export type Stakeholder = 'Summary' | 'CEO' | 'COO' | 'CTO' | 'Compliance'

export interface Brief {
  firm: string
  stack: string
  priority: string
  summary: string
  fit: { need: string; how: string }[]
  savings: string
  switching: string[]
  stakeholders: Record<Exclude<Stakeholder, 'Summary'>, string[]>
  research: { q: string; a: string }[]
  questions: string[]
  sources: { label: string; url: string }[]
}

export const FIRM_FIT: Record<string, string> = {
  'RIA under $1B': 'Tamarac is built for RIAs, including emerging firms that want to scale without adding operational complexity.',
  'RIA $1B+': 'Nearly 40% of $1B+ RIAs work with Envestnet (as of Dec 31, 2024), and Tamarac supports institutional-grade investment processes.',
  'Broker-dealer or enterprise': 'Envestnet serves more than a third of all advisors and $8 trillion in platform assets, including enterprise firms such as Osaic.',
}

export const STACK_FIT: Record<string, string> = {
  'A mix of vendors': 'Keep the tools that work: keep your CRM, connect custodians and partners, and add Envestnet pieces one at a time.',
  'One platform we want to replace': 'Envestnet’s stated approach is no forced migration, so a switch can be phased rather than all at once.',
  'Mostly spreadsheets and custodian tools': 'The biggest gains are usually in rebalancing at scale and client reporting, where manual work is heaviest.',
}

export const PRIORITY_FIT: Record<string, { need: string; how: string }[]> = {
  'Give advisors time back': [
    { need: 'Faster client reporting', how: 'Tamarac Report Studio: drag-and-drop reports, delivered as interactive or PDF; AI-drafted client briefs in beta.' },
    { need: 'No re-keying', how: 'MoneyGuide plan data (goals, risk, net worth, held-away) flows into Tamarac proposals and IPS documentation.' },
  ],
  'Scale without adding staff': [
    { need: 'Rebalance at scale', how: 'Tamarac trading: model management, cash monitoring, tax-loss harvesting and compliance workflows.' },
    { need: 'Outsource what you don’t want to run', how: 'Custom Model Solutions and Envestnet PMC, with outsourced trading, billing and reporting.' },
  ],
  'Personalize portfolios at scale': [
    { need: 'More building blocks', how: 'Envestnet UMA: 1,700+ third-party SMAs in one account, with tax overlay.' },
    { need: 'Client-level customization', how: 'Direct indexing with restrictions on securities and industries, plus tax-loss harvesting.' },
  ],
  'Consolidate our technology': [
    { need: 'One connected platform', how: 'Planning (MoneyGuide), trading and reporting (Tamarac) and managed solutions on one platform.' },
    { need: 'Clean data', how: 'Reconciled data across multiple custodians, with partners such as iCapital and Canoe Intelligence plugged in.' },
  ],
}

export function buildBrief(answers: string[], research: Answer[]): Brief {
  const [firm, stack, priority] = answers
  return {
    firm,
    stack,
    priority,
    summary: `${FIRM_FIT[firm]} ${STACK_FIT[stack]}`,
    fit: PRIORITY_FIT[priority],
    savings:
      'Envestnet’s own estimate: a typical advisor serves 235 households and produces about 1,175 client reports a year. Saving about 55 minutes per report adds up to roughly 1,077 hours a year.',
    switching: ['Map accounts, custodians and data', 'Convert data and turn on connections', 'Run old and new side by side', 'Go live, with clients keeping their portal and reports'],
    stakeholders: {
      CEO: [
        'RIAs over $1B are 7% of firms but manage 74% of industry assets; the operating model is the difference (Envestnet, Sep 2026).',
        'Envestnet is investing $1 billion in R&D over five years and has increased its Tamarac technology investment 2.5x.',
        'The Vestmark acquisition adds institutional-grade trading and tax transition capabilities.',
      ],
      COO: [
        'No forced migration: start with one piece and connect the rest when ready.',
        'Reconciled, multi-custodian data means fewer manual reconciliations.',
        'Outsourced trading, billing and reporting are available where you don’t want to run them.',
      ],
      CTO: [
        'Keep your CRM or use Tamarac CRM; partners such as MoneyGuide, iCapital and Canoe Intelligence connect to the platform.',
        'APIs are available through the Envestnet developer portal.',
        'AI is applied to reconciled data inside the platform, not as a separate tool to learn.',
      ],
      Compliance: [
        'IPS documentation is generated from the plan data, so the proposal and the plan agree.',
        '80+ investment policy configurations, with user permissions, rights and roles.',
        'Security and compliance documentation is available in Envestnet’s Trust Center.',
      ],
    },
    research: research.map((a) => ({ q: a.q, a: a.text[0] })),
    questions: ['What would a phased switch look like for our current stack?', 'Which pieces could we start with in the first 90 days?', 'How is pricing structured for a firm our size?'],
    sources: [
      { label: 'Envestnet press release, Sep 3, 2026', url: 'https://www.envestnet.com/newsroom/press-releases/envestnet-deepens-1-billion-wealthtech-commitment-more-doubling-technology' },
      { label: 'Envestnet press release, Sep 9, 2026', url: 'https://www.envestnet.com/newsroom/press-releases/envestnet-acquire-vestmark-extending-its-capabilities-meet-advisor-markets' },
      { label: 'envestnet.com/rias', url: 'https://www.envestnet.com/rias' },
    ],
  }
}

/* Prompts follow the section in view, so the assistant is always about what's on screen. */
export const SECTION_PROMPTS: Record<string, { topic: string; ids: string[] }> = {
  latest: { topic: 'the latest research', ids: ['research', 'fit', 'brief'] },
  explainer: { topic: 'what Envestnet does', ids: ['what', 'crm', 'brief'] },
  platform: { topic: 'the platform', ids: ['planning', 'reporting', 'handoff', 'models'] },
  'ninety-days': { topic: 'switching', ids: ['switch', 'crm', 'brief'] },
  stories: { topic: 'client stories', ids: ['stories', 'fit', 'brief'] },
  next: { topic: 'the demo', ids: ['agenda', 'pricing', 'brief'] },
  insights: { topic: 'the latest research', ids: ['research', 'brief', 'fit'] },
  faq: { topic: 'common questions', ids: ['pricing', 'crm', 'switch'] },
}

// Parts of the brief that don't depend on the answers (switching plan, stakeholder points, sources, demo questions).
export const BRIEF_BASE = buildBrief([BRIEF_STEPS[0].options[0], BRIEF_STEPS[1].options[0], BRIEF_STEPS[2].options[0]], [])
