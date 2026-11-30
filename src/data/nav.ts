// Mega menu content. Labels are placeholders for the future information architecture, not final names.
//
// One menu for everyone: the four top-line categories and everything under them are the same for every visitor. Personalization
// lives in search and in the pages themselves, and the menu is the safety net that makes the whole offering findable.

export interface NavColumn {
  // A small heading above the list. Products & Platform has three; the others have none.
  heading?: string
  items: string[]
}

export interface NavCard {
  title: string
  text: string
  // Placeholder art until real imagery is chosen. `position` is the object-position of the crop.
  src: string
  position: string
}

export interface NavCategory {
  key: 'solutions' | 'products' | 'insights' | 'about'
  label: string
  columns: NavColumn[]
  cards: [NavCard, NavCard]
}

export const NAV_CATEGORIES: NavCategory[] = [
  {
    key: 'solutions',
    label: 'Solutions',
    columns: [{ items: ['Portfolio management', 'Planning & advice', 'Outsourced investing', 'Strategy building', 'All solutions'] }],
    cards: [
      { title: 'Solutions overview', text: 'See how Envestnet fits the way you work.', src: '/nav/thumb-1.jpg', position: '50% 62%' },
      { title: 'Watch a product tour', text: 'One job, start to finish, in about a minute.', src: '/nav/thumb-2.jpg', position: '50% 55%' },
    ],
  },
  {
    key: 'products',
    label: 'Products & Platform',
    columns: [
      { heading: 'Platform', items: ['Tamarac', 'MoneyGuide', 'Trading & UMAs', 'Billing', 'CRM & Portal'] },
      { heading: 'Data & Integrations', items: ['Wealth data', 'Bank data', 'Analytics', 'Open banking', 'Integrations'] },
      { heading: 'Investment Solutions', items: ['Direct indexing', 'Tax management', 'Alternatives', 'Sustainable investing', 'High net worth', 'Retirement'] },
    ],
    cards: [
      { title: 'Platform overview', text: 'Explore how planning, trading and reporting connect.', src: '/nav/thumb-1.jpg', position: '50% 40%' },
      { title: 'Data & AI insights', text: 'Spot what needs attention across your clients.', src: '/nav/thumb-2.jpg', position: '50% 75%' },
    ],
  },
  {
    key: 'insights',
    label: 'Insights & Proof',
    columns: [{ items: ['Why Envestnet', 'Client stories', 'Research', 'Guides'] }],
    cards: [
      { title: 'Latest research', text: 'Findings on planning, tax and portfolio trends.', src: '/nav/thumb-1.jpg', position: '50% 20%' },
      { title: 'Client stories', text: 'How firms like yours run on one platform.', src: '/nav/thumb-2.jpg', position: '50% 30%' },
    ],
  },
  {
    key: 'about',
    label: 'About',
    columns: [{ items: ['About Envestnet', 'Leadership', 'Careers', 'News', 'Events'] }],
    cards: [
      { title: 'Our story', text: 'Who we are and what we are building.', src: '/nav/thumb-1.jpg', position: '50% 50%' },
      { title: 'Join Envestnet', text: 'See open roles across the company.', src: '/nav/thumb-2.jpg', position: '50% 40%' },
    ],
  },
]
