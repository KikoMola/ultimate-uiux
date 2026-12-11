# Layout & Spacing

## 8-point grid
Every spacing value (margin, padding, gap) is a **multiple of 8**: 8, 16, 24, 32, 40, 48, 64, 80,
96… A 4px half-step is allowed for tight spacing inside components (4, 12). Never improvise values
like 13px, 17px or 22px: each one looks fine alone, and together they look messy.
- One spacing rule makes a whole screen feel designed, because everything lines up.
- Tailwind's spacing unit is 4px (`1` = 4px), so the grid is the **even steps**:

| px | 4 | 8 | 12 | 16 | 24 | 32 | 40 | 48 | 64 | 80 | 96 | 128 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Tailwind | `1`* | `2` | `3`* | `4` | `6` | `8` | `10` | `12` | `16` | `20` | `24` | `32` |

  \* half-steps: only inside components (icon gaps, tight padding).
- Avoid odd steps and fractions for layout (`p-5`, `gap-7`, `mt-2.5`) and never arbitrary values
  (`p-[13px]`). v4 accepts any number, so nothing stops you: you have to.
- Fixed element heights follow the grid too: buttons and inputs at `h-8`, `h-10` or `h-12`
  (32, 40, 48px).

```html
<!-- ❌ improvised values -->
<div class="p-5 space-y-3.5"><h2 class="mb-[22px]">…</h2></div>
<!-- ✅ grid steps, gap instead of margins -->
<div class="flex flex-col gap-4 p-6"><h2>…</h2></div>
```

## Whitespace
Whitespace is **a design element, not leftover room**. It's what makes things readable and what makes
a product feel calm and expensive. The typical failure is to fill every gap, with cramped cards
pushed edge to edge.
- **When in doubt, double it.** The space between sections is usually too small. Use 64–128px
  between sections on landing pages (`py-16` to `py-32`) and 32–48px between blocks in app UI
  (`gap-8` to `gap-12`).
- **Proximity = relationship.** The space *inside* a group must be clearly smaller than the space
  *between* groups (at least 2×). If everything is equally spaced, nothing reads as grouped.
- Card padding of at least 16px (`p-4`), 24px is better on desktop (`p-6`). Content never touches
  the edges.
- Limit the width of text (~60–75 characters per line): `max-w-prose` (65ch) instead of stretching
  it across the screen.
- Premium sites look half empty on purpose. Empty space isn't wasted space.

```html
<main class="mx-auto flex max-w-5xl flex-col gap-12 px-6 py-12">  <!-- 48px between blocks -->
  <section class="flex flex-col gap-4">                             <!-- 16px inside: 3× smaller -->
    <h2 class="text-xl">Recent activity</h2>
    <p class="max-w-prose text-muted">…</p>
  </section>
  <section class="flex flex-col gap-4">…</section>
</main>
```

## Optical alignment
Align things so they **look** right, not so the numbers match. Design for eyes, not for rulers.
- **Play icon**: a triangle's visual weight sits on its left side, so when it's mathematically
  centered in a circle it looks shifted left. Nudge it right by ~5–10% of its width.
```html
<button class="focus-ring grid size-12 place-items-center rounded-full bg-accent text-on-accent" aria-label="Play">
  <PlayIcon class="size-6 translate-x-0.5" />   <!-- 2px right on a 24px icon -->
</button>
```
- **Round shapes look smaller** than square ones of the same size. Make circular icons and avatars
  slightly larger (~5–10%) than square elements they sit next to (`size-10` square → `size-11`
  round).
- **Icon + text**: align the icon with the text's cap height or x-height, not with the line box. It
  often needs a 1px nudge (`translate-y-px`). With `items-center` on a single line it's usually
  right; on multi-line text use `items-start` and nudge the icon down to the first line.
- **Text in buttons**: many fonts sit slightly high or low in their box. If the label looks
  off-center vertically, adjust by 1px (`pt-px`) or trim the box where supported:
  `[text-box:trim-both_cap_alphabetic]`.
- **Icon-only buttons and asymmetric icons** (arrows, chevrons, carets) also need small nudges toward
  their visual center (`translate-x-px`, `-translate-x-px`).
- **Big headings** aligned left with body text: large letters have their own side bearing, so they
  look indented. Shift them 1–3px left (`-ml-0.5`).

## Separating content: space first, lines last

Most interfaces have too many lines. A line is the most expensive way to say "these are different
things". Try the options in this order and stop at the first one that works:

1. **Space.** Separate groups with whitespace (≈24px between groups) and add a small section label.
2. **Inset hairline.** Use a faint, inset line only between sibling rows *inside* a group.
3. **Container.** Use a subtle surface (`bg-surface` plus radius) for a group that has to read as
   one block.

Never stack all three at the same level.

### Rule 1: Space, not lines
- Separate **groups** (Account, Notifications, Billing…) with a gap, not a divider. `gap-6` (24px)
  between sections is a good default.
- Give each group a **section label**: 12.8px (the smallest step of the type scale), UPPERCASE,
  wide letter-spacing (~0.08em), muted color: `section-label` in the theme. The label and the gap
  carry the grouping, so no line is needed.
- Use lines only *within* a group, between rows of the same kind.

```html
<div class="flex flex-col gap-6">
  <section>
    <h3 class="section-label mb-2">Account</h3>
    <!-- without the theme: text-xs font-medium uppercase tracking-wider text-muted -->
    <ul class="divide-y divide-divider rounded-xl bg-surface">…</ul>
  </section>
  <section>
    <h3 class="section-label mb-2">Notifications</h3>
    <ul class="divide-y divide-divider rounded-xl bg-surface">…</ul>
  </section>
</div>
```

### Rule 2: One divider per level
- Never let two lines touch or double up. The classic bug: the container has a border and the last
  row also has a `border-b`, so there's a thick double line at the bottom.
- Put dividers **between** siblings, never after the last one. If the container already has a
  border, the rows must not draw one at the edges.
- In Tailwind that's **`divide-y` on the parent**, never `border-b` on every row.

```html
<!-- ❌ border-b on every row: doubles with the container border at the bottom -->
<ul class="rounded-xl border"><li class="border-b p-4">…</li><li class="border-b p-4">…</li></ul>
<!-- ✅ lines only between rows -->
<ul class="divide-y divide-divider rounded-xl border"><li class="p-4">…</li><li class="p-4">…</li></ul>
```

### Rule 3: Lines at 6–8% opacity
- Dividers should be barely visible. They suggest structure; they shouldn't draw attention.
- Dark UI: white at 6–8% (`border-white/8`). Light UI (the same idea inverted): black at 6–8%
  (`border-black/8`). The theme's `divider` token is already 8% in both modes, and it's the default
  border color, so a bare `border` or `divide-y` is right.
- Use a semi-transparent color instead of a solid gray (`border-gray-200`), so the line adapts to
  whatever surface it's on.
- If you can't see the line at first glance, it's working. If it's the first thing you see, it's
  too strong.

### Rule 4: Inset row dividers
- In lists whose rows start with an icon or avatar, start the divider **where the text starts**,
  not at the edge of the card. The icon column stays clean and the rows read as one list.
- Inset = row padding-left + icon width + gap between icon and text. Example: 16 + 28 + 12 = 56px
  (`left-14`).
- The divider usually runs to the right edge of the container (it is not inset on the right).

```html
<ul class="rounded-xl bg-surface">
  <li class="relative flex items-center gap-3 px-4 py-3
             not-first:before:absolute not-first:before:top-0 not-first:before:right-0
             not-first:before:left-14 not-first:before:border-t not-first:before:border-divider">
    <img class="size-7 rounded-full" src="…" alt="" />
    <span class="flex-1 truncate">Ana García</span>
  </li>
  …
</ul>
```
Alternative: put the line on the text column (`<div class="flex-1 border-t">` inside each row, and
`first:border-t-0` on it via the row: `group` on `<li>`, `group-first:border-t-0` on the div).

### Label/value rows
- In settings and detail rows, put the label on the left in a muted color and the value on the right
  in the primary text color. That alone creates hierarchy without extra lines or bold.
```html
<dl class="divide-y divide-divider">
  <div class="flex items-center justify-between py-3">
    <dt class="text-muted">Plan</dt>
    <dd class="text-fg">Pro, billed yearly</dd>
  </div>
  …
</dl>
```
