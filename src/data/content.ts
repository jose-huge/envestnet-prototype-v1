// Content for beats 3, 5, 6 and 7. Status tags keep the pitch honest:
// "sourced" = from the RFP, intake call or research; "lock" = figure Envestnet must confirm; "placeholder" = sample to replace.

import type { DialState, StopKey } from './dial'

export type Status = 'sourced' | 'lock' | 'placeholder' | 'draft'

/* Beat 3: Envestnet in 60 seconds */
export const EXPLAINER = {
  headline: 'The technology behind a third of US advisors.',
  body: 'Plan, invest, report and run your firm on one connected platform. Use all of it or just the piece you need. Run the investing yourself, hand it off, or anywhere in between.',
  faq: [
    {
      q: 'What does Envestnet actually do?',
      a: 'It gives advisors and firms the software to plan, invest, report and run the business, plus managed solutions when they want to hand off investment management. Each piece works alone or connected.',
    },
    {
      q: 'How is Envestnet different from Orion?',
      a: 'Draft for compliance: a factual, sourced comparison on integration depth, managed solutions and scale. This is the page AI answer engines and sales both point to.',
    },
    {
      q: 'Can I keep the CRM and custodian I already use?',
      a: 'Draft for compliance: list the supported CRMs and custodians, and how deep each connection goes (one-way, two-way, native).',
    },
    {
      q: 'Do I have to switch everything at once?',
      a: 'No. Start with the piece you need and connect the rest when you’re ready. Vestmark’s commitment is “no forced migrations.”',
    },
  ],
}

/* Beat 5: Proof */
export interface ProofStat {
  value: string
  label: string
  asOf: string
  source: string
  status: Status
}

export const PROOF_BAND: ProofStat[] = [
  { value: '~1 in 3', label: 'US advisors use Envestnet', asOf: 'Nov 2026', source: 'Envestnet RFP', status: 'sourced' },
  { value: '~40%', label: 'of $1B+ RIAs work with Envestnet', asOf: 'Dec 31, 2024', source: 'envestnet.com/rias', status: 'sourced' },
  { value: '$—T', label: 'platform assets', asOf: 'To lock', source: 'Site shows $6.2T, $6.5T, $7.4T; RFP says “nearly $8T”', status: 'lock' },
]

export const SCORES = [
  { score: '8.05', label: 'Tamarac trading & rebalancing', note: 'T3 “Software All Star”', source: 'T3/Inside Information survey, 2026' },
  { score: '24.23%', label: 'MoneyGuide planning market share', note: 'Among planning tools', source: 'T3/Inside Information survey, 2026' },
]

export type Segment = 'RIA under $1B' | 'RIA $1B+' | 'Enterprise'

export interface Story {
  firm: string
  segment: Segment
  stops: StopKey[]
  quote: string
  person: string // role only until Envestnet supplies a named, approved client
  initials: string
  stats: { value: string; label: string }[]
  goal: string
  tools: string[]
  change: string
  outcome: string
  metric: string
}

// Illustrative only. Quotes, roles and numbers are placeholders; Envestnet supplies real, approved testimonials.
export const STORIES: Story[] = [
  {
    firm: 'Founder-led RIA, 3 offices',
    segment: 'RIA under $1B',
    stops: ['run', 'mix'],
    quote: 'Quarter-end used to eat a week of my team’s time. Now we rebalance every account in a morning and spend the rest of the week with clients.',
    person: 'Founder & CIO',
    initials: 'FC',
    stats: [{ value: '900', label: 'accounts on models' }, { value: '1 morning', label: 'quarter-end rebalance' }, { value: '4 days', label: 'back per quarter' }],
    goal: 'Stop rebalancing in spreadsheets.',
    tools: ['Tamarac trading', 'Tamarac reporting'],
    change: 'Moved 900 accounts to model-based rebalancing.',
    outcome: 'Quarter-end rebalance in a morning, not a week.',
    metric: '1 morning',
  },
  {
    firm: 'Multi-office RIA consolidator',
    segment: 'RIA $1B+',
    stops: ['run', 'build'],
    quote: 'We absorbed two firms without standing up a second tech stack. Same data, same reports, one standard across every advisor.',
    person: 'Chief Operating Officer',
    initials: 'CO',
    stats: [{ value: '90 days', label: 'to migrate 2 firms' }, { value: '60', label: 'advisors on one standard' }, { value: '0', label: 'client-facing downtime' }],
    goal: 'Absorb two acquisitions without a second tech stack.',
    tools: ['Tamarac', 'Integrations', 'Data & AI'],
    change: 'Migrated both firms in 90 days, no client-facing downtime.',
    outcome: 'One data model and reporting standard across 60 advisors.',
    metric: '90 days',
  },
  {
    firm: 'Independent advisor team',
    segment: 'RIA under $1B',
    stops: ['handoff', 'mix'],
    quote: 'Handing off the investing didn’t mean handing off the client. We kept the relationship and doubled the time we spend in reviews.',
    person: 'Lead Advisor, CFP®',
    initials: 'LA',
    stats: [{ value: '2x', label: 'review meetings' }, { value: '100%', label: 'of plans tied to a model' }, { value: '3 wks', label: 'to hand off the book' }],
    goal: 'Spend time with clients, not on trading.',
    tools: ['MoneyGuide', 'Managed solutions'],
    change: 'Handed off investment management to models tied to each plan.',
    outcome: 'Advisors kept the relationship and doubled review meetings.',
    metric: '2x reviews',
  },
  {
    firm: 'Broker-dealer advisor program',
    segment: 'Enterprise',
    stops: ['handoff', 'build'],
    quote: 'Our recruits understand the program on day one. It carries our name, and the platform behind it just works.',
    person: 'Head of Advisor Technology',
    initials: 'HT',
    stats: [{ value: '2,000', label: 'advisors on one program' }, { value: '1', label: 'white-labeled platform' }, { value: 'Day 1', label: 'recruit onboarding' }],
    goal: 'Give 2,000 advisors one managed-account program.',
    tools: ['Managed solutions', 'Models & UMA'],
    change: 'Launched a white-labeled program powered by Envestnet.',
    outcome: 'A story recruits understand on day one.',
    metric: '2,000 advisors',
  },
  {
    firm: 'Strategist team at an RIA',
    segment: 'RIA $1B+',
    stops: ['build'],
    quote: 'We build the model once. Every account follows the house view, with tax budgets and restrictions handled per client.',
    person: 'Director of Investments',
    initials: 'DI',
    stats: [{ value: '1', label: 'model, every account' }, { value: '$2,500', label: 'tax budget per account' }, { value: '±3%', label: 'drift band, monitored' }],
    goal: 'Run one model across every account, tax-aware.',
    tools: ['Models & UMA', 'Overlay & tax'],
    change: 'Built the model once and rolled it out with tax budgets per account.',
    outcome: 'Every account aligned to the house view.',
    metric: 'Every account',
  },
]

export const NINETY_DAYS = [
  { days: 'Day 0–15', title: 'Map', body: 'Accounts, custodians and data mapped. Integrations scoped.', owner: 'Implementation lead (name TBD)' },
  { days: 'Day 15–45', title: 'Convert', body: 'Data converted and connections turned on. Your CRM stays.', owner: 'Data conversion team' },
  { days: 'Day 45–75', title: 'Run in parallel', body: 'Old and new run side by side. Advisors trained by role.', owner: 'Client success lead' },
  { days: 'Day 75–90', title: 'Go live', body: 'Switch over. Nothing goes dark for clients.', owner: 'Implementation lead' },
]

/* Beat 6: Next step by audience */
export type AudienceKey = 'advisor' | 'leader' | 'client' | 'bd' | 'am' | 'bank' | 'browse'

export const AUDIENCES: { key: AudienceKey; label: string; primary: string; secondary: string; dest: string }[] = [
  { key: 'advisor', label: 'RIA advisor', primary: 'Watch the 90-second tour', secondary: 'Book 15 minutes', dest: 'Tour, then inline scheduler' },
  { key: 'leader', label: 'Firm leader', primary: 'Book 15 minutes', secondary: 'Read peer stories', dest: 'Scheduler with agenda' },
  { key: 'client', label: 'Existing client', primary: 'See what you can turn on', secondary: 'Log in', dest: 'Already-on-Envestnet view' },
  { key: 'bd', label: 'Broker-dealer home office', primary: 'Book 15 minutes with enterprise', secondary: 'See the parent story', dest: '/broker-dealers (new)' },
  { key: 'am', label: 'Asset manager', primary: 'Talk to partnerships', secondary: 'Distribution overview', dest: '/asset-managers' },
  { key: 'bank', label: 'Bank or trust', primary: 'Book 15 minutes', secondary: 'Security and compliance overview', dest: '/banks (new)' },
  { key: 'browse', label: 'Just browsing', primary: 'Envestnet in 60 seconds', secondary: 'Subscribe', dest: 'Explainer page' },
]

export function audienceFor(d: DialState): AudienceKey {
  return d.client ? 'client' : d.role === 'leader' ? 'leader' : 'advisor'
}

/* Beat 7: Close */
export const PROMOS: Record<'advisor' | 'leader' | 'client', Record<StopKey, { kicker: string; title: string; cta: string }>> = {
  advisor: {
    build: { kicker: 'Webinar · Dec 4', title: 'Running one model across every account, tax-aware', cta: 'Save a seat' },
    run: { kicker: 'Webinar · Dec 4', title: 'Rebalancing at scale: a live walkthrough', cta: 'Save a seat' },
    mix: { kicker: 'Guide', title: 'When to run it yourself and when to hand it off', cta: 'Read the guide' },
    handoff: { kicker: 'Guide', title: 'Choosing a managed solution: 7 questions to ask', cta: 'Read the guide' },
  },
  leader: {
    build: { kicker: 'Playbook', title: 'One house view across every advisor', cta: 'Get the playbook' },
    run: { kicker: 'Playbook', title: 'Absorbing an acquisition without a second tech stack', cta: 'Get the playbook' },
    mix: { kicker: 'Playbook', title: 'Standardize models without losing advisor freedom', cta: 'Get the playbook' },
    handoff: { kicker: 'Playbook', title: 'Launching a firm-wide managed-account program', cta: 'Get the playbook' },
  },
  client: {
    build: { kicker: 'New this quarter', title: 'Strategy build is coming to the platform', cta: 'See what’s new' },
    run: { kicker: 'New this quarter', title: 'Turn on planning: connect MoneyGuide to Tamarac', cta: 'See how' },
    mix: { kicker: 'New this quarter', title: 'Hand off part of your book in a few clicks', cta: 'See how' },
    handoff: { kicker: 'New this quarter', title: 'New model programs from 10 asset managers', cta: 'Browse models' },
  },
}

// Illustrative: titles, dates and summaries are placeholders. Art is generated (scripts/gen-insight-art.py).
export const INSIGHTS = [
  { type: 'Article', date: 'Nov 6, 2026', read: '6 min', title: 'The unbundled tech stack', lead: 'Most firms now run more than one vendor.', desc: 'We looked at how advisory firms assemble their technology today, where the seams show, and what it costs to keep every piece talking to the others.', author: 'Envestnet Research', img: '/insights/insight-1.jpg' },
  { type: 'Video', date: 'Oct 29, 2026', read: '4 min', title: 'Breakaway advisors: the first 90 days', lead: 'The first 90 days of tech decisions set the pace.', desc: 'Three advisors who left a larger firm walk through what they chose first, what they delayed, and what they would do differently.', author: 'Advisor Solutions', img: '/insights/insight-2.jpg' },
  { type: 'Report', date: 'Oct 21, 2026', read: '12 min', title: 'Managed accounts in 2027', lead: 'Managed accounts are still where the growth is.', desc: 'Our annual look at flows, fees and adoption, and which advisor segments are moving assets onto models the fastest.', author: 'Envestnet Research', img: '/insights/insight-3.jpg' },
  { type: 'Article', date: 'Oct 8, 2026', read: '5 min', title: 'Tax-aware investing at scale', lead: 'Tax alpha is now a workflow, not a project.', desc: 'How firms are moving tax-loss harvesting and overlay from a quarterly exercise to something that runs on every account, every day.', author: 'Envestnet Research', img: '/insights/insight-4.jpg' },
  { type: 'Report', date: 'Sep 24, 2026', read: '10 min', title: 'The next wave of RIA consolidation', lead: 'Acquirers are buying platforms, not just books.', desc: 'What integration looks like after the deal closes, and why a shared data model decides how quickly two firms become one.', author: 'Advisor Solutions', img: '/insights/insight-5.jpg' },
]
