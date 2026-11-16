# Envestnet homepage prototype — design system

A portable spec of the look and feel of the Huge Envestnet homepage prototype, so other concepts can match it. It describes the **wireframe system**, not a final brand: Envestnet's new brand lands January 2027, so everything here is meant to be easy to reskin. Implementation reference: `src/index.css` and `src/components/ui/*` in this repo (Tailwind v4 + shadcn/ui, new-york style).

---

## 1. Principles

1. **Navy and one teal.** Dark sections use a deep navy. A single teal accent does all the work: buttons, links, active states, data highlights. No other bright colors in the UI. These are neutral placeholders, not Envestnet brand colors.
2. **Light page, dark bands.** The page is light by default. Hero, next step (demo) and footer are full-bleed dark navy bands, so the page reads as alternating light and dark chapters.
3. **Texture, not flatness.** Every dark band and colored surface carries a subtle film grain and a soft radial glow. Nothing is a flat fill.
4. **Calm and minimal.** One idea per section, generous space, short copy. Prefer fewer, bigger elements over dense grids.
5. **Real or labeled.** Real names, numbers and sources wherever possible; anything illustrative is marked (orange FPO / Sample badges).

---

## 2. Color

All values are CSS variables. Light is the default; add the `dark` class to a section to switch it to the dark tokens.

### Light (default)

| Token | Value | Use |
|---|---|---|
| `--background` | `#f7fafc` | Page |
| `--foreground` | `#0a1e2d` | Body text, headings |
| `--card` | `#ffffff` | Cards, panels |
| `--surface` | `#eef3f8` | Soft section band |
| `--secondary` / `--muted` | `#eef3f8` | Subtle fills, tracks |
| `--muted-foreground` | `#566b7d` | Secondary text |
| `--border` | `#dbe4ec` | Hairlines |
| `--input` | `#cfdae4` | Field borders |
| `--accent` | `oklch(0.52 0.1 188)` ≈ `#007b74` | Teal, deep for contrast on light |
| `--accent-foreground` | `#ffffff` | Text on teal |
| `--warn` | `oklch(0.58 0.13 60)` ≈ `#b16512` | Orange FPO / sample flags only |

### Dark (`.dark`)

| Token | Value | Use |
|---|---|---|
| `--background` | `#020f1c` | Page navy |
| `--card` | `#0a1e2d` | Card / panel navy |
| `--surface` | `#001524` | Bar navy |
| `--secondary` / `--muted` | `#0b2635` | Raised fills |
| `--foreground` | `#eef4fa` | Text |
| `--muted-foreground` | `#8ea5b9` | Secondary text |
| `--border` | `rgb(140 185 225 / 14%)` | Hairlines (blue-tinted white) |
| `--input` | `rgb(140 185 225 / 18%)` | Field borders |
| `--accent` | `oklch(0.78 0.11 185)` ≈ `#55cec0` | Teal, bright on navy |
| `--accent-foreground` | `oklch(0.18 0.03 185)` ≈ `#011613` | Text on teal |
| `--warn` | `oklch(0.8 0.13 75)` ≈ `#eeb154` | Orange flags on dark |

**Rules**
- Use the accent at full strength only for primary actions, links and "active" states. For tints use it at low alpha: `accent/10` fills, `accent/15–20` selected states, `accent/30–45` borders.
- No gradients on buttons. No colored drop-shadows or outer glows on buttons.
- Light mint surfaces = `bg-gradient-to-br from-accent/20 via-accent/10 to-accent/[0.04]` with `border-accent/15`.

---

## 3. Typography

| Role | Font | Notes |
|---|---|---|
| Display (h1–h3, big numbers, card titles) | **Space Grotesk** 500–700 | `tracking-tight`, `text-wrap: balance` |
| Body / UI | **Inter** 400–600 | |
| Eyebrows, labels, meta, sources | **JetBrains Mono** 400–500 | Uppercase, `tracking-[0.08em]`, 10–12px, muted color |

Load: `https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Space+Grotesk:wght@500;600;700&display=swap`

**Scale** (fluid with `clamp`)
- Hero h1: `clamp(2.6rem, 6.2vw, 5rem)`, line-height 0.98, semibold
- Section h2 (large): `clamp(2.2rem, 4.8vw, 4rem)`, line-height 1
- Section h2 (standard): `clamp(1.8rem, 3.4vw, 2.6rem)`, line-height 1.05
- Card title: 20–24px display, semibold, often paired with a muted continuation (`**Financial planning** Plan data flows straight into proposals.`)
- Body large: 18px (`text-lg`), muted; body: 14–16px
- Stats: display 36–40px, `tabular-nums`, with a 14px label and a 10px mono source line

**Patterns**
- Eyebrow → headline → one line of body → actions. Eyebrows are optional; drop them when the headline stands alone.
- One headline per section. No stacked headline + sub-headline.

---

## 4. Space, shape, layout

- **Container:** `max-w-7xl` (1280px), side padding 16px (24px ≥ sm).
- **Section rhythm:** `py-24` for full sections, `py-10` for slim strips.
- **Radius:** base `0.75rem`. Buttons/inputs `rounded-md`; cards `rounded-2xl`; feature cards and image panels `rounded-3xl`; pills and chips `rounded-full`.
- **Grids:** 2-column split for copy + graphic (`lg:grid-cols-[1fr_1.1fr]`, gap 80px); bento grids on a 5-column track (spans 3+2 / 2+3); carousels for repeating items.
- **Breakpoints:** Tailwind defaults; designs must work at 375px (single column, carousels show ~85% card width so the next card peeks).
- **First screen:** the hero is 90% of the viewport height so the next section (the tailored bento) peeks above the fold. Moving the Dial should visibly change something on screen.

---

## 5. Texture and atmosphere

### Film grain (signature)
A tiled SVG noise overlay applied via a `.grain` class plus one variation:

| Class | Opacity | Blend | Use |
|---|---|---|---|
| `grain grain-dark` | 0.08 | normal | Navy bands: hero, next step, footer |
| `grain grain-color` | 0.32 | normal | Saturated/gradient art (story cards) |
| `grain grain-light` | 0.26 | multiply, **behind** content | Light mint cards and panels (keeps white cards on top clean) |

```css
.grain { position: relative; }
.grain::after {
  content: ''; position: absolute; inset: 0; z-index: 1; border-radius: inherit; pointer-events: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncR type='linear' slope='2.6' intercept='-0.8'/%3E%3CfeFuncG type='linear' slope='2.6' intercept='-0.8'/%3E%3CfeFuncB type='linear' slope='2.6' intercept='-0.8'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 240px 240px;
  opacity: var(--grain, 0.1);
  mix-blend-mode: var(--grain-blend, normal);
}
.grain-dark { --grain: 0.08; }
.grain-color { --grain: 0.32; }
.grain-light { --grain: 0.26; --grain-blend: multiply; }
.grain.grain-light { isolation: isolate; }
.grain.grain-light::after { z-index: -1; }
```

### Glows
Dark bands get one or two soft radial glows, never a flat fill:
- Teal glow: `radial-gradient(55% 60% at 78% 32%, oklch(0.55 0.1 185 / 0.28), transparent 70%)`
- Indigo counter-glow: `radial-gradient(45% 55% at 92% 85%, oklch(0.42 0.14 265 / 0.24), transparent 70%)`
- Subtle demo-section glow: `color-mix(in oklch, var(--accent) 17%, transparent)` from the bottom-right.

### Grid motif
A faint 44–64px line grid (`white` at ~7% on dark, `accent` at ~10% on light), masked with a radial or top-down fade. Can reveal on scroll.

---

## 6. Imagery

- **Generated art, one cohesive style:** layered dusk landscapes (ridges, dunes, sea, peaks, mesas) with atmospheric haze, a glowing light source, an out-of-focus foreground with bokeh, bloom, vignette and film grain. Palettes: teal, warm dusk, moonlit blue, aurora, lavender. Generator: `scripts/gen-insight-art.py`.
- Story and placeholder art: deep navy-to-teal/indigo gradients with the grain and a faint grid, firm name set large in white display type (Stripe-style "logo on image").
- People: small round headshots (24px) for authors; real photos only.
- Product UI mockups: white cards (`bg-white`, `rounded-2xl`, soft shadow `0 8px 30px -12px rgba(20,60,70,0.25)`, `ring-4 ring-white/40`) floating on mint panels, with sample data.

---

## 7. Components

### Buttons
- **Primary:** teal fill (`bg-accent text-accent-foreground`), `h-11 px-6` (lg) / `h-8 px-3` (sm), `rounded-md`, subtle `shadow-xs`, hover `accent/90`. No glow, no gradient, no icon on "Schedule a demo".
- **Outline:** border, `bg-background/40`, backdrop blur.
- **Ghost / link:** text-only, teal for links.
- Main CTA label: **"Schedule a demo"**.

### Pills, chips, badges
- **Product lockup pill:** `Envestnet | MoneyGuide` — white/80 fill, `border-foreground/10`, `rounded-full px-3 py-1`, prefix muted, product name semibold. No shadow, no icon.
- **Mono label badge:** outline, mono 10px uppercase (job labels like PLAN, INVEST). Step numbers sit inside as a 16px teal circle.
- **FPO / Sample badge:** `warn` variant (orange tint), mono uppercase, with a warning-triangle icon where it flags the whole prototype.
- **Prompt chips:** `rounded-full border px-3 py-1.5 text-xs`, hover border and text to teal.

### Cards
- **Feature/bento card (light):** mint gradient + `grain grain-light`, `rounded-3xl`. Top row: product lockup pill + step label + "Tour →" pill (fills navy on hover). Then title/continuation, then a product mockup bleeding off the card with a fade mask. The card ends with a **Go deeper strip** (below). Phones: 20px padding, step label moves above the title, title runs full width.
- **Go deeper strip:** the secondary action at the bottom of a feature card. `border-t`, `bg-white/55`, 48px thumbnail (or a book icon tile), mono eyebrow `Go deeper · Article · Oct 14, 2026`, one-line title, `↗` icon. Links to one related article, the same one the card's tour ends on. The rest of the card opens the tour.
- **Dark card:** `bg-card/40–60` on navy, `border-white/10`; selected state `border-accent/45 bg-accent/[0.07]`.
- **Story card:** art panel (gradient + grain + grid; 4:5 on phones, 4:3 two-up on desktop), firm name large, one verifiable fact on the art; below: one outcome sentence + "Read the story" link.

### Carousels and galleries
- Snap-scroll tracks, no visible scrollbar, square arrow buttons (`size-9–11 rounded-lg border bg-card`) top-right, disabled at the ends.
- Accordion gallery (insights, desktop): one open card + narrow slivers; open card grows with `flex-grow` transition (700ms, `cubic-bezier(0.65,0,0.2,1)`). Phones get a standard swipe slider instead: 85%-wide cards (image, type · date, title, read link) with dots below.

### Inline controls
- **Dotted-underline menus** turn copy into controls: `underline decoration-dotted underline-offset-[5px]`, opening a small popover list (`rounded-lg border bg-popover p-1 shadow-xl`).
- **Headline dropdowns:** the same idea at headline size, for the tailored section title: *"For [advisors ▾] who [run the portfolios ▾]"*. Phrases are teal with a 2px dotted underline and a small chevron; long phrases wrap with the sentence. No end punctuation. The body under it (24px, muted) changes with the answer.
- **Segmented toggle:** track `bg-foreground/10 border-foreground/15`, selected item filled navy, items `h-8` (`h-7` when compact).
- **Slider:** track `bg-foreground/20`, solid teal range, white thumb with teal ring.

### AI assistant
- **Dock:** dark card floating bottom-center (`max-w-2xl rounded-2xl bg-card/95 backdrop-blur-xl`), question field with sparkle icon and teal send button, a row of prompt chips, and a dotted-underline "For Advisor · Run" context control. Prompts change with the section in view.
- **Hover close:** 24×24 solid navy circle with white X, floating just above the dock's top-right corner; minimizes to a 56px round chat bubble bottom-right.
- **Conversation:** the first question (typed or a prompt) opens a 400px right side panel (page shifts left, it doesn't overlay); phones use a bottom sheet. User bubbles teal, right-aligned; assistant text plain, with action buttons (tour, Schedule a demo) and a muted source link. Prompts only, no extra controls in the dock.
- **Flows:** multi-choice questions as chips; outcome steps as check-list rows (`+` → teal check) and a stacked set of share actions (primary teal + outline).
- **Business case canvas:** when the visitor builds a business case, the chat interviews and the main area becomes the document. Desktop: a light canvas fills the page area left of the panel; phones: a `Chat | Business case` tab switch in the sheet (dot on the tab when a section fills). The document is web-formatted (white `rounded-2xl` sheet, `max-w-3xl`, numbered sections). Unanswered sections show a dashed placeholder naming the question they wait on; answered ones fade in. A top bar lists output options (Secure link, PDF, Word, Slides) as choices only: the final files would be reformatted from this page.

### Navigation
- Fixed header, transparent-dark over dark bands and light over light bands (blur behind). Flat links, no dropdowns. Right side: Dial chip (opens a compact 320px popover), "Log in", primary "Schedule a demo". Phones: hamburger with a simple list.

### Next step / demo
- One action for everyone: "Schedule a demo". Headline + three-line agenda + one primary button. Who the demo is for is an optional dropdown inside the form, preselected from the Dial.

---

## 8. Motion

- **Ease:** `power3.out` for entrances; `cubic-bezier(0.65, 0, 0.2, 1)` for layout moves (panels, galleries).
- **Durations:** micro 150–300ms, panels 500ms, layout 700ms.
- **Reveal on scroll:** rise 16–28px + fade, staggered 40–120ms.
- **Swap on change:** when content changes, fade-and-unblur in place (`opacity 0, y 14, blur 8px` → rest, 600ms). Don't morph or resize cards mid-swap.
- **Ambient:** slow, bounded drift only (no continuous spin). Typing effect for AI answers (~4 chars / 16ms).
- **Always respect `prefers-reduced-motion`:** no transitions, instant states.

---

## 9. Voice

- Direct, specific, numeric, no hype. Short sentences.
- Product names as Envestnet writes them: "Envestnet | Tamarac", "Envestnet | MoneyGuide", "Envestnet | Vestmark", "Envestnet PMC", "Insights Engine".
- Every number has a date and a source; illustrative content is labeled.
- CTAs: "Schedule a demo", "Read the story", "Watch: …", "Build a business case".

---

## 10. Quick start (Tailwind v4 + shadcn)

1. Copy the `:root` and `.dark` token blocks and the `@theme inline` mapping from `src/index.css`.
2. Add the three Google fonts and map `--font-sans`, `--font-display`, `--font-mono`.
3. Add the `.grain` utilities (section 5).
4. Use `class="dark grain grain-dark"` plus a radial-glow background on dark bands; `grain grain-light` + mint gradient on light feature cards.
5. Buttons: shadcn `Button` with the `accent` variant for primary actions; badges with the `warn` variant for FPO.
