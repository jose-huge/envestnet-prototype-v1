# Envestnet prototype v1

High-fidelity wireframe of the homepage hero, the Dial and the platform map. Pre-brand, built on shadcn/ui so pieces can be reskinned once the new brand lands in January.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

Requires Node 20+.

## What's in it

| Beat | What it shows | Where |
|---|---|---|
| 1. Position | "Everything your practice runs on, connected." with the 1-in-3 proof point, over a live 3D constellation | `src/components/Hero.tsx`, `Constellation.tsx` |
| 2. The Dial | Control slider (Build / Run / Mix / Hand off), role toggle, "already uses Envestnet" switch, other doors | `Hero.tsx`, `DialControls.tsx` |
| Page rebuild | Everything below the hero morphs to the Dial answer (GSAP Flip): URL, headline, flow, what you do / what Envestnet does, proof | `ForYou.tsx`, `App.tsx` |
| 3. Envestnet in 60 seconds | Three lines, a diagram that draws on scroll, draft comparison FAQ ("vs. Orion") | `Explainer.tsx` |
| 4. Platform map | Capabilities grouped by job; lit cards float forward; hover shows connections | `PlatformMap.tsx` |
| Pocket tours | 7 animated product mockups, captions first, sample data | `src/components/tours/` |
| 5. Proof | Dated proof band (with "figure to lock" flags), T3 score strip, story cards with "firms like mine" filter (Flip), 90-day switch timeline that fills on scroll | `Proof.tsx` |
| 6. Next step | Agenda + "Book 15 minutes"; next step for all 7 audiences, defaulted from the Dial | `NextStep.tsx` |
| Booking | Skip-the-form pattern (Plaid): book a time, chat live, or watch a tour. 3 fields, Dial answer carried in | `BookDialog.tsx` |
| 7. Close | Promotion container chosen by the Dial, dated insights, subscribe (email + role) | `Close.tsx` |
| Footer | Log in and Support as real buttons (56% of visits are logins), sitemap columns | `SiteFooter.tsx` |
| Dial dock | Compact slider docks at the bottom once the hero scrolls away | `DialDock.tsx` |

## Wow moments

- **Constellation (three.js / react-three-fiber).** 8 capability nodes on the real product connections. The Dial lights the relevant nodes and sends data particles along the flow in order (e.g. plan → trade → report → CRM). About 420 ambient points; every third is lit, a quiet nod to "a third of US advisors."
- **Page rebuilds live (GSAP Flip).** Moving the slider re-lays out the page instead of swapping text.
- **Product tours.** Real-UI-style screens that animate one job (e.g. rebalance 200 accounts).

## Editing copy

All Dial copy, nodes, edges and proof points live in `src/data/dial.ts`. Beats 3, 5, 6 and 7 (FAQ, proof band, stories, 90-day plan, audiences, promos, insights) live in `src/data/content.ts`, each tagged sourced, lock, placeholder or draft. Each stop is tagged `envestnet` (from the intake call) or `hypothesis` (to validate in the tree test). Tour copy and sample data live in `src/components/tours/screens.tsx`.

## Notes

- **shadcn/ui:** components in `src/components/ui` follow shadcn's new-york source (Radix + CVA + Tailwind v4). They were written by hand because the shadcn registry was unreachable from the build environment. `components.json` is set up, so `npx shadcn@latest add <component>` works locally.
- **Deep links for review:** set `window.__PREVIEW` before the app loads to open a state, e.g. `{ stop: 3, role: 'leader', scrollTo: 'for-you' }`, `{ client: true, scrollTo: 'platform' }`, `{ tour: 'rebalance' }`, `{ reduced: true }`.
- **Reduced motion** is respected: the constellation stops drifting, Flip and entrance animations are skipped.
- **Figures to lock before showing externally:** see the open questions in the homepage content outline (platform assets, RIA count, "Mix" stop proof point). Tour numbers are sample data, not Envestnet claims.
- **Placeholders to replace:** story cards and insights are illustrative; FAQ answers on Orion and integrations are drafts for compliance; the 90-day owners need names.
- **Not included:** real product screens, analytics, CMS wiring, live Qualified/Calendly embeds.
