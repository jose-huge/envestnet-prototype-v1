# Envestnet homepage prototype — context for Claude Code

Huge's pitch prototype for the Envestnet website RFP. Proof of thinking, not a production build. Pre-brand: Envestnet's new brand lands Jan 2027, so styling stays neutral (shadcn) and easy to reskin.

## Stack
Vite + React 19 + TypeScript, Tailwind v4, shadcn/ui (hand-written in `src/components/ui`, new-york style, Radix + CVA), GSAP (Flip, ScrollTrigger), three.js via @react-three/fiber. Run: `npm install && npm run dev`.

## The idea
Headline: "Everything your practice runs on, connected." The Dial (control slider: Build / Run / Mix / Hand off, plus advisor/firm-leader toggle) rebuilds the page live. Personalization is self-declared only (no CRM data in MVP). Existing-client mode (`dial.client`: products in use, cross-sell copy) has no on-page control: in production it switches on when the visitor is logged in. In the prototype, preview it with `window.__PREVIEW = { client: true }`.

## Page order (src/App.tsx)
Hero + Dial (dark, 3D constellation) → Proof stats strip → "Rebuilt for you" (ForYou) → Envestnet in 60 seconds (Explainer) → Platform map + product tours (dark) → First 90 days → Firms like yours (testimonials + stats, filtered by Dial) → Next step (dark) → Insights/promo/subscribe (Close) → Footer (dark).

## Where things live
- All Dial copy, nodes, edges: `src/data/dial.ts`
- Beats 3/5/6/7 content (FAQ, proof stats, stories, 90 days, audiences, promos): `src/data/content.ts`. Items are tagged sourced / lock / placeholder / draft.
- Theme tokens: `src/index.css`. Light is default; add `class="dark"` to a section to scope dark tokens.
- `window.__PREVIEW = { stop, role, client, scrollTo, tour, reduced }` deep-links a state for screenshots.
- `share/envestnet-homepage-prototype.html` is a single-file build for sharing (vite-plugin-singlefile, not in package.json).

## Rules
- Never present placeholder numbers or quotes as real. Keep "Illustrative" / "Figure to lock" / "Sample data" labels until Envestnet supplies approved data.
- Figures still to lock: platform assets ($6.2T / $6.5T / $7.4T / "nearly $8T"), RIA count (1,800 / 2,400 / 2,700).
- Respect prefers-reduced-motion. Keep layouts working at phone width.
- Copy voice: direct, specific, numeric, no hype.
