# Surfaces: radius, borders & nesting

## Concentric border radius

When a rounded element sits inside another rounded element (a button inside a card, an image inside
a card, a chip inside an input, a segmented control's pill inside its track), **the corners must be
concentric: both curves share the same center.** If they do, the gap between the two edges has the
same thickness all the way around the corner.

### ❌ The common mistake: the same radius inside and out
Outer radius 12 and inner radius 12 with 4px of padding: the gap is 4px on the straight edges but
much thicker at the corner, and the inner corner looks "fat" and misaligned. This is the default
mistake (AI-generated UI does it constantly: `rounded-xl` on the card AND `rounded-xl` on the
button inside). **Never reuse the parent's radius on a nested element.**

### Rule 1: Share the center
```
inner radius = outer radius − padding
```
Example: outer 16, padding 4 → inner 12. Outer 12, padding 4 → inner 8.

### Rule 2: Count the border
The border also sits between the two curves, so subtract it too:
```
inner radius = outer radius − border − padding
```
Example: outer 12, border 1, padding 4 → inner 7.

### Rule 3: The exception, when the gap gets big
If you apply the formula blindly with large padding, the inner radius drops to 0 or near 0 and the
inner element gets sharp, ugly corners. Corrected behavior:
1. **Small gap → concentric.** Use the formula.
2. **Floor at half the outer radius.** Never go below `outer / 2` (card 12 → the inner element is
   never under 6).
3. **Large gap → independent.** When the distance between the edges is about **2× the outer radius
   or more** (e.g. ≥ 24px for a 12px card), the eye no longer pairs the two corners. The inner element
   just uses **its own natural radius** (the one it would have anywhere else, e.g. the button's
   standard radius).

| Card radius | Gap (border + padding) | Inner radius | Why |
|---|---|---|---|
| 16 | 4 | 12 | concentric |
| 12 | 1 + 4 | 7 | concentric, counting the border |
| 12 | 8 | 6 | 12 − 8 = 4 → floor at 12/2 = 6 |
| 12 | 22 | own radius (e.g. 8–12) | far apart, so the corners aren't read together |

### In Tailwind
Tailwind v4 radius scale: `rounded-xs` 2 · `rounded-sm` 4 · `rounded-md` 6 · `rounded-lg` 8 ·
`rounded-xl` 12 · `rounded-2xl` 16 · `rounded-3xl` 24 · `rounded-full`.

| Parent | Padding | Child |
|---|---|---|
| `rounded-3xl` (24) | `p-2` (8) | `rounded-2xl` (16) |
| `rounded-2xl` (16) | `p-1` (4) | `rounded-xl` (12) |
| `rounded-2xl` (16) | `p-2` (8) | `rounded-lg` (8) (floor at half) |
| `rounded-xl` (12) | `p-1` (4) | `rounded-lg` (8) |
| `rounded-xl` (12) | `p-2` (8) | `rounded-md` (6) (floor at half) |
| `rounded-lg` (8) | `p-1` (4) | `rounded-sm` (4) |
| `rounded-2xl` (16) | `p-6` (24) | the child keeps its usual radius |

```html
<!-- ❌ same radius inside and out -->
<div class="rounded-xl bg-subtle p-1"><button class="rounded-xl …">Monthly</button></div>

<!-- ✅ segmented control: track 12 − padding 4 = pill 8 -->
<div class="inline-flex rounded-xl bg-subtle p-1">
  <button class="h-8 rounded-lg bg-canvas px-3 text-button font-medium shadow-xs">Monthly</button>
  <button class="h-8 rounded-lg px-3 text-button text-muted">Yearly</button>
</div>

<!-- ✅ image inside a card: 16 − 1 (border) − 8 (padding) = 7 → floor at 8 → rounded-lg -->
<article class="rounded-2xl border bg-surface p-2">
  <img class="aspect-video w-full rounded-lg object-cover" src="…" alt="…" />
  <div class="p-4">…</div>
</article>
```

When the border makes the value fall off the scale (12 − 1 − 4 = 7), either compute it or use the
`rounded-concentric` utility from the theme, which reads the parent's variables and applies the
half-radius floor:
```html
<div class="rounded-(--r) border p-(--p) [--b:1px] [--p:4px] [--r:12px]">
  <button class="rounded-concentric …">…</button>   <!-- 7px -->
</div>
<!-- or inline: rounded-[calc(var(--radius-xl)-5px)] -->
```

### Where it applies
Applies at **every level of nesting**: card > button > icon chip; input > inline button; modal >
image; segmented control > active pill; a tab bar > the active tab; avatar ring > avatar. Each level
recomputes from its direct parent.

## Materials: glass & metal

Ready-made recipes for surfaces with a "material" look. The card stays the same; only the material
changes. Two ways to use them in Tailwind:
- **Utilities**: import `assets/materials.css` and write `class="glass-frosted"`. It includes the
  `-webkit-` prefix and the `prefers-reduced-transparency` fallback.
- **Inline classes**: the Tailwind column below, for a one-off.

### When to use glass (and when not)
- Glass only makes sense **over varied content** that can be seen through it: floating nav bars,
  toolbars over images or maps, overlays, sheets over content, hero cards over a gradient or photo.
  Over a flat background there's nothing to blur, so use a solid surface (`bg-surface`).
- **Text contrast**: the text on glass must stay readable whatever passes behind it. If it doesn't,
  raise the tint (more opaque background) or the blur.
- **Performance**: `backdrop-filter` is expensive. Avoid it on many elements at once, on huge surfaces,
  or on elements that animate constantly. Never in long scrolling lists.
- **Compatibility and accessibility**: a solid fallback, and respect `prefers-reduced-transparency`
  (`reduce-transparency:` variant in the theme). Tailwind's `backdrop-*` utilities already output
  the `-webkit-` prefix.
```html
<nav class="sticky top-4 rounded-2xl border border-white/55 bg-white/85
            supports-[backdrop-filter]:bg-white/35 supports-[backdrop-filter]:backdrop-blur-xl
            supports-[backdrop-filter]:backdrop-saturate-140
            reduce-transparency:bg-surface reduce-transparency:backdrop-blur-none">…</nav>
```

### Glass recipes

| Material | Look | When to use it | Tailwind (inline) |
|---|---|---|---|
| **Clear** (blur 2 · tint 4%) | Almost transparent glass with a bright edge | Over images, when the background should stay visible | `bg-white/4 backdrop-blur-[2px] border border-white/70 shadow-[inset_0_1px_0_white]` |
| **Frosted** (blur 24 · tint 35%) | Classic frosted glass, iOS-style | Nav bars, sheets, popovers over content. The default choice | `bg-white/35 backdrop-blur-xl backdrop-saturate-140 border border-white/55` |
| **Liquid** (blur 4 · saturate 180%) | Glass with volume and inner glare, Apple "Liquid Glass" style | Floating buttons, controls, highlighted elements | `bg-white/6 backdrop-blur-xs backdrop-saturate-180 shadow-[inset_0_2px_1px_#FFFFFFE6,inset_0_-2px_1px_#FFFFFF59,inset_0_0_28px_#FFFFFF59]` |
| **Satin** (blur 48 · tint 55%) | Very diffuse and milky; the background becomes pure color | Large panels where readability matters most | `bg-[#FAF9F6]/55 backdrop-blur-[48px] border border-white/40` |
| **Smoked** (blur 16 · tint 45%) | Dark tinted glass | Dark UI, overlays over photos, video controls | `bg-[#141413]/45 backdrop-blur-lg backdrop-saturate-120 border border-white/14` |
| **Tinted** (blur 18 · tint 22%) | Glass tinted with the brand color | Brand accents, highlighted cards | `bg-accent/22 backdrop-blur-[18px] backdrop-saturate-160 border border-white/35` |
| **Pearl** (blur 28 · sheen) | Iridescent glass with a soft sheen gradient | Premium cards, hero elements, special states | `bg-linear-140 from-white/65 via-[#ECE8F4]/35 via-45% to-[#E8F2EE]/45 backdrop-blur-[28px]` |
| **Obsidian** (blur 10 · dark gloss) | Glossy black glass with a light reflection fading in from the top | Dark UI, premium dark cards, players, floating controls over images | `bg-linear-165 from-white/16 to-[#0A0A0A]/72 to-40% backdrop-blur-[10px] shadow-[inset_0_1px_0_#FFFFFF59]` |

Tailwind v4 blur steps: `blur-xs` 4 · `sm` 8 · `md` 12 · `lg` 16 · `xl` 24 · `2xl` 40 · `3xl` 64.
The raw CSS of every recipe is in `assets/materials.css`.

```html
<!-- frosted toolbar over a photo -->
<div class="relative">
  <img class="aspect-4/3 w-full rounded-3xl object-cover" src="…" alt="…" />
  <div class="glass-frosted absolute inset-x-2 bottom-2 flex items-center justify-between rounded-2xl p-2">
    <span class="px-2 text-sm font-medium text-fg">Lisbon, 2024</span>
    <button class="focus-ring h-8 rounded-lg bg-canvas px-3 text-button">Open</button>  <!-- 16 − 8 → 8 -->
  </div>
</div>
```

What makes glass look "clean", based on the recipes:
- **Thin, light border** (`border border-white/14` to `border-white/70`). It defines the edge of the
  glass.
- **Top inner highlight** (`shadow-[inset_0_1px_0_white]`, or `inset-shadow-[0_1px_0_white]`). It
  simulates light hitting the top edge.
- **`backdrop-saturate-*` together with `backdrop-blur-*`**: blur alone washes out colors, and
  saturate brings them back so the glass looks alive.
- **The less tint, the less blur, and vice versa**: clear glass (4% tint) barely blurs; satin
  (55% tint) blurs a lot.

### Metal recipes
Not transparent: metal is simulated with **gradients that imitate reflections**. Use it for small,
decorative elements (badges, premium cards, a "Pro" plan, knobs or physical-looking controls), never
for large app surfaces.

| Material | Tailwind |
|---|---|
| **Chrome**: 5 reflective bands (alternating light/dark = polished reflection) | `metal-chrome`, or `bg-[linear-gradient(180deg,#F7F7F5,#9C9B97_36%,#EDEDEA_50%,#55544F_64%,#D4D3CF)] shadow-[inset_0_1px_0_white]` |
| **Aluminium**: brushed + anodised (fine vertical lines over a soft gradient) | `metal-aluminium` (two stacked gradients: easier as the utility) |

```html
<span class="metal-chrome inline-flex h-6 items-center rounded-full px-2.5 text-sm font-medium text-[#1A1A1A]">Pro</span>
```
- Chrome = **high-contrast bands** (very light ↔ very dark), polished and mirror-like.
- Brushed aluminium = **soft gradient plus a texture of 1px lines** every 3px.
- Text on metal: check it against the darkest band it crosses.
