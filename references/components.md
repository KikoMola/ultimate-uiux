# Components

## Buttons & affordance
Affordance means **an element looks like what it does**: a button looks pressable, a link looks
clickable, a draggable item looks grabbable. If people have to guess what's clickable, the design
failed. The typical failure is UI so flat that interactive text and plain text look the same.
- **Primary button**: filled with the accent color, rounded, with enough padding (height 40px, padding
  `0 16px`). One per view.
- **Secondary button**: neutral fill (subtle gray surface) or an outline. **Tertiary / ghost**: text
  only, but with a clear hover background.
- **Every interactive element has all its states**: default, hover, pressed (`:active`, see Button
  press in `motion.md`), `:focus-visible` (a visible ring, never `outline: none` without a
  replacement), disabled (reduced opacity plus `cursor: not-allowed`) and loading (see Morph).
- Links in body text are **underlined** or clearly colored. Don't rely on color alone.
- `cursor: pointer` on everything clickable, and the whole card or row clickable when it acts as one
  item.
- Icon-only buttons need a visible container on hover, a tooltip, and an `aria-label`.

```css
.btn { height: 40px; padding: 0 16px; border-radius: 8px; font-weight: 500;
       font-size: var(--text-button); /* 1px smaller than surrounding text */
       transition: background-color 150ms, transform 100ms var(--ease-out); }
.btn-primary { background: var(--accent); color: var(--on-accent); }
.btn-primary:hover { background: var(--accent-hover); }
.btn:active { transform: scale(.97); }
.btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.btn:disabled { opacity: .5; cursor: not-allowed; }
```

## Data tables

### Horizontal lines only
- Tables use **horizontal row dividers only**. No vertical lines between columns: alignment separates
  the columns. Vertical borders turn the table into a spreadsheet grid and add noise.
- Row dividers follow the general rules in `layout-spacing.md`: 6–8% opacity, between rows only, and
  never doubled with the container border.
- **Align columns consistently.** Every cell in a column shares the same alignment edge, header
  included. The invisible vertical guides should be perfectly straight.
- **Text left-aligned, numbers/amounts right-aligned**, so decimals and digits line up. Add
  `font-variant-numeric: tabular-nums` so every digit has the same width.
- **Header row**: 12px (the smallest step of the type scale), UPPERCASE, letter-spaced, muted. It labels the columns and stays
  quieter than the data.
- Secondary columns (e.g. "Plan") can use muted text, while the key columns (date, amount) stay in the
  primary color.

```css
table        { border-collapse: collapse; width: 100%; }
th           { font-size: 12px; text-transform: uppercase; letter-spacing: .08em;
               color: var(--text-muted); font-weight: 500; text-align: left; }
th, td       { padding: 12px 16px; }
tbody tr + tr td, thead + tbody tr:first-child td { border-top: 1px solid var(--divider); }
.num         { text-align: right; font-variant-numeric: tabular-nums; }
```
