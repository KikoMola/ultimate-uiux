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

### In code
```css
.card  { --r: 12px; --b: 1px; --p: 4px;
         border-radius: var(--r); border: var(--b) solid var(--divider); padding: var(--p); }
.card > .inner {
  /* concentric, with a floor at half the outer radius */
  border-radius: max(calc(var(--r) - var(--b) - var(--p)), calc(var(--r) / 2));
}
/* if the padding is large (≥ ~2× the radius), drop the formula and use the component's own radius */
```

Tailwind equivalents (radius → padding → inner):
- `rounded-2xl` (16) + `p-1` (4) → `rounded-xl` (12)
- `rounded-xl` (12) + `p-1` (4) → `rounded-lg` (8)
- `rounded-xl` (12) + `p-2` (8) → `rounded-md` (6) (floor at half)
- `rounded-2xl` (16) + `p-6` (24) → the inner element keeps its usual radius

### Where it applies
Applies at **every level of nesting**: card > button > icon chip; input > inline button; modal >
image; segmented control > active pill; a tab bar > the active tab; avatar ring > avatar. Each level
recomputes from its direct parent.

## Materials: glass & metal

Ready-made recipes for surfaces with a "material" look. The card stays the same; only the material
changes. Hex colors with 8 digits are `#RRGGBBAA` (the last 2 digits are the opacity).

### When to use glass (and when not)
- Glass only makes sense **over varied content** that can be seen through it: floating nav bars,
  toolbars over images or maps, overlays, sheets over content, hero cards over a gradient or photo.
  Over a flat background there's nothing to blur, so use a solid surface.
- **Text contrast**: the text on glass must stay readable whatever passes behind it. If it doesn't,
  raise the tint (more opaque background) or the blur.
- **Performance**: `backdrop-filter` is expensive. Avoid it on many elements at once, on huge surfaces,
  or on elements that animate constantly. Never in long scrolling lists.
- **Compatibility and accessibility**: add the `-webkit-backdrop-filter` prefix for Safari, a solid
  fallback, and respect `prefers-reduced-transparency`.
```css
.glass { background: rgb(255 255 255 / .85); }                       /* fallback */
@supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)) {
  .glass { background: #FFFFFF59; -webkit-backdrop-filter: blur(24px) saturate(140%);
           backdrop-filter: blur(24px) saturate(140%); }
}
@media (prefers-reduced-transparency: reduce) { .glass { background: var(--surface); backdrop-filter: none; } }
```

### Glass recipes

| Material | Look | When to use it |
|---|---|---|
| **Clear** (blur 2 · tint 4%) | Almost transparent glass with a bright edge | Over images, when the background should stay visible |
| **Frosted** (blur 24 · tint 35%) | Classic frosted glass, iOS-style | Nav bars, sheets, popovers over content. The default choice |
| **Liquid** (blur 4 · saturate 180%) | Glass with volume and inner glare, Apple "Liquid Glass" style | Floating buttons, controls, highlighted elements |
| **Satin** (blur 48 · tint 55%) | Very diffuse and milky; the background becomes pure color | Large panels where readability matters most |
| **Smoked** (blur 16 · tint 45%) | Dark tinted glass | Dark UI, overlays over photos, video controls |
| **Amber** (blur 18 · tint 22%) | Glass tinted with the brand color | Brand accents, highlighted cards (swap the color for your accent) |
| **Pearl** (blur 28 · sheen) | Iridescent glass with a soft sheen gradient | Premium cards, hero elements, special states |
| **Obsidian** (blur 10 · dark gloss) | Glossy black glass with a light reflection fading in from the top | Dark UI, premium dark cards, players, floating controls over images |

```css
/* 01 Clear: blur 2 · tint 4% */
.glass-clear {
  background: #FFFFFF0A;
  backdrop-filter: blur(2px);
  border: 1px solid #FFFFFFB3;
  box-shadow: inset 0 1px 0 #FFF;
}

/* 02 Frosted: blur 24 · tint 35% */
.glass-frosted {
  background: #FFFFFF59;
  backdrop-filter: blur(24px) saturate(140%);
  border: 1px solid #FFFFFF8C;
}

/* 03 Liquid: blur 4 · saturate 180% */
.glass-liquid {
  background: #FFFFFF0F;
  backdrop-filter: blur(4px) saturate(180%);
  box-shadow:
    inset 0 2px 1px #FFFFFFE6,
    inset 0 -2px 1px #FFFFFF59,
    inset 0 0 28px #FFFFFF59;
}

/* 04 Satin: blur 48 · tint 55% */
.glass-satin {
  background: #FAF9F68C;
  backdrop-filter: blur(48px);
  border: 1px solid #FFFFFF66;
}

/* 05 Smoked: blur 16 · tint 45% */
.glass-smoked {
  background: #14141373;
  backdrop-filter: blur(16px) saturate(120%);
  border: 1px solid #FFFFFF24;
}

/* 06 Amber: blur 18 · tint 22% (replace E5522B with your brand color) */
.glass-amber {
  background: #E5522B38;
  backdrop-filter: blur(18px) saturate(160%);
  border: 1px solid #FFFFFF59;
}

/* 07 Pearl: blur 28 · soft sheen */
.glass-pearl {
  background: linear-gradient(140deg, #FFFFFFA6, #ECE8F459 45%, #E8F2EE73);
  backdrop-filter: blur(28px);
}

/* 08 Obsidian: blur 10 · dark gloss (a white glare at the top fading into black glass) */
.glass-obsidian {
  background: linear-gradient(165deg, #FFFFFF29, #0A0A0AB8 40%);
  backdrop-filter: blur(10px);
  box-shadow: inset 0 1px 0 #FFFFFF59;
}
```

What makes glass look "clean", based on the recipes:
- **Thin, light border** (`1px solid` white at 14–70% opacity). It defines the edge of the glass.
- **Top inner highlight** (`inset 0 1px 0` white). It simulates light hitting the top edge.
- **`saturate()` together with `blur()`**: blur alone washes out colors, and saturate brings them back
  so the glass looks alive.
- **The less tint, the less blur, and vice versa**: clear glass (4% tint) barely blurs; satin
  (55% tint) blurs a lot.

### Metal recipes
Not transparent: metal is simulated with **gradients that imitate reflections**. Use it for small,
decorative elements (badges, premium cards, a "Pro" plan, knobs or physical-looking controls), never
for large app surfaces.

```css
/* 09 Chrome: 5 reflective bands (alternating light/dark = polished reflection) */
.metal-chrome {
  background: linear-gradient(180deg, #F7F7F5, #9C9B97 36%, #EDEDEA 50%, #55544F 64%, #D4D3CF);
  box-shadow: inset 0 1px 0 #FFF;
}

/* 10 Aluminium: brushed + anodised (fine vertical lines over a soft gradient) */
.metal-aluminium {
  background:
    repeating-linear-gradient(90deg, #FFFFFF14 0 1px, transparent 1px 3px),
    linear-gradient(180deg, #D9D9D6, #B7B6B2 55%, #CFCECA);
}
```
- Chrome = **high-contrast bands** (very light ↔ very dark), polished and mirror-like.
- Brushed aluminium = **soft gradient plus a texture of 1px lines** every 3px.
