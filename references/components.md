# Components

## Buttons & affordance
Affordance means **an element looks like what it does**: a button looks pressable, a link looks
clickable, a draggable item looks grabbable. If people have to guess what's clickable, the design
failed. The typical failure is UI so flat that interactive text and plain text look the same.
- **Primary button**: filled with the accent color, rounded, with enough padding (`h-10 px-4`). One
  per view.
- **Secondary button**: neutral fill (`bg-subtle`) or an outline (`border border-input`).
  **Tertiary / ghost**: text only, but with a clear hover background (`hover:bg-subtle`).
- **Every interactive element has all its states**: default, hover, pressed (`active:`, see Button
  press in `motion.md`), focus (`focus-ring`, never `outline-hidden` without a replacement),
  disabled (`disabled:opacity-50 disabled:cursor-not-allowed`) and loading (see Morph).
- Links in body text are **underlined** or clearly colored. Don't rely on color alone.
- `cursor-pointer` on everything clickable (Tailwind v4 buttons default to `cursor: default`; the
  theme fixes it for `<button>`), and the whole card or row clickable when it acts as one item.
- Icon-only buttons need a visible container on hover, a tooltip, and an `aria-label`.

```html
<!-- primary -->
<button class="focus-ring inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-accent px-4
               text-button font-medium text-on-accent transition hover:bg-accent-hover active:scale-97
               disabled:cursor-not-allowed disabled:opacity-50">
  Save changes
</button>

<!-- secondary -->
<button class="focus-ring inline-flex h-10 items-center gap-2 rounded-lg bg-subtle px-4 text-button
               font-medium text-fg transition hover:bg-fg/10 active:scale-97">Cancel</button>

<!-- ghost -->
<button class="focus-ring inline-flex h-10 items-center gap-2 rounded-lg px-4 text-button font-medium
               text-fg transition hover:bg-subtle active:scale-97">View all</button>

<!-- icon-only: 40px box, 16–20px icon, a label for screen readers -->
<button class="focus-ring grid size-10 place-items-center rounded-lg text-muted transition
               hover:bg-subtle hover:text-fg active:scale-97" aria-label="More options">
  <EllipsisIcon class="size-5" />
</button>

<!-- link in body text -->
<a class="focus-ring rounded-xs text-fg underline decoration-fg/30 underline-offset-4
          transition hover:decoration-fg" href="…">billing settings</a>
```

As a component, keep the variants in one place (`cva`, or a plain map) and merge with `cn()` (see
`tailwind.md`):
```ts
const button = cva(
  'focus-ring inline-flex items-center justify-center gap-2 rounded-lg font-medium text-button transition active:scale-97 disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-accent text-on-accent hover:bg-accent-hover',
        secondary: 'bg-subtle text-fg hover:bg-fg/10',
        ghost: 'text-fg hover:bg-subtle',
        danger: 'bg-danger text-white hover:bg-danger/90 dark:text-canvas',
      },
      size: { sm: 'h-8 px-3', md: 'h-10 px-4', lg: 'h-12 px-6' },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);
```
About `danger`: white on `#DC2626` is 4.8:1 (passes), but white on the dark-mode `#F87171` is
2.8:1 (fails), hence `dark:text-canvas` (7.2:1).

## Cards
A card is a neutral container, not a decoration. One radius, `bg-surface`, and a hairline border
*or* a soft shadow, never both plus a colored edge (see "Claude cards" in `anti-patterns.md`).
```html
<!-- ❌ the "Claude card" -->
<div class="rounded-xl border-l-4 border-amber-500 bg-amber-50 p-4 shadow-lg">
  <span class="rounded bg-amber-500 px-2 text-xs font-bold text-white uppercase">Warning</span>
  <h3 class="font-bold">Usage limit</h3>…
</div>

<!-- ✅ neutral card; status as a dot + text -->
<div class="rounded-xl border bg-surface p-6">
  <div class="flex items-center justify-between">
    <h3 class="text-lg">Usage limit</h3>
    <span class="inline-flex items-center gap-2 text-sm text-fg">
      <span class="size-2 rounded-full bg-warning"></span>80% used
    </span>
  </div>
  <p class="mt-1 text-card text-muted">You've used 8 of 10 projects on the Free plan.</p>
</div>
```
- Few items with little content don't need cards: a list with `divide-y` or a table reads better.
- Clickable card: the whole card is the target (`<a class="block rounded-xl … hover:bg-subtle">`, or
  a stretched link: `relative` card + `after:absolute after:inset-0` on the link).

## Data tables

### Horizontal lines only
- Tables use **horizontal row dividers only**. No vertical lines between columns: alignment separates
  the columns. Vertical borders turn the table into a spreadsheet grid and add noise.
- Row dividers follow the general rules in `layout-spacing.md`: 6–8% opacity, between rows only, and
  never doubled with the container border.
- **Align columns consistently.** Every cell in a column shares the same alignment edge, header
  included. The invisible vertical guides should be perfectly straight.
- **Text left-aligned, numbers/amounts right-aligned**, so decimals and digits line up. Add
  `tabular-nums` so every digit has the same width.
- **Header row**: 12.8px (the smallest step of the type scale), UPPERCASE, letter-spaced, muted
  (`section-label`). It labels the columns and stays quieter than the data.
- Secondary columns (e.g. "Plan") can use muted text, while the key columns (date, amount) stay in
  the primary color.

```html
<table class="w-full border-collapse text-left">
  <thead>
    <tr class="*:px-4 *:py-3">
      <th class="section-label">Date</th>
      <th class="section-label">Plan</th>
      <th class="section-label text-right">Amount</th>
    </tr>
  </thead>
  <tbody class="divide-y divide-divider border-t border-divider">
    <tr class="*:px-4 *:py-3">
      <td class="text-fg">Mar 1, 2026</td>
      <td class="text-muted">Pro</td>
      <td class="text-right text-fg tabular-nums">$1,240.00</td>
    </tr>
    …
  </tbody>
</table>
```
- Wide tables scroll inside their own container (`overflow-x-auto`) instead of breaking the page.
- Row hover (`hover:bg-subtle`) only when rows are clickable.
