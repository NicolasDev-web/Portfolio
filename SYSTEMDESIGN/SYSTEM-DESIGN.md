# Warm Editorial — Design System v1.0.0

> **Superseded for the live site (Dec 2026).** Color, type and composition now follow [CAMPO-DE-DADOS.md](CAMPO-DE-DADOS.md). The motion tokens, grain, reduced-motion and off-screen rules below still apply.

A white + beige editorial design system for a personal portfolio, extracted from four visual references. Achromatic by design: **near-black ink is the only accent**. Motion and 3D carry the energy that color would normally carry.

**Stack:** Next.js / React · GSAP + ScrollTrigger · Lenis · React Three Fiber + Drei · Motion

**Files**
- `tokens/design-tokens.json` — machine-parseable source of truth
- `tokens/tokens.css` — `:root` custom properties, copy-paste ready
- `AGENT-STYLE-PROMPT.md` — condensed directive block to paste into a coding agent
- `references/` — frame extractions from the source material

---

## 1. Origin & references

Frames were sampled with ffmpeg; dominant colors read via `palettegen`. Every value in this system is either extracted verbatim from these references or derived from an extracted anchor.

| Reference | File | What was taken |
|---|---|---|
| ![](references/ref-dark-3d.jpg) | `original-0f52c4…mp4` (35s, 1600×1200) | Matte/chrome **3D sphere clusters**, full-bleed wipes, sticky pinned scenes, serif↔grotesk display mixing, pill tag rows, stadium-radius stat blocks |
| ![](references/ref-kinetic-type.jpg) | `original-bfbf5b…mp4` (24s, 1440×1080) | **Kinetic typography** — glyphs melt and deform in place; inline image chips embedded mid-sentence; high-contrast portrait reveals |
| ![](references/ref-beige.jpg) | `original-ec7d12…mp4` (23.6s, 1440×1080) | **The beige anchor.** Cream canvas, ligature-rich display serif, chevron wipes, floating botanical props, horizontal marquee |
| ![](references/ref-editorial.webp) | `original-488a71…webp` | Floating rounded card with soft shadow, Didone display bleeding off-canvas, vertical rotated label, circular button, visible paper grain |

Also in `references/`: `ref-dark-3d-motion.jpg` and `ref-beige-motion.jpg` — dense 3fps frame bursts showing the wipe and reveal transitions frame by frame.

### Colors extracted

| Reference | Palette |
|---|---|
| Dark 3D | `#000000` `#121212` `#DAF85B` `#F0E3CB` `#F8F6F8` `#483F88` |
| Kinetic type | near-black / white, no chroma |
| Beige | `#FDEFE4` `#F5A900` `#181310` `#3D3430` |
| Editorial | `#F8F8F8` `#020202` `#939394` `#CBCBCB` `#D9D9D9` |

**What carried forward:** `#FDEFE4` became the canvas. `#181310` became the ink. `#3D3430` became secondary text.

**What was rejected:** `#F5A900` amber, `#DAF85B` lime, `#483F88` indigo. This system has no chromatic accent — see §3.3.

---

## 2. Design principles

Five principles, each traceable to a reference. When a decision is ambiguous, resolve it against these in order.

**1. Warm neutrality.** Every neutral is warm-biased. There is no `#808080` grey and no `#000000` black anywhere in the system. The cream canvas is the default state of the page — white is an *elevation*, not the baseline. *(from the beige reference)*

**2. Scale is the hierarchy.** Contrast comes from the size gap between a 20rem display serif and an 11px mono eyebrow, not from color or weight. The display serif and UI grotesk never appear at the same size — that gap is itself a design device. *(from the editorial photo: `less.` against `PORTRAIT`)*

**3. Motion is narrative, not decoration.** Every animation answers "what is arriving, and from where." Reveals come from behind masks; sections arrive under wipes; the 3D object holds while copy moves past it. Nothing bounces for attention. *(from all four)*

**4. 3D is a material, not a gimmick.** The 3D objects are lit studio props sharing the page's palette — matte cream spheres on a cream floor, with exactly one chrome element. They are not neon, not floating logos, not decoration. *(from the dark 3D reference, recolored)*

**5. Restraint is the whole point.** The references that work are the ones with three elements on screen, not thirty. Whitespace is load-bearing. When in doubt, remove.

---

## 3. Tokens

Full values live in `tokens/design-tokens.json`. Tables below mirror it.

### 3.1 Cream ramp

| Token | Hex | Role |
|---|---|---|
| `cream-0` | `#FFFFFF` | Elevated card surface |
| `cream-50` | `#FDFBF7` | Subtle raise above canvas |
| `cream-100` | `#FDF5EE` | Alternating section band; text color on inverse |
| `cream-200` | `#FDEFE4` | **Canvas default** — extracted verbatim |
| `cream-300` | `#F4E3D5` | Hover / pressed fill |
| `cream-400` | `#E7D3C2` | Dividers on cream |
| `cream-500` | `#D3BAA5` | Disabled surface; muted text on inverse |

### 3.2 Ink ramp

| Token | Hex | Role |
|---|---|---|
| `ink-900` | `#181310` | **Text primary and the only accent** — extracted |
| `ink-800` | `#2A2320` | Inverse section canvas |
| `ink-600` | `#3D3430` | Text secondary — extracted |
| `ink-400` | `#75675E` | Text muted — tuned to clear AA (4.83:1) |
| `ink-300` | `#8E7F74` | **Non-text only:** icons, borders, rules |
| `ink-200` | `#D5CBC2` | Decorative hairline; never carries meaning |

### 3.3 The absent accent

There is no chromatic accent color. `--accent` resolves to `ink-900`. This is deliberate, and it creates one real risk: **an achromatic palette reads flat unless something else supplies contrast.** Four devices do that job, and all four are mandatory rather than optional:

1. **Full-inverse sections** (`.inverse`) as a rhythm break — flips every semantic alias so children adapt automatically
2. **Warm elevation shadows** — a card lifting off cream reads as strongly as a color change would
3. **The grain overlay** (§3.7) — texture where saturation would be
4. **Extreme type-scale jumps** — 20rem against 11px in the same viewport

Status states (success, error, warning) are expressed with ink weight, iconography and copy. Never with color.

### 3.4 Typography

| Role | Family | Fallback | Paid upgrade |
|---|---|---|---|
| Display | `Bodoni Moda` | `Instrument Serif`, Georgia | PP Editorial New |
| UI / body | `Geist` | `Inter Tight`, system-ui | PP Neue Montreal |
| Meta / eyebrow | `Geist Mono` | ui-monospace | — |

The references use PP Editorial New / Migra-class display serifs and a PP Neue Montreal-class grotesk. Bodoni Moda is the closest free match to the `less.` Didone in the editorial photo.

| Token | Size | Line height | Tracking |
|---|---|---|---|
| `displayHero` | `clamp(4rem, 18vw, 20rem)` | 0.82 | -0.03em |
| `display1` | `clamp(3rem, 9vw, 8rem)` | 0.90 | -0.02em |
| `display2` | `clamp(2.25rem, 6vw, 5rem)` | 0.95 | -0.015em |
| `h1` | `clamp(2rem, 4.5vw, 3.5rem)` | 1.05 | -0.02em |
| `h2` | `clamp(1.5rem, 3vw, 2.25rem)` | 1.15 | -0.015em |
| `h3` | `clamp(1.25rem, 2vw, 1.5rem)` | 1.25 | -0.01em |
| `bodyLg` | `clamp(1rem, 1.4vw, 1.25rem)` | 1.55 | 0 |
| `body` | `1rem` | 1.6 | 0 |
| `caption` | `0.8125rem` | 1.45 | 0.01em |
| `meta` | `0.6875rem` | 1.2 | **0.14em**, uppercase |

**Rules**
- `displayHero` appears **once per page**, maximum.
- Display serif and UI grotesk never share a size within a section.
- Body text is capped at `62ch` (`--measure`). Long-form prose caps at `72ch`.
- The `meta` eyebrow is the connective tissue of the whole system — it appears in all four references and should label most sections.

### 3.5 Space

4px base. Scale: `4 8 12 16 24 32 48 64 96 128 192`.

- `--space-section-y`: `clamp(96px, 14vh, 192px)` between major sections
- `--gutter`: `clamp(16px, 3vw, 40px)`

Generous vertical rhythm is not negotiable. The references breathe; a compressed version of this system looks like a different system.

### 3.6 Radius & elevation

| Token | Value | Use |
|---|---|---|
| `none` | `0` | Editorial blocks, full-bleed images, inverse sections |
| `md` | `12px` | Chips, inputs |
| `lg` | `20px` | Cards — the floating card in the editorial photo |
| `full` | `999px` | Pills, circular buttons |
| `stadium` | `50vh / 50%` | Fully-rounded stat block (the `100K` block in the dark reference) |

Shadows are **warm**. A neutral-grey shadow instantly breaks the palette.

```css
--shadow-card:  0 24px 60px -12px rgba(24,19,16,.14), 0 2px 6px rgba(24,19,16,.05);
--shadow-float: 0 60px 120px -30px rgba(24,19,16,.22), 0 8px 24px -8px rgba(24,19,16,.08);
```

### 3.7 Grain overlay — mandatory

The editorial photo has visible paper grain. Reproducing it is what stops the achromatic palette from reading like flat digital beige.

Mount once at the app root:

```tsx
export function Grain() {
  return (
    <>
      <svg width="0" height="0" aria-hidden style={{ position: 'absolute' }}>
        <filter id="grain-filter">
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="4" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </svg>
      <div className="grain" aria-hidden />
    </>
  )
}
```

`.grain` is defined in `tokens.css`: fixed, full-viewport, `opacity: 0.04`, `mix-blend-mode: multiply`, `pointer-events: none`. It switches to `screen` blend at `0.05` inside inverse sections.

Grain is texture, not motion — it stays on under `prefers-reduced-motion`.

---

## 4. Layout system

12 columns, `max-width: 1440px`, fluid gutters. Content is **deliberately asymmetric** — the references never center a hero.

### Signature layout devices

These six patterns are what make the system recognizable. Use them; don't invent alternatives.

**1. Floating card on tinted canvas** *(editorial photo)*
A `cream-0` card at `radius-lg` with `--shadow-float`, inset from the viewport edges on a `cream-200` canvas. The entire hero lives inside it.

**2. Vertical rotated label** *(editorial photo, "Categories +")*
```css
writing-mode: vertical-rl; text-orientation: mixed; transform: rotate(180deg);
```
Pinned to the left edge of a section, running bottom-to-top. Use for section indices, category labels, scroll hints.

**3. Off-canvas display bleed** *(editorial photo, `less.`)*
A `displayHero` word anchored to the baseline of its section, starting outside the left viewport edge so its first glyph is cropped. Requires `overflow-x: hidden` on the section, never on `body`.

**4. Pill tag row** *(dark reference, `VISUAL IDENTITY` `WEB DESIGN`)*
Horizontal wrap of `.chip` elements — `radius-full`, hairline border, mono meta type. Hover inverts to solid ink.

**5. Full-bleed inverse section** *(dark reference)*
A `100vw` band at `--bg-inverse`, `radius-none`, breaking the cream rhythm. Typically holds the 3D scene or the stat block. One or two per page.

**6. Horizontal marquee strip** *(beige reference, "Unsplash Unsplash Unsplash")*
Oversized display type scrolling horizontally, direction flipping with scroll direction. Used as a divider between sections, never as primary content.

---

## 5. Motion system

The single most important part of this system. Ten named recipes. Each has a trigger, a spec, an implementation and a reduced-motion fallback.

> **Motion budget — hard limit:** at most **two** recipes may be active in any one viewport-height of the page. This is the guardrail that keeps the site elegant instead of nauseating. If a section needs a third, remove one.

### Global setup

```tsx
// app/providers.tsx
'use client'
import { ReactLenis } from 'lenis/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, useGSAP)

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ReactLenis root options={{ lerp: 0.1, smoothWheel: true }}>
      {children}
    </ReactLenis>
  )
}
```

Every recipe below assumes Lenis is driving scroll and ScrollTrigger is synced to it.

### Easing & duration reference

| Token | Curve | Use |
|---|---|---|
| `ease-reveal` | `cubic-bezier(0.16, 1, 0.3, 1)` | Every entrance. Fast out, long settle. |
| `ease-wipe` | `cubic-bezier(0.76, 0, 0.24, 1)` | Curtains, page transitions, clip-path sweeps. |
| `ease-micro` | `cubic-bezier(0.33, 1, 0.68, 1)` | Hover, focus, small state changes. |
| `ease-exit` | `cubic-bezier(0.7, 0, 0.84, 0)` | Leaving the screen only. |

`micro 180ms` · `ui 320ms` · `reveal 800ms` · `wipe 1100ms` · `page 1400ms`
Stagger: `char 22ms` · `line 80ms` · `grid-item 60ms`

**Never use a bare `ease`, `ease-in-out`, or `linear`.** Linear is permitted for exactly one thing: infinite marquee translation.

---

### Recipe 1 — Line mask reveal
*Source: all four references. The workhorse.*

**Trigger:** element enters viewport at 85%.
**Spec:** each line sits inside `overflow: hidden`; the inner span animates `translateY(110%) → 0` over 800ms `ease-reveal`, staggered 80ms per line.

```tsx
useGSAP(() => {
  const lines = gsap.utils.toArray<HTMLElement>('.reveal-line > *')
  gsap.to(lines, {
    y: 0,
    duration: 0.8,
    ease: 'expo.out',
    stagger: 0.08,
    scrollTrigger: { trigger: ref.current, start: 'top 85%' },
  })
}, { scope: ref })
```

**Reduced motion:** lines render at final position, no transform. Handled in `tokens.css`.

---

### Recipe 2 — Chevron / curtain wipe
*Source: beige reference. See `references/ref-beige-motion.jpg` frames 2–3 for the chevron shape mid-sweep.*

**Trigger:** section transition or route change.
**Spec:** a full-bleed panel sweeps across the viewport as an animated `clip-path` polygon with a chevron leading edge, 1100ms `ease-wipe`.

```tsx
gsap.fromTo(panel,
  { clipPath: 'polygon(100% 0, 100% 0, 100% 100%, 100% 100%, 100% 50%)' },
  { clipPath: 'polygon(0% 0, 100% 0, 100% 100%, 0% 100%, -12% 50%)',
    duration: 1.1, ease: 'power4.inOut' }
)
```

The fifth point is the chevron apex — that is what makes it read as the reference rather than a plain wipe.

**Reduced motion:** cross-fade over 200ms.

---

### Recipe 3 — Kinetic glyph distortion
*Source: kinetic-type reference — the melting `Hello Nice Elijah` letterforms.*

**Trigger:** hover on a display word, or scroll velocity above threshold.
**Spec:** per-character SVG displacement. Animate `baseFrequency` on an `feTurbulence` feeding an `feDisplacementMap`.

```tsx
<svg width="0" height="0" aria-hidden>
  <filter id="melt">
    <feTurbulence type="fractalNoise" baseFrequency="0.0001 0.0001"
                  numOctaves="1" result="warp">
      <animate attributeName="baseFrequency" ref={animRef}
               dur="2s" values="0.0001 0.0001;0.02 0.008;0.0001 0.0001" />
    </feTurbulence>
    <feDisplacementMap in="SourceGraphic" in2="warp" scale="28"
                       xChannelSelector="R" yChannelSelector="G" />
  </filter>
</svg>
```

Apply `filter: url(#melt)` to the heading on hover. Keep `scale` between 20 and 36 — above that the type stops being readable.

**Cost warning:** SVG filters on large text are expensive. One instance per page, never on a pinned or continuously-animating element.

**Reduced motion:** no filter; use a 180ms opacity shift instead.

---

### Recipe 4 — Scroll-velocity skew
*Source: dark + kinetic references. The subtle one that makes everything feel expensive.*

**Trigger:** continuous, while scrolling.
**Spec:** read Lenis velocity, map to `skewY`, clamp ±6deg, spring back to 0 on scroll stop.

```tsx
const lenis = useLenis(({ velocity }) => {
  const skew = gsap.utils.clamp(-6, 6, velocity * 0.35)
  gsap.to(contentRef.current, { skewY: skew, duration: 0.6, ease: 'power3.out' })
})
```

Apply to content wrappers, never to the nav, the cursor, or a 3D canvas.

**Reduced motion:** disabled entirely.

---

### Recipe 5 — Pinned 3D scene
*Source: dark reference — the sphere cluster holds while copy scrolls past. See `ref-dark-3d-motion.jpg` row 1.*

**Trigger:** section enters viewport.
**Spec:** ScrollTrigger pins the canvas for `+=100%` while the adjacent copy column scrolls; scroll progress drives the object's rotation.

```tsx
useGSAP(() => {
  ScrollTrigger.create({
    trigger: sectionRef.current,
    start: 'top top',
    end: '+=100%',
    pin: canvasRef.current,
    scrub: 1,
    onUpdate: (self) => { progress.current = self.progress },
  })
}, { scope: sectionRef })
```

Read `progress.current` inside `useFrame` — never call `setState` from `onUpdate`, that re-renders the tree on every scroll tick.

**Reduced motion:** no pin; canvas renders its static poster frame.

---

### Recipe 6 — Direction-aware marquee
*Source: beige reference.*

**Trigger:** always running.
**Spec:** infinite x-translate at constant speed; direction inverts with scroll direction; speed scales slightly with scroll velocity.

```tsx
const tl = gsap.to(track, { xPercent: -50, duration: 20, ease: 'none', repeat: -1 })
useLenis(({ direction, velocity }) => {
  tl.timeScale(direction * gsap.utils.clamp(0.5, 3, 1 + Math.abs(velocity) * 0.1))
})
```

The one legitimate use of `ease: 'none'` in this system.

**Reduced motion:** static; render one copy of the text, no repetition.

---

### Recipe 7 — Magnetic circular button
*Source: editorial photo "Slide", dark reference "VIEW CASE".*

**Trigger:** pointer within 80px.
**Spec:** button translates toward the cursor at 0.35 strength on a `magnetic` spring (stiffness 120, damping 20); label counter-rotates on hover; releases on leave.

```tsx
function onMove(e: React.PointerEvent) {
  const r = el.current!.getBoundingClientRect()
  const x = (e.clientX - (r.left + r.width / 2)) * 0.35
  const y = (e.clientY - (r.top + r.height / 2)) * 0.35
  gsap.to(el.current, { x, y, duration: 0.6, ease: 'power3.out' })
}
function onLeave() {
  gsap.to(el.current, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1, 0.4)' })
}
```

**Pointer guard:** only bind on `(hover: hover) and (pointer: fine)`. On touch this does nothing but cost battery.

**Reduced motion:** no translation; hover state is the color inversion only.

---

### Recipe 8 — Page transition
*Source: beige reference.*

**Trigger:** route change.
**Spec:** full-bleed `cream-200` panel wipes in (`ease-wipe`, 550ms) → route swaps → panel wipes out (550ms). Total 1400ms including the swap hold.

Use Next.js `template.tsx` with Motion's `AnimatePresence`, or a GSAP timeline gated on the router event. The section eyebrow of the incoming page fades in on the panel during the hold — that detail is what sells it.

**Reduced motion:** 150ms cross-fade.

---

### Recipe 9 — Image reveal
*Source: kinetic-type reference — the portrait reveals.*

**Trigger:** enters viewport at 80%.
**Spec:** wrapper `clip-path: inset(100% 0 0 0) → inset(0)` over 1000ms `ease-reveal`, while the inner `<img>` runs `scale(1.15) → 1` over 1200ms. The duration mismatch is intentional — the image settles after the mask finishes.

```tsx
gsap.timeline({ scrollTrigger: { trigger: wrap, start: 'top 80%' } })
  .to(wrap, { clipPath: 'inset(0% 0 0 0)', duration: 1.0, ease: 'expo.out' })
  .to(img,  { scale: 1, duration: 1.2, ease: 'expo.out' }, 0)
```

**Reduced motion:** image renders at final state.

---

### Recipe 10 — Floating prop parallax
*Source: beige reference (botanical elements), dark reference (spheres).*

**Trigger:** mouse move + scroll.
**Spec:** each prop gets a depth factor 0.02–0.12; translate by `pointer * depth` and `scrollY * depth * 0.4`; ambient drift on the `soft` spring so nothing is ever fully still.

Use `transform` only, always with `will-change: transform`. Never animate `top`/`left`.

**Reduced motion:** props render at rest position, ambient drift off.

---

## 6. 3D system

Three canonical scene archetypes, all recolored from the dark reference into the cream palette.

### 6.1 Scenes

**Sphere cluster — the hero object** *(dark reference)*
20–30 instanced spheres of varied radius packed into a loose ball. Mostly `matteCream`, two or three `matteInk`, and **exactly one `chrome`**. Slow y-rotation (~0.08 rad/s) plus mouse parallax. The chrome sphere is the single specular highlight in an otherwise diffuse system — it is doing the job the accent color would do.

**Soft organic form** *(dark reference, the plush shapes)*
Rounded blob geometry with the `soft` material — high roughness, sheen. Used in the about/process section as a tactile counterpoint to the hard spheres.

**Liquid ribbon** *(dark reference, behind "HAVE AN IDEA?")*
A noise-displaced plane with a slow-scrolling normal map, `matteCream` over `bg-inverse`. Sits behind the contact CTA. Low geometry count, cheap to run.

### 6.2 Materials

```ts
const matteCream = { color: '#FDEFE4', roughness: 0.38, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.4 }
const matteInk   = { color: '#2A2320', roughness: 0.45, metalness: 0, clearcoat: 0.25 }
const chrome     = { color: '#FFFFFF', roughness: 0.05, metalness: 1.0, envMapIntensity: 1.4 }
const soft       = { color: '#F4E3D5', roughness: 0.85, metalness: 0, sheen: 0.6, sheenColor: '#FFFFFF' }
```

All `MeshPhysicalMaterial`.

### 6.3 Lighting

Studio HDRI at 0.8 intensity, warm key light `#FFF3E6` at 2.2 from `[4, 6, 4]`, cream fill `#FDEFE4` at 0.6 from `[-5, 2, -3]`, and a `ContactShadows` plane at `opacity 0.28, blur 2.4, color #181310`.

The contact shadow is what grounds the object on the cream canvas. Without it the 3D reads as pasted-on.

### 6.4 Performance contract

This is where agent-generated 3D usually goes wrong. All five are required:

```tsx
const Scene = dynamic(() => import('./Scene'), {
  ssr: false,
  loading: () => <img src="/3d/sphere-cluster-poster.webp" alt="" aria-hidden />,
})

<Canvas dpr={[1, 2]} frameloop={isVisible ? 'always' : 'demand'} gl={{ antialias: true }}>
```

1. `dpr={[1, 2]}` — never uncapped
2. `frameloop="demand"` when the scene is idle or offscreen
3. Pause the render loop via IntersectionObserver when the canvas leaves the viewport
4. Load with `next/dynamic` + `ssr: false`
5. A static WebP poster serves as the Suspense fallback **and** the `prefers-reduced-motion` **and** no-WebGL state — one asset, three jobs

Instance count caps at 64. Use `<Instances>` from Drei, not 30 separate meshes.

---

## 7. Components

Each component: anatomy → tokens → states → motion recipe.

### Nav
Fixed, `cream-200` at `backdrop-filter: blur(12px)` with a hairline bottom border that fades in past 80px scroll. Wordmark left in display serif, links center in `meta`, menu toggle right. Links use an underline that wipes in from the left on hover (`ease-micro`, 180ms) — not a color change, since there is no accent color to change to.

### Vertical label
`.label-vertical`. Left-pinned within a section, `text-secondary`. Pairs with a section index (`01 —`). Hidden below `md`.

### Chip
`.chip`. `radius-full`, hairline border, mono meta type, 32px min height. Hover inverts to solid ink. In a row, stagger their entrance at `grid-item` (60ms).

### Magnetic circular button
`.btn-circle`, 96px. Recipe 7. Label may be a rotated `<textPath>` circling the button — that detail appears in both the editorial photo and the dark reference.

### Project card
`cream-0` at `radius-lg`, `--shadow-card` resting → `--shadow-float` on hover (320ms `ease-micro`, plus `translateY(-4px)`). Image at `radius-md` inside, revealed with Recipe 9. Meta eyebrow above the title (`PORTRAIT`, `EDITORIAL` — straight from the editorial photo). Title in `h3`, UI grotesk.

### Marquee
Recipe 6. `display2` size, `text-primary`, hairline borders top and bottom, `padding-block: var(--space-6)`.

### Inverse section
`.inverse` on the wrapper flips every semantic alias — children need no awareness of the dark context. Full-bleed, `radius-none`. Houses the 3D scene or stat blocks.

### Custom cursor
A 10px ink dot on the `cursor` spring (stiffness 400) plus a 40px hairline ring lagging behind it. Scales to 64px and inverts over interactive elements. Bind only under `(pointer: fine)`; the native cursor stays as-is on touch.

### Footer
Inverse. `displayHero` contact word bleeding off-canvas (device 3), email as a magnetic link, mono meta row for social links and copyright.

---

## 8. Accessibility

### Contrast pairs — measured, not assumed

| Foreground | Background | Ratio | Level | Permitted use |
|---|---|---|---|---|
| `ink-900` | `cream-200` | **16.36:1** | AAA | Body, headings |
| `ink-900` | `cream-0` | **18.43:1** | AAA | Body on cards |
| `ink-600` | `cream-200` | **10.76:1** | AAA | Secondary text |
| `ink-400` | `cream-200` | **4.83:1** | AA | Muted text, captions |
| `ink-300` | `cream-200` | **3.43:1** | AA-large / non-text | **Icons and borders only — never body text** |
| `ink-200` | `cream-200` | **1.42:1** | decorative | Hairlines only; must never carry meaning |
| `cream-100` | `ink-800` | **14.32:1** | AAA | Text on inverse |
| `cream-500` | `ink-800` | **8.34:1** | AAA | Muted text on inverse |

`ink-400` was tuned from an initial `#7A6C62` (4.49:1 — a hair under AA) to `#75675E` specifically to clear the threshold with margin.

### Reduced motion

Every recipe has a documented fallback (§5). The global block in `tokens.css` neutralizes durations, but **that alone is not sufficient** — recipes whose resting state is invisible (mask reveals, clip-path reveals) must be explicitly resolved to their end state, or content disappears entirely for those users. That is handled, but any new recipe must do the same.

Grain stays on: it is texture, not motion.

### Other

- Focus ring: 2px solid `ink-900`, 3px offset. On inverse it flips to `cream-100`.
- Minimum hit target 44×44px, including the chips.
- The off-canvas display bleed (device 3) must not create horizontal page scroll — `overflow-x: hidden` on the section, never on `body` (that breaks `position: sticky`).
- Marquee and ambient 3D drift are decorative; they carry no information that exists nowhere else.

---

## 9. Anti-patterns

Things that would break this system:

- **Any chromatic accent.** Including for status states. Especially the amber and lime from the references — they were considered and rejected.
- **Pure `#000` or a pure-white-on-pure-black pair.** Always the warm ramps.
- **Neutral-grey shadows.** `rgba(0,0,0,.1)` reads cold against cream and kills it instantly.
- **Bare `ease-in-out` or default browser easing.** Always a motion token.
- **More than two motion recipes per viewport**, except on the live site since Dec 2026: the owner asked for a more animated page, so Projects, Achievements, Certifications, Experience and Skills may exceed it. The palette, the motion tokens and the reduced-motion rule still apply everywhere, and loops must stop off screen.
- **More than one display-serif size per section.** Pick one and let scale do the work.
- **Centered symmetrical heroes.** The references are asymmetric; symmetry reads as a template.
- **3D without a poster fallback.** Every scene needs one, for reduced-motion, no-WebGL and first paint.
- **Compressed vertical rhythm.** Whitespace is a component here.
- **Shipping without the grain overlay.** It is not a nice-to-have.
