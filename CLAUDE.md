# Envestnet homepage prototype — context for Claude Code

Huge's pitch prototype for the Envestnet website RFP. Proof of thinking, not a production build. Pre-brand: Envestnet's new brand lands Jan 2027, so styling stays neutral (shadcn) and easy to reskin.

## Stack
Vite + React 19 + TypeScript, Tailwind v4, shadcn/ui (hand-written in `src/components/ui`, new-york style, Radix + CVA), GSAP (Flip, ScrollTrigger), three.js via @react-three/fiber. Run: `npm install && npm run dev`.

## The idea
Headline: "Everything your practice runs on, connected." The Dial (control slider: Build / Run / Mix / Hand off, plus advisor/firm-leader toggle) rebuilds the page live. Personalization is self-declared only (no CRM data in MVP). Existing-client mode (`dial.client`: products in use, cross-sell copy) has no on-page control: in production it switches on when the visitor is logged in. In the prototype, preview it with `window.__PREVIEW = { client: true }`.

## Page order (src/App.tsx)
Hero + Dial (dark, a 2D tile graphic that lights with the Dial: full grid on wide desktop, two rows on phones and tablets) → ForYou ("For [advisors ▾] who [run the portfolios ▾]" + four numbered product cards, each with a tour and an "Insights for your practice" read) → Explainer (what Envestnet is + stats) → First 90 days → Firms like yours (RIA stories) → Next step (dark, one Schedule a demo action) → Close (promo, insights gallery, subscribe) → FAQ → Footer (dark). The AI assistant (AiDock) floats on top; building a business case opens BriefCanvas beside the chat.

## Where things live
- All Dial copy, nodes, edges: `src/data/dial.ts`
- Beats 3/5/6/7 content (FAQ, proof stats, stories, 90 days, audiences, promos): `src/data/content.ts`. Items are tagged sourced / lock / placeholder / draft.
- Theme tokens: `src/index.css`. Light is default; add `class="dark"` to a section to scope dark tokens.
- `window.__PREVIEW = { stop, role, client, scrollTo, tour, reduced }` deep-links a state for screenshots.
- Chat answers, business case data and section prompts: `src/data/assistant.ts`.
- Design spec for other concepts: `DESIGN.md`.
- The live prototype is this repo, deployed from `main` on Vercel. The old `share/` single-file build is not used.
- Showcase (pitch demos for the deck): `src/showcase/DemosShell.tsx` is a menu of demos (mobile → desktop resize, motion principles, atomic design), open at `?demos`. A second Vercel project builds this same repo with `VITE_SITE=showcase` and opens the shell at its root, so the showcase link always matches the prototype. Add a demo by adding an item to `GROUPS` in DemosShell.
- Password: `middleware.ts` (Vercel Routing Middleware) asks for a password on every request when the Vercel project has a `SITE_PASSWORD` environment variable; projects without it stay open. Set or change it in Vercel and redeploy.

## Rules
- Never present placeholder numbers or quotes as real. Keep "Illustrative" / "Figure to lock" / "Sample data" labels until Envestnet supplies approved data.
- Figures still to lock: platform assets ($6.2T / $6.5T / $7.4T / "nearly $8T"), RIA count (1,800 / 2,400 / 2,700).
- Respect prefers-reduced-motion. Keep layouts working at phone width.
- Copy voice, matched to envestnet.com: plain, warm and professional. Talk to the advisor as "you" and use "we" for Envestnet. Lead with the advisor's work (time, clients, growth) and name the product second. Full sentences, commas not dashes, specific numbers and named products, and "can help" / "may" for claims that aren't proven. CTAs are plain ("Schedule a demo", "Learn more", "Let's talk about your tech stack"). Avoid what makes copy read as machine-written: paired fragments ("Build it once. Run it everywhere."), "X, not Y" contrasts, parallel slogans, triplets, and words like unlock, seamless, supercharge, harness, elevate and leverage.
