// All Dial content lives here so copy can change without touching components.
// Source tags: "envestnet" = from the intake call, "hypothesis" = Huge hypothesis to validate in the tree test.

export type StopKey = 'build' | 'run' | 'mix' | 'handoff'
export type Role = 'advisor' | 'leader'
export type NodeKey =
  | 'planning'
  | 'trading'
  | 'reporting'
  | 'integrations'
  | 'data'
  | 'managed'
  | 'uma'
  | 'strategy'
export type TourKey = 'rebalance' | 'planning' | 'reporting' | 'managed' | 'strategy' | 'integrations' | 'data'

export interface PlatformNode {
  key: NodeKey
  title: string
  product: string
  job: 'Plan' | 'Invest' | 'Report' | 'Run the firm' | 'Hand off' | 'Build'
  line: string
  tour: TourKey
  tourTitle: string
  // position in the 3D constellation
  pos: [number, number, number]
}

export const NODES: PlatformNode[] = [
  { key: 'planning', title: 'Financial planning', product: 'MoneyGuide', job: 'Plan', line: 'Plan data flows straight into proposals.', tour: 'planning', tourTitle: 'From plan to proposal', pos: [-2.6, 1.1, 0.4] },
  { key: 'trading', title: 'Trading & rebalancing', product: 'Tamarac', job: 'Invest', line: 'Rebalance every account in one pass.', tour: 'rebalance', tourTitle: 'Rebalance a model in one pass', pos: [-0.6, 0.2, 1.4] },
  { key: 'reporting', title: 'Reporting & client portal', product: 'Tamarac', job: 'Report', line: 'Client-ready reports in minutes, shared to the portal.', tour: 'reporting', tourTitle: 'Build a client report', pos: [1.6, 1.3, 0.6] },
  { key: 'integrations', title: 'CRM & custodian connections', product: 'Integrations', job: 'Run the firm', line: 'Keep your CRM. Connect the rest.', tour: 'integrations', tourTitle: 'Keep your CRM, connect the rest', pos: [2.8, -0.4, -0.6] },
  { key: 'data', title: 'Data & AI insights', product: 'Data', job: 'Run the firm', line: 'Insights across held-away assets, planning and tax.', tour: 'data', tourTitle: 'Spot what needs attention', pos: [0.4, 2.3, -1.2] },
  { key: 'managed', title: 'Managed solutions', product: 'Models & managed accounts', job: 'Hand off', line: 'Hand off investment management.', tour: 'managed', tourTitle: 'Hand off to a managed solution', pos: [-1.8, -1.5, -0.4] },
  { key: 'uma', title: 'Models & UMA', product: 'Overlay & tax', job: 'Invest', line: '1,700+ third-party SMAs in one account, with tax overlay.', tour: 'strategy', tourTitle: 'One model, every account', pos: [0.6, -1.4, 0.9] },
  { key: 'strategy', title: 'Strategy build', product: 'Vestmark', job: 'Build', line: 'Build a strategy once, run it at scale.', tour: 'strategy', tourTitle: 'One model, every account', pos: [2.0, -2.0, -1.6] },
]

export const EDGES: [NodeKey, NodeKey][] = [
  ['planning', 'trading'],
  ['planning', 'managed'],
  ['planning', 'data'],
  ['trading', 'reporting'],
  ['trading', 'uma'],
  ['reporting', 'integrations'],
  ['reporting', 'data'],
  ['integrations', 'trading'],
  ['managed', 'uma'],
  ['managed', 'reporting'],
  ['uma', 'strategy'],
  ['uma', 'reporting'],
  ['strategy', 'trading'],
  ['data', 'integrations'],
]

export interface StopVariant {
  key: StopKey
  label: string
  tick: string
  source: 'envestnet' | 'hypothesis'
  slug: string
  eyebrow: string
  hero: string // the page H1; repeats the stop's own word so the headline answers the Dial
  headline: string
  sub: string
  active: NodeKey[]
  flow: NodeKey[] // order data moves through, drives the particles
  you: string
  us: string
  proof: string
  proofNote?: string
  tour: TourKey
  tourCta: string
}

export const STOPS: StopVariant[] = [
  {
    key: 'build',
    label: 'I build the strategies',
    tick: 'Build',
    source: 'hypothesis',
    slug: 'strategists',
    eyebrow: 'For advisors who build investment strategies',
    hero: 'Everything your practice builds on, connected.',
    headline: 'Build it once. Run it across every account.',
    sub: 'Model management, UMA and tax overlay at scale, connected to trading and reporting.',
    active: ['strategy', 'uma', 'trading', 'reporting'],
    flow: ['strategy', 'uma', 'trading', 'reporting'],
    you: 'Design the models and own the investment view.',
    us: 'Roll them out across every account, with overlay and tax management.',
    proof: 'Vestmark, now part of Envestnet, supports $2T+ in assets and 5M+ accounts.',
    tour: 'strategy',
    tourCta: 'Watch: one model, every account',
  },
  {
    key: 'run',
    label: 'I run the portfolios',
    tick: 'Run',
    source: 'envestnet',
    slug: 'portfolio-managers',
    eyebrow: 'For advisors who run the portfolios',
    hero: 'Everything your practice runs on, connected.',
    headline: 'Rebalance every account before lunch.',
    sub: 'Trading, rebalancing and reporting in one place, connected to the plan.',
    active: ['trading', 'reporting', 'planning', 'integrations'],
    flow: ['planning', 'trading', 'reporting', 'integrations'],
    you: 'Own the portfolios and every trade decision.',
    us: 'Trading, rebalancing and reporting in one place, tied to each client’s plan.',
    proof: 'Tamarac trading & rebalancing: T3 “Software All Star,” 8.05 (2026).',
    tour: 'rebalance',
    tourCta: 'Watch: rebalance every account',
  },
  {
    key: 'mix',
    label: 'I run some, hand off the rest',
    tick: 'Mix',
    source: 'hypothesis',
    slug: 'hybrid-practices',
    eyebrow: 'For advisors who run some accounts and hand off others',
    hero: 'Mix self-managed and managed, connected.',
    headline: 'Run what you want. Hand off the rest.',
    sub: 'Self-managed and managed accounts on one connected platform, with one view of every client.',
    active: ['trading', 'uma', 'managed', 'reporting'],
    flow: ['trading', 'uma', 'managed', 'reporting'],
    you: 'Run the accounts you want to run yourself.',
    us: 'Manage the rest on models, with one view of every client.',
    proof: 'LibertyFi supports advisors across the U.S. on the Envestnet platform (client story, May 2024).',
    tour: 'managed',
    tourCta: 'Watch: hand off part of the book',
  },
  {
    key: 'handoff',
    label: 'Handle the investing for me',
    tick: 'Hand off',
    source: 'hypothesis',
    slug: 'hand-it-off',
    eyebrow: 'For advisors who want the investing handled',
    hero: 'Hand off the investing, stay connected.',
    headline: 'Hand off the investing. Keep the relationship.',
    sub: 'Managed solutions and models, connected to your plans and reports, so your time goes to clients.',
    active: ['managed', 'uma', 'planning', 'reporting'],
    flow: ['planning', 'managed', 'uma', 'reporting'],
    you: 'Own the plan and the client relationship.',
    us: 'Investment management on models from leading asset managers.',
    proof: 'Custom Model Solutions: asset-manager-built models with outsourced trading, billing and reporting (Oct 2026).',
    tour: 'managed',
    tourCta: 'Watch: from plan to managed account',
  },
]

export const LEADER = {
  eyebrow: 'For firm leaders',
  sub: 'One platform for the whole firm: standardize where it counts, personalize where it matters, and run as one firm.',
  you: 'Set the strategy and standards for every advisor.',
  proof: 'Nearly 40% of $1B+ RIAs work with Envestnet (as of Dec 31, 2024).',
  addNodes: ['data', 'integrations'] as NodeKey[],
}

// Nodes an "already on Envestnet" firm is shown as running today (illustrative).
export const IN_USE: NodeKey[] = ['trading', 'reporting', 'integrations']

export const OTHER_DOORS = ['Broker-dealer home office', 'Asset manager', 'Bank or trust']

export interface DialState {
  stop: number
  role: Role
  client: boolean
}

export function resolve(state: DialState) {
  const v = STOPS[state.stop]
  const leader = state.role === 'leader'
  const active = leader ? Array.from(new Set([...v.active, ...LEADER.addNodes])) : v.active
  return {
    ...v,
    eyebrow: state.client ? 'Your firm already runs on Envestnet' : leader ? `${LEADER.eyebrow} · ${v.tick.toLowerCase()}` : v.eyebrow,
    sub: leader ? LEADER.sub : v.sub,
    you: leader ? LEADER.you : v.you,
    proof: leader ? LEADER.proof : v.proof,
    proofNote: leader ? undefined : v.proofNote,
    active,
    inUse: state.client ? IN_USE : ([] as NodeKey[]),
    url: state.client ? `envestnet.com/your-firm?mode=${v.key}` : `envestnet.com/for/${leader ? 'firm-leaders/' : ''}${v.slug}`,
    primaryCta: state.client ? 'See what you can turn on' : v.tourCta,
  }
}

export type Resolved = ReturnType<typeof resolve>
