# Style Directive — Warm Editorial

> **Superseded for the live site (Dec 2026).** Color, type and composition now follow [CAMPO-DE-DADOS.md](CAMPO-DE-DADOS.md). The motion tokens, grain, reduced-motion and off-screen rules below still apply.

Paste this whole file into your coding agent. It is self-contained: every value it needs is inline, so it works even when the agent cannot read `tokens/`.

---

You are building UI for a personal portfolio in the **Warm Editorial** design system. Follow this specification exactly. When a request is ambiguous, resolve it against these rules rather than defaulting to conventional web styling.

**Stack:** Next.js (App Router) + React + TypeScript
**Motion:** `gsap`, `@gsap/react`, `lenis`, `motion`
**3D:** `@react-three/fiber`, `@react-three/drei`

## The system in one paragraph

Cream canvas, warm near-black ink, oversized editorial typography, and motion used as narrative. There is **no chromatic accent color** — none, anywhere, for any purpose. The energy that color would normally provide comes from four other sources: full-inverse sections, warm elevation shadows, a mandatory film-grain overlay, and extreme jumps in type scale. Restraint is the point: three elements on screen, not thirty.

---

## 1. Hard constraints

These are not preferences. Violating any of them breaks the system.

1. **Zero chroma.** Every color is from the cream or ink ramp below. This includes success/error/warning states — express those with ink weight, iconography and copy. Never introduce a hue. Specifically rejected: `#F5A900`, `#DAF85B`, `#483F88`.
2. **Never `#000000` or a pure-white-on-pure-black pair.** The blacks are warm (`#181310`, `#2A2320`).
3. **Never hard-code a hex.** Always `var(--token)`. If a value you need has no token, use the nearest one — do not invent a new color.
4. **Shadows are warm.** `rgba(24,19,16,α)`. Never `rgba(0,0,0,α)` — it reads cold against cream and destroys the palette.
5. **Never a bare `ease`, `ease-in-out`, or `linear`.** Always a motion token. (One exception: `linear` for infinite marquee translation.)
6. **Maximum two motion recipes active per viewport-height**, except in Projects, Achievements, Certifications, Experience and Skills (owner's decision, Dec 2026). Loops must stop off screen.
7. **One display-serif size per section.** One `displayHero` per page.
8. **The grain overlay ships on every page.** Not optional.
9. **Every 3D scene lazy-loads with a static poster fallback.**
10. **Every animation has a `prefers-reduced-motion` branch** that resolves to the *end* state, not the hidden state.

---

## 2. Tokens

Import `tokens/tokens.css` at the app root if available. Otherwise this block is the source of truth:

```css
:root {
  /* Cream ramp — warm-biased, no neutral grey exists in this system */
  --cream-0:   #FFFFFF;  /* elevated card surface */
  --cream-50:  #FDFBF7;
  --cream-100: #FDF5EE;
  --cream-200: #FDEFE4;  /* CANVAS DEFAULT */
  --cream-300: #F4E3D5;
  --cream-400: #E7D3C2;
  --cream-500: #D3BAA5;

  /* Ink ramp — warm black */
  --ink-900: #181310;    /* text primary AND the only accent */
  --ink-800: #2A2320;    /* inverse canvas */
  --ink-600: #3D3430;    /* text secondary */
  --ink-400: #75675E;    /* text muted — 4.83:1 on cream-200 */
  --ink-300: #8E7F74;    /* NON-TEXT ONLY: icons, borders */
  --ink-200: #D5CBC2;    /* decorative hairline */

  --alpha-hairline:   rgba(24, 19, 16, 0.12);
  --alpha-scrim:      rgba(24, 19, 16, 0.45);
  --alpha-on-inverse: rgba(253, 245, 238, 0.16);

  /* Semantic — always prefer these over the raw ramps */
  --bg-canvas: var(--cream-200);
  --bg-elevated: var(--cream-0);
  --bg-alt: var(--cream-100);
  --bg-inverse: var(--ink-800);
  --text-primary: var(--ink-900);
  --text-secondary: var(--ink-600);
  --text-muted: var(--ink-400);
  --text-on-inverse: var(--cream-100);
  --border-hairline: var(--alpha-hairline);
  --focus-ring: var(--ink-900);
  --accent: var(--ink-900);  /* there is no chromatic accent */

  /* Type */
  --font-display: 'Bodoni Moda', 'Instrument Serif', Georgia, serif;
  --font-ui:      'Geist', 'Inter Tight', system-ui, sans-serif;
  --font-mono:    'Geist Mono', ui-monospace, monospace;

  --fs-display-hero: clamp(4rem, 18vw, 20rem);   /* lh .82  ls -.03em */
  --fs-display-1:    clamp(3rem, 9vw, 8rem);     /* lh .90  ls -.02em */
  --fs-display-2:    clamp(2.25rem, 6vw, 5rem);  /* lh .95  ls -.015em */
  --fs-h1:           clamp(2rem, 4.5vw, 3.5rem); /* lh 1.05 ls -.02em */
  --fs-h2:           clamp(1.5rem, 3vw, 2.25rem);
  --fs-h3:           clamp(1.25rem, 2vw, 1.5rem);
  --fs-body-lg:      clamp(1rem, 1.4vw, 1.25rem);
  --fs-body:         1rem;
  --fs-caption:      0.8125rem;
  --fs-meta:         0.6875rem;  /* uppercase, ls .14em, mono */
  --measure:         62ch;

  /* Space — 4px base */
  --space-1: 4px;   --space-2: 8px;   --space-3: 12px;  --space-4: 16px;
  --space-6: 24px;  --space-8: 32px;  --space-12: 48px; --space-16: 64px;
  --space-24: 96px; --space-32: 128px; --space-48: 192px;
  --space-section-y: clamp(96px, 14vh, 192px);
  --gutter: clamp(16px, 3vw, 40px);

  /* Radius */
  --radius-md: 12px;    /* chips, inputs */
  --radius-lg: 20px;    /* cards */
  --radius-full: 999px; /* pills, circular buttons */

  /* Elevation — warm only */
  --shadow-sm:    0 1px 2px rgba(24,19,16,.04);
  --shadow-card:  0 24px 60px -12px rgba(24,19,16,.14), 0 2px 6px rgba(24,19,16,.05);
  --shadow-float: 0 60px 120px -30px rgba(24,19,16,.22), 0 8px 24px -8px rgba(24,19,16,.08);

  /* Motion */
  --ease-reveal: cubic-bezier(0.16, 1, 0.3, 1);   /* entrances */
  --ease-wipe:   cubic-bezier(0.76, 0, 0.24, 1);  /* transitions */
  --ease-micro:  cubic-bezier(0.33, 1, 0.68, 1);  /* hover, focus */
  --ease-exit:   cubic-bezier(0.7, 0, 0.84, 0);   /* leaving only */

  --dur-micro: 180ms;  --dur-ui: 320ms;  --dur-reveal: 800ms;
  --dur-wipe: 1100ms;  --dur-page: 1400ms;

  --stagger-char: 22ms; --stagger-line: 80ms; --stagger-grid-item: 60ms;

  --grain-opacity: 0.04;
}
```

**Inverse sections.** Put `.inverse` on the wrapper. It flips the semantic aliases so children adapt with no awareness of the dark context — never manually recolor children inside an inverse section:

```css
.inverse {
  --bg-canvas: var(--ink-800);
  --bg-elevated: var(--ink-900);
  --text-primary: var(--cream-100);
  --text-secondary: var(--cream-400);
  --text-muted: var(--cream-500);
  --border-hairline: var(--alpha-on-inverse);
  --focus-ring: var(--cream-100);
  background: var(--bg-canvas);
  color: var(--text-primary);
}
```

---

## 3. Typography rules

- **Display serif** (`--font-display`) for hero words and display headings only.
- **UI grotesk** (`--font-ui`) for everything structural — h1–h4, body, buttons.
- **Mono** (`--font-mono`) for eyebrows only: 11px, uppercase, `letter-spacing: .14em`, `--text-muted`. Label most sections with one — it is the connective tissue of the system.
- Display serif and UI grotesk **never appear at the same size** in a section. The size gap is the design device.
- Body text caps at `--measure` (62ch).
- `--fs-display-hero` appears **once per page**, and usually bleeds off the left viewport edge (see device 3).

---

## 4. Layout devices

Use these six. Don't invent alternatives. Heroes are **asymmetric** — never centered, that reads as a template.

1. **Floating card** — `--cream-0` at `--radius-lg` with `--shadow-float`, inset on the cream canvas. The hero lives inside it.
2. **Vertical rotated label** — `writing-mode: vertical-rl; text-orientation: mixed; transform: rotate(180deg);` pinned to a section's left edge. Section indices, category labels. Hide below `md`.
3. **Off-canvas display bleed** — a `--fs-display-hero` word baseline-anchored, starting outside the left viewport edge so its first glyph crops. Requires `overflow-x: hidden` **on the section, never on `body`** (that breaks `position: sticky`).
4. **Pill tag row** — `--radius-full`, hairline border, mono meta type, 32px min height. Hover inverts to solid ink. Stagger entrance at 60ms.
5. **Full-bleed inverse section** — 100vw band at `--bg-inverse`, `border-radius: 0`. Holds the 3D scene or stat blocks. One or two per page.
6. **Horizontal marquee** — oversized display type scrolling sideways, direction flipping with scroll direction. A divider between sections, never primary content.

---

## 5. Motion defaults

Pick easing and duration by interaction class:

| Interaction | Easing | Duration |
|---|---|---|
| Element entrance / scroll reveal | `--ease-reveal` | `--dur-reveal` (800ms) |
| Section or page transition, clip-path sweep | `--ease-wipe` | `--dur-wipe` / `--dur-page` |
| Hover, focus, small state change | `--ease-micro` | `--dur-micro` / `--dur-ui` |
| Element leaving the screen | `--ease-exit` | `--dur-ui` |

GSAP equivalents: `--ease-reveal` → `'expo.out'` · `--ease-wipe` → `'power4.inOut'` · `--ease-micro` → `'power2.out'`.

**Global setup** — Lenis drives scroll, ScrollTrigger syncs to it:

```tsx
'use client'
import { ReactLenis } from 'lenis/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
gsap.registerPlugin(ScrollTrigger, useGSAP)
```

**Default reveal** — the workhorse; reach for this before anything fancier:

```tsx
// markup: <span className="reveal-line"><span>{text}</span></span>
// css:    .reveal-line { overflow: hidden; display: block }
//         .reveal-line > * { display: block; transform: translateY(110%) }
useGSAP(() => {
  gsap.to(gsap.utils.toArray('.reveal-line > *'), {
    y: 0, duration: 0.8, ease: 'expo.out', stagger: 0.08,
    scrollTrigger: { trigger: ref.current, start: 'top 85%' },
  })
}, { scope: ref })
```

**Other recipes** (full specs in `SYSTEM-DESIGN.md` §5): chevron curtain wipe · kinetic glyph distortion via SVG `feDisplacementMap` · scroll-velocity skew (clamp ±6deg) · pinned 3D scene · direction-aware marquee · magnetic circular button (0.35 strength, 80px radius) · page transition · image reveal (`clip-path: inset(100% 0 0 0)` + inner `scale(1.15)`) · floating prop parallax.

**Two rules that matter most:**
- Max two recipes per viewport-height (exceptions in rule 6).
- Pointer-driven effects (magnetic, custom cursor) bind only under `(hover: hover) and (pointer: fine)`.

---

## 6. 3D rules

Scenes are **studio props in the page's palette**, not neon decoration. Matte cream spheres on a cream floor with exactly one chrome element — that chrome specular is the accent this palette otherwise lacks.

```ts
const matteCream = { color: '#FDEFE4', roughness: 0.38, metalness: 0, clearcoat: 0.35 }
const matteInk   = { color: '#2A2320', roughness: 0.45, metalness: 0, clearcoat: 0.25 }
const chrome     = { color: '#FFFFFF', roughness: 0.05, metalness: 1.0, envMapIntensity: 1.4 }
const soft       = { color: '#F4E3D5', roughness: 0.85, metalness: 0, sheen: 0.6 }
```

All `MeshPhysicalMaterial`. Lighting: studio HDRI @ 0.8, warm key `#FFF3E6` @ 2.2 from `[4,6,4]`, cream fill `#FDEFE4` @ 0.6 from `[-5,2,-3]`, `ContactShadows` @ `opacity .28, blur 2.4, color #181310`. The contact shadow is what grounds the object — without it 3D reads as pasted on.

**Performance contract — all five required:**

```tsx
const Scene = dynamic(() => import('./Scene'), {
  ssr: false,
  loading: () => <img src="/3d/poster.webp" alt="" aria-hidden />,
})
<Canvas dpr={[1, 2]} frameloop={isVisible ? 'always' : 'demand'}>
```

1. `dpr={[1, 2]}` — never uncapped
2. `frameloop="demand"` when idle or offscreen
3. Pause the loop via IntersectionObserver when the canvas leaves the viewport
4. `next/dynamic` with `ssr: false`
5. One static WebP poster serves as Suspense fallback, reduced-motion state, and no-WebGL state

Cap instances at 64; use Drei `<Instances>`, not 30 separate meshes. Read ScrollTrigger progress from a ref inside `useFrame` — **never `setState` in `onUpdate`**, it re-renders the tree every scroll tick.

---

## 7. Checklist — verify before returning any component

- [ ] Every color is `var(--token)`; no hard-coded hex anywhere
- [ ] No chromatic hue introduced, including for status states
- [ ] Grain overlay present at the app root
- [ ] Shadows use `rgba(24,19,16,α)`, never `rgba(0,0,0,α)`
- [ ] Every transition/animation uses a motion token, not a bare easing keyword
- [ ] At most two motion recipes in this viewport (exceptions in rule 6)
- [ ] `prefers-reduced-motion` branch present, resolving to the **end** state (mask reveals must not stay hidden)
- [ ] `:focus-visible` ring: 2px solid `var(--focus-ring)`, 3px offset
- [ ] Interactive targets ≥ 44×44px
- [ ] Any 3D is lazy-loaded with a poster fallback
- [ ] Body text capped at `var(--measure)`
- [ ] Section labeled with a mono `--fs-meta` eyebrow
- [ ] Layout is asymmetric, not centered

## 8. Anti-patterns — never do these

- Any chromatic accent, especially the rejected amber `#F5A900` / lime `#DAF85B`
- Pure `#000` / pure-white-on-pure-black
- Neutral-grey shadows
- Bare `ease-in-out` or default browser easing
- More than two motion recipes per viewport, outside the exceptions in rule 6
- More than one display-serif size per section
- Centered symmetrical heroes
- 3D without a poster fallback
- Compressed vertical rhythm — whitespace is a component here
- Shipping without the grain overlay
