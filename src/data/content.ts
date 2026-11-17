// Content for beats 3, 5, 6 and 7. Status tags keep the pitch honest:
// "sourced" = from the RFP, intake call or research; "lock" = figure Envestnet must confirm; "placeholder" = sample to replace.

import type { DialState, StopKey, TourKey } from './dial'

export type Status = 'sourced' | 'lock' | 'placeholder' | 'draft'

/* Beat 3: Envestnet in 60 seconds */
export const EXPLAINER = {
  headline: 'The technology behind a third of US advisors.',
  body: 'Advisors use Envestnet to plan, invest, report and run their firms on one connected platform. You can use all of it or start with one piece, and you can run the investing yourself, hand it off, or do some of each.',
  faq: [
    {
      q: 'What does Envestnet actually do?',
      a: 'It gives advisors and firms the software to plan, invest, report and run the business, plus managed solutions when they want to hand off investment management. Each piece works alone or connected.',
    },
    {
      q: 'How is Envestnet different from Orion?',
      a: 'Envestnet brings planning (MoneyGuide), trading and reporting (Tamarac) and managed solutions, including 1,700+ third-party SMAs, onto one platform used by more than a third of advisors. A sourced side-by-side comparison is in compliance review.',
    },
    {
      q: 'Can I keep the CRM and custodian I already use?',
      a: 'Yes. Keep your CRM or use Tamarac CRM. Custodian data comes in reconciled across custodians, and partners such as MoneyGuide, iCapital and Canoe Intelligence plug in.',
    },
    {
      q: 'Do I have to switch everything at once?',
      a: 'No. Start with the piece you need and connect the rest when you’re ready. Envestnet’s stated approach, from the Vestmark announcement: “no forced migration.”',
    },
  ],
}

/* Beat 5: Proof */
export interface ProofStat {
  value: string
  label: string
  asOf: string
  source: string
  url?: string
  status: Status
}

export const PROOF_BAND: ProofStat[] = [
  { value: '~1 in 3', label: 'US advisors use Envestnet', asOf: 'Sep 9, 2026', source: 'Envestnet press release', url: 'https://www.envestnet.com/newsroom/press-releases/envestnet-acquire-vestmark-extending-its-capabilities-meet-advisor-markets', status: 'sourced' },
  { value: '~40%', label: 'of $1B+ RIAs work with Envestnet', asOf: 'Dec 31, 2024', source: 'envestnet.com/rias', url: 'https://www.envestnet.com/rias', status: 'sourced' },
  { value: '$8T', label: 'in platform assets', asOf: 'Sep 9, 2026', source: 'Envestnet press release', url: 'https://www.envestnet.com/newsroom/press-releases/envestnet-acquire-vestmark-extending-its-capabilities-meet-advisor-markets', status: 'lock' }, // now public in the Vestmark release; older site pages still show $6.2T–$7.4T
]

export const SCORES = [
  { score: '8.05', label: 'Tamarac trading & rebalancing', note: 'T3 “Software All Star”', source: 'T3/Inside Information survey, 2026' },
  { score: '24.23%', label: 'MoneyGuide planning market share', note: 'Among planning tools', source: 'T3/Inside Information survey, 2026' },
]

export type Segment = 'RIAs' | 'Enterprise'

export interface Story {
  firm: string
  place?: string
  segment: Segment
  stops: StopKey[]
  fact: string // one verifiable line, shown on the card art
  outcome: string // our summary of the published story, not a quote
  url: string
  date: string
}

// Real, public client stories from envestnet.com/client-stories and resources.envestnet.com (checked Nov 12, 2026).
// Facts are from the published pieces; outcome lines are summaries, not quotes. Check with Envestnet before reuse.
export const STORIES: Story[] = [
  {
    firm: 'LibertyFi',
    place: 'Birmingham, AL',
    segment: 'RIAs',
    stops: ['run', 'mix'],
    fact: '$20B+ in client assets (combined firm, May 2024)',
    outcome: 'Started at a kitchen table in 2017, LibertyFi now supports advisors across the U.S. on the Envestnet platform.',
    url: 'https://www.envestnet.com/wealth-management/finding-success-unlikely-city',
    date: 'May 13, 2024',
  },
  {
    firm: 'Osaic',
    place: 'Phoenix, AZ',
    segment: 'Enterprise',
    stops: ['build', 'handoff'],
    fact: '11,000 advisors · 10+ years on Envestnet',
    outcome: 'Osaic builds a community for its 11,000 advisors on technology it has run with Envestnet for more than a decade.',
    url: 'https://www.envestnet.com/wealth-management/success-through-partnership-and-growth',
    date: 'May 13, 2024',
  },
  {
    firm: 'Park Avenue Securities',
    place: 'New York, NY',
    segment: 'Enterprise',
    stops: ['mix', 'handoff'],
    fact: 'Technology, teaming and relationships',
    outcome: 'Park Avenue Securities drives growth for its associates through technology, teaming and relationships, built on Envestnet.',
    url: 'https://www.envestnet.com/wealth-management/path-success',
    date: 'May 13, 2024',
  },
  {
    firm: 'Keebeck',
    segment: 'RIAs',
    stops: ['run', 'build'],
    fact: 'Envestnet | Tamarac',
    outcome: 'Keebeck automated billing and added reporting, a white-label client app and outside assets with Envestnet | Tamarac.',
    url: 'https://resources.envestnet.com/homepage-stream/keebeck-client-spotlight',
    date: 'Client spotlight',
  },
]

export const NINETY_DAYS = [
  { days: 'Day 0–15', title: 'Map', body: 'We map your accounts, custodians and data, and scope the integrations.', owner: 'Implementation lead' },
  { days: 'Day 15–45', title: 'Convert', body: 'We convert your data and turn on the connections. Your CRM stays where it is.', owner: 'Data conversion team' },
  { days: 'Day 45–75', title: 'Run in parallel', body: 'The old and new systems run side by side while advisors train by role.', owner: 'Client success lead' },
  { days: 'Day 75–90', title: 'Go live', body: 'You switch over, and clients keep their portal and reports the whole way.', owner: 'Implementation lead' },
]

/* Beat 6: Next step by audience */
export type AudienceKey = 'advisor' | 'leader' | 'client' | 'bd' | 'am' | 'bank' | 'browse'

export const AUDIENCES: { key: AudienceKey; label: string; primary: string; secondary: string; dest: string }[] = [
  { key: 'advisor', label: 'RIA advisor', primary: 'Watch a 60-second tour', secondary: 'Schedule a demo', dest: 'Tour, then inline scheduler' },
  { key: 'leader', label: 'Firm leader', primary: 'Schedule a demo', secondary: 'Read peer stories', dest: 'Scheduler with agenda' },
  { key: 'client', label: 'Existing client', primary: 'See what you can turn on', secondary: 'Log in', dest: 'Already-on-Envestnet view' },
  { key: 'bd', label: 'Broker-dealer home office', primary: 'Schedule a demo with enterprise', secondary: 'See the parent story', dest: '/broker-dealers (new)' },
  { key: 'am', label: 'Asset manager', primary: 'Talk to partnerships', secondary: 'Distribution overview', dest: '/asset-managers' },
  { key: 'bank', label: 'Bank or trust', primary: 'Schedule a demo', secondary: 'Security and compliance overview', dest: '/banks (new)' },
  { key: 'browse', label: 'Just browsing', primary: 'Envestnet in 60 seconds', secondary: 'Subscribe', dest: 'Explainer page' },
]

export function audienceFor(d: DialState): AudienceKey {
  return d.client ? 'client' : d.role === 'leader' ? 'leader' : 'advisor'
}

/* Beat 7: Close */
// Promotions point to real, published Envestnet resources (checked Nov 12, 2026). Events page lists none upcoming.
export const PROMOS: Record<'advisor' | 'leader' | 'client', Record<StopKey, { kicker: string; title: string; cta: string }>> = {
  advisor: {
    build: { kicker: 'Whitepaper', title: 'Investment considerations for direct indexing strategies', cta: 'Read the whitepaper' },
    run: { kicker: 'On-demand webinar · 56 min', title: 'Tamarac Report Studio: the future of advisor reporting', cta: 'Watch now' },
    mix: { kicker: 'Whitepaper', title: '5 key trends defining the RIA industry in 2026', cta: 'Read the whitepaper' },
    handoff: { kicker: 'Guide', title: 'Your guide to getting started with UMAs', cta: 'Read the guide' },
  },
  leader: {
    build: { kicker: 'Article', title: 'What firms should standardize before they scale', cta: 'Read the article' },
    run: { kicker: 'On-demand webinar', title: 'Tamarac’s 2026 roadmap: what’s new and what’s ahead', cta: 'Watch now' },
    mix: { kicker: 'Article', title: 'How firms can scale advisor flexibility without adding complexity', cta: 'Read the article' },
    handoff: { kicker: 'News · Oct 27, 2026', title: 'Custom Model Solutions: a white-labeled path to outsourced model management', cta: 'Read the release' },
  },
  client: {
    build: { kicker: 'News · Sep 9, 2026', title: 'Envestnet acquires Vestmark', cta: 'Read the release' },
    run: { kicker: 'New for Tamarac', title: 'AI Report Studio and full MoneyGuide integration', cta: 'See what’s new' },
    mix: { kicker: 'On-demand webinar', title: 'Maximizing Tamarac’s UMA platform: new features you can use today', cta: 'Watch now' },
    handoff: { kicker: 'News · Oct 27, 2026', title: 'Custom Model Solutions for RIAs', cta: 'Read the release' },
  },
}

// Real, published Envestnet pieces (checked Nov 12, 2026). Leads and summaries are ours; titles, dates and sources are theirs.
// `stops` / `leader` let the Dial pick and order them. Art is generated (scripts/gen-insight-art.py).
export interface Insight {
  type: 'Research' | 'Article' | 'Whitepaper'
  date: string
  read?: string
  title: string
  lead: string
  desc: string
  author: string
  byline?: { name: string; photo: string } // named author and headshot, from the article page
  img: string
  url: string
  stops: StopKey[]
  leader?: boolean
}

export const INSIGHTS: Insight[] = [
  { type: 'Research', date: 'Oct 7, 2026', read: '5 min', title: 'Retainer fees and the move to planning-led advice', lead: 'Planning retainer fees are up 52% since 2023.', desc: 'Findings from the 2026 State of Financial Planning Fees study with Datos Insights: more advisors charge retainers, and planning technology is how they show the value of advice.', author: 'Envestnet | MoneyGuide', byline: { name: 'Matt Wilson', photo: 'https://www.envestnet.com/sites/default/files/2024-06/matt-wilson-headshot.png' }, img: '/insights/insight-2.jpg', url: 'https://www.envestnet.com/financial-planning/retainer-fees-and-the-move-to-planning-led-advice', stops: ['handoff', 'mix'] },
  { type: 'Article', date: 'Oct 14, 2026', title: 'The future of tax management is year-round, not year end', lead: 'Tax management is moving from a December task to an everyday one.', desc: 'Why firms are building tax awareness into ongoing portfolio decisions instead of saving it for year end.', author: 'Envestnet', byline: { name: 'Erik Preus', photo: 'https://www.envestnet.com/sites/default/files/2023-09/Erik-Prues.jpg' }, img: '/insights/insight-4.jpg', url: 'https://www.envestnet.com/tax-management/future-tax-management-year-round', stops: ['build'] },
  { type: 'Article', date: 'Sep 23, 2026', title: 'Why client reporting becomes a growth bottleneck for RIAs', lead: 'Reporting can become the bottleneck as an RIA grows.', desc: 'How smarter reporting cuts the prep work, so advisors spend more time on the client conversations that matter.', author: 'Envestnet', byline: { name: 'Ryan Bamert', photo: 'https://www.envestnet.com/sites/default/files/2025-12/ryan-bamert.png' }, img: '/insights/insight-1.jpg', url: 'https://www.envestnet.com/rias/why-client-reporting-becomes-a-growth-bottleneck-for-RIAs', stops: ['run'] },
  { type: 'Article', date: 'Oct 19, 2026', title: 'What firms should standardize before they scale', lead: 'A few shared standards make growth easier.', desc: 'A look at the foundations growing firms put in place before they add advisors and clients.', author: 'Envestnet', img: '/insights/insight-5.jpg', url: 'https://www.envestnet.com/wealth-management/what-firms-should-standardize-before-they-scale', stops: ['mix'], leader: true },
  { type: 'Whitepaper', date: '2026', title: '5 key trends defining the RIA industry in 2026', lead: 'More advisors are using AI-powered tools, and it is showing up in client conversations.', desc: 'Envestnet’s outlook for RIAs this year, including how more advisors are adopting AI-powered tools to cut back-office work and anticipate client needs.', author: 'Envestnet', img: '/insights/insight-3.jpg', url: 'https://resources.envestnet.com/homepage-stream/5-key-trends-defining-the-ria-industry-in-2026', stops: ['run', 'build', 'mix', 'handoff'] },
]

/* Research Index: headline findings from Envestnet's own research, each sourced and linked. */
export const RESEARCH_INDEX = {
  title: '2026 State of Financial Planning Fees',
  url: 'https://www.envestnet.com/financial-planning/retainer-fees-and-the-move-to-planning-led-advice',
  source: 'Datos Insights survey of 491 financial advisors, Q1 2026, and Envestnet | MoneyGuide survey of 600 financial advisors, 2023.',
  stats: [
    { value: '52%', label: 'rise in the average planning retainer fee since 2023, to $6,815' },
    { value: '38%', label: 'of advisors now use retainer fees, up from 14% in 2023' },
    { value: '79%', label: 'use planning technology to quantify the impact of their advice' },
  ],
}

/* Insights for your practice (thought leadership): one real Envestnet read at the end of each product tour (checked Nov 12, 2026). */
export const TOUR_READS: Record<TourKey, { type: string; title: string; url: string }> = {
  rebalance: { type: 'Article', title: 'The future of tax management is year-round, not year end', url: 'https://www.envestnet.com/tax-management/future-tax-management-year-round' },
  planning: { type: 'Research', title: 'Retainer fees and the move to planning-led advice', url: 'https://www.envestnet.com/financial-planning/retainer-fees-and-the-move-to-planning-led-advice' },
  reporting: { type: 'Article', title: 'Why client reporting becomes a growth bottleneck for RIAs', url: 'https://www.envestnet.com/rias/why-client-reporting-becomes-a-growth-bottleneck-for-RIAs' },
  managed: { type: 'Guide', title: 'Your guide to getting started with UMAs', url: 'https://resources.envestnet.com/homepage-stream/your-guide-to-getting-started-with-umas' },
  strategy: { type: 'Whitepaper', title: 'Investment considerations for direct indexing strategies', url: 'https://resources.envestnet.com/homepage-stream/investment-considerations-for-direct-indexing-strategies' },
  integrations: { type: 'Brochure', title: 'Unlock the full power of Envestnet | Tamarac with iCapital', url: 'https://resources.envestnet.com/homepage-stream/unlock-the-full-power-of-envestnet-tamarac-with-icapital' },
  data: { type: 'Whitepaper', title: '5 key trends defining the RIA industry in 2026', url: 'https://resources.envestnet.com/homepage-stream/5-key-trends-defining-the-ria-industry-in-2026' },
}
