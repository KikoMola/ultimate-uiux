# Layout & Spacing

## 8-point grid
Every spacing value (margin, padding, gap) is a **multiple of 8**: 8, 16, 24, 32, 40, 48, 64, 80,
96… A 4px half-step is allowed for tight spacing inside components (4, 12). Never improvise values
like 13px, 17px or 22px: each one looks fine alone, and together they look messy.
- One spacing rule makes a whole screen feel designed, because everything lines up.
- Define it as tokens and **use only the tokens**:
```css
:root {
  --space-1: 4px;  --space-2: 8px;  --space-3: 12px; --space-4: 16px;
  --space-6: 24px; --space-8: 32px; --space-12: 48px; --space-16: 64px; --space-24: 96px;
}
```
- Tailwind is already on a 4px grid. Stick to the even steps (`2, 4, 6, 8, 12, 16…` → 8, 16, 24, 32,
  48, 64px) and avoid arbitrary values like `p-[13px]`.
- Fixed element heights follow the grid too: buttons and inputs at 32, 40 or 48px.

## Whitespace
Whitespace is **a design element, not leftover room**. It's what makes things readable and what makes
a product feel calm and expensive. The typical failure is to fill every gap, with cramped cards
pushed edge to edge.
- **When in doubt, double it.** The space between sections is usually too small. Use 64–128px between
  sections on landing pages and 32–48px between blocks in app UI.
- **Proximity = relationship.** The space *inside* a group must be clearly smaller than the space
  *between* groups (at least 2×). If everything is equally spaced, nothing reads as grouped.
- Card padding of at least 16px (24px is better on desktop). Content never touches the edges.
- Limit the width of text (~60–75 characters per line, `max-width: 65ch`) instead of stretching it
  across the screen.
- Premium sites look half empty on purpose. Empty space isn't wasted space.

## Optical alignment
Align things so they **look** right, not so the numbers match. Design for eyes, not for rulers.
- **Play icon**: a triangle's visual weight sits on its left side, so when it's mathematically
  centered in a circle it looks shifted left. Nudge it right by ~5–10% of its width (e.g.
  `translateX(2px)` on a 24px icon).
- **Round shapes look smaller** than square ones of the same size. Make circular icons and avatars
  slightly larger (~5–10%) than square elements they sit next to.
- **Icon + text**: align the icon with the text's cap height or x-height, not with the line box.
  It often needs a 1px nudge.
- **Text in buttons**: many fonts sit slightly high or low in their box. If the label looks
  off-center vertically, adjust the padding by 1px (or use `text-box: trim-both cap alphabetic`
  where supported).
- **Icon-only buttons and asymmetric icons** (arrows, chevrons, carets) also need small nudges toward
  their visual center.
- **Big headings** aligned left with body text: large letters have their own side bearing, so they
  look indented. Shift them 1–3px left.

## Separating content: space first, lines last

Most interfaces have too many lines. A line is the most expensive way to say "these are different
things". Try the options in this order and stop at the first one that works:

1. **Space.** Separate groups with whitespace (≈24px between groups) and add a small section label.
2. **Inset hairline.** Use a faint, inset line only between sibling rows *inside* a group.
3. **Container.** Use a subtle surface (slightly lighter or darker background plus radius) for a group
   that has to read as one block.

Never stack all three at the same level.

### Rule 1: Space, not lines
- Separate **groups** (Account, Notifications, Billing…) with a gap, not a divider. `gap: 24px` between
  sections is a good default.
- Give each group a **section label**: 12px (the smallest step of the type scale), UPPERCASE, wide letter-spacing (~0.08em),
  muted color. The label and the gap carry the grouping, so no line is needed.
- Use lines only *within* a group, between rows of the same kind.

```css
.settings      { display: flex; flex-direction: column; gap: 24px; }
.section-label { font-size: 12px; text-transform: uppercase; letter-spacing: .08em;
                 color: var(--text-muted); margin-bottom: 8px; }
```

### Rule 2: One divider per level
- Never let two lines touch or double up. The classic bug: the container has a border and the last
  row also has a `border-bottom`, so there's a thick double line at the bottom.
- Put dividers **between** siblings, never after the last one. If the container already has a border,
  the rows must not draw one at the edges.

```css
/* divider only between rows, never before the first or after the last */
.row + .row { border-top: 1px solid var(--divider); }
```

### Rule 3: Lines at 6–8% opacity
- Dividers should be barely visible. They suggest structure; they shouldn't draw attention.
- Dark UI: `rgba(255,255,255,0.06)` to `rgba(255,255,255,0.08)`.
- Light UI (the same idea inverted): `rgba(0,0,0,0.06)` to `rgba(0,0,0,0.08)`.
- Use a semi-transparent color instead of a solid gray, so the line adapts to whatever surface it's on.
- If you can't see the line at first glance, it's working. If it's the first thing you see, it's too strong.

```css
:root { --divider: rgba(255,255,255,0.08); }                 /* dark */
@media (prefers-color-scheme: light) { :root { --divider: rgba(0,0,0,0.08); } }
```

### Rule 4: Inset row dividers
- In lists whose rows start with an icon or avatar, start the divider **where the text starts**,
  not at the edge of the card. The icon column stays clean and the rows read as one list.
- Inset = row padding-left + icon width + gap between icon and text. Example: 16 + 28 + 12 = 56px.
- The divider usually runs to the right edge of the container (it is not inset on the right).

```css
.row + .row { border-top: none; }
.row + .row .row-content { border-top: 1px solid var(--divider); } /* line lives on the text column */
/* or: */
.row + .row::before { content: ""; position: absolute; top: 0; right: 0;
                      left: 56px; border-top: 1px solid var(--divider); }
```

### Label/value rows
- In settings and detail rows, put the label on the left in a muted color and the value on the right
  in the primary text color. That alone creates hierarchy without extra lines or bold.
