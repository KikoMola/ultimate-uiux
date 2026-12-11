# Typography & Text

## Type scale
A type scale is a **fixed set of font sizes**, each one a set ratio bigger than the previous one. The
typical failure is to invent a new size every time one is needed, ending with nine sizes on one page.
- **Ratio 1.25** and **at most 5 sizes** per screen or product. Fewer sizes, used consistently, look
  professional.
- Base 16px with ratio 1.25 (rounded). `assets/theme.css` replaces Tailwind's sizes with exactly
  these, each with its own line height and letter-spacing:

| Utility | Size | Use |
|---|---|---|
| `text-sm` | 12.8px | Section labels, table headers, captions, metadata |
| `text-base` | 16px | Body, inputs, buttons, most of the UI |
| `text-lg` | 20px | Card titles, subheadings |
| `text-xl` | 25px | Section headings |
| `text-2xl` | 31px | Page title |

```css
/* in assets/theme.css */
@theme {
  --text-*: initial;                       /* removes text-xs, text-3xl … text-9xl */
  --text-sm: 0.8rem;   --text-base: 1rem;  --text-lg: 1.25rem;
  --text-xl: 1.5625rem; --text-2xl: 1.953125rem;
}
```
- Beware: the names match Tailwind's defaults but the values don't (`text-sm` is 12.8px, not 14px;
  `text-lg` is 20px, not 18px). In a project without the theme, pick the 5 closest default steps
  (`text-xs text-base text-xl text-2xl text-3xl`) and use only those.
- For landing pages, a hero size can go above the scale (`text-display`, 40–64px), but keep the rest
  on the scale.
- Never `text-[17px]`. If a size is missing, the design has too many sizes.
- Create hierarchy with **size, color and position** before weight: the same 16px in `text-fg` vs
  `text-muted` already gives two clear levels.

### Heading levels follow the container
- **Card titles are smaller than section titles.** The nesting order (page > section > card) must
  read in the type sizes too: page title `text-2xl`, section title `text-xl`, card title `text-lg`
  or `text-base font-medium`. A card title as large as the section heading above it breaks the
  hierarchy.
- **Contextual 1px offsets**: text inside a card is **1px smaller** than similar text outside it
  (body 16 → card body 15: `text-card`). Button labels are **1px smaller** than the text around them
  (16 → 15: `text-button`). These offsets are refinements of a step, not new steps, so the "at most
  5 sizes" rule still holds in spirit.

```html
<h1 class="text-2xl">Billing</h1>                         <!-- page -->
<section class="mt-12">
  <h2 class="text-xl">Payment methods</h2>                <!-- section -->
  <div class="mt-6 rounded-xl border bg-surface p-6">
    <h3 class="text-lg">Visa ending in 4242</h3>          <!-- card: smaller than the section -->
    <p class="mt-1 text-card text-muted">Expires 08/2027</p>
    <button class="focus-ring mt-4 h-10 rounded-lg bg-subtle px-4 text-button font-medium">Edit</button>
  </div>
</section>
```

## Weights & style
- **400 for text, 400 or 500 for headings** (`font-normal`, `font-medium`). Large sizes don't need
  bold to stand out: size already does that. `font-bold` (700+) headings everywhere is a typical AI
  tell.
- 600 (`font-semibold`) only in small doses (small labels or emphasis inside text). Avoid
  `font-thin`/`font-light` for UI text.
- **Upright headings, never italic.** Italic headings, or the trendy single italic serif word in a
  hero ("Build *beautifully*"), are another AI tell. Italic is for emphasis inside body text, and
  even then sparingly.
```html
<!-- ❌ -->  <h1 class="text-5xl font-extrabold">Build <em class="font-serif italic">beautifully</em></h1>
<!-- ✅ -->  <h1 class="text-display font-medium">Build interfaces people trust</h1>
```

## Font families
- **One sans serif for text + one family for all headings.** The headings family can be the same as
  the text one (the safest option) or a single display family. Never more than 2 families (plus a
  monospace for code or numbers if needed: `font-mono`).
- Every heading uses the same family. Don't mix display fonts between sections.
- Safe sans serifs for UI: Inter, Geist, IBM Plex Sans, Manrope, system-ui.
- In the theme: `--font-sans` for text, `--font-heading` for headings (`font-heading`; the theme
  applies it to h1–h4 automatically).

## Letter-spacing & line height
**The bigger the text, the tighter the letter-spacing and the line height.** With the theme, each
`text-*` size already carries the right values; override only when needed (`text-base/6`,
`tracking-tight`).

| Size | Letter-spacing | Line height | Tailwind (without the theme) |
|---|---|---|---|
| ≤13px (small text) | 0 to +0.01em | 1.4–1.5 | `text-xs/5` |
| 14–20px (body, UI) | 0 | 1.5 (body), 1.3–1.4 (short UI text) | `leading-normal` / `leading-snug` |
| 24–32px (section headings) | −0.01 to −0.02em | 1.2–1.25 | `tracking-tight leading-tight` |
| 40px+ (hero, display) | −0.02 to −0.04em | 1.0–1.1 | `tracking-tighter leading-none` |
| Small UPPERCASE labels | +0.06 to +0.08em | 1.2 | `section-label` (theme) or `uppercase tracking-wider` |

## Line breaks
- **Balance multi-line headings: no single word on the last line** (orphans). `text-balance` on
  headings and `text-pretty` on paragraphs (the theme does both by default).
```html
<h2 class="text-xl text-balance">Everything you need to ship your next project faster</h2>
<p class="max-w-prose text-pretty text-muted">…</p>
```
- If the browser doesn't support it, or the result is still unbalanced, limit the width in `ch`
  (`max-w-[20ch]`), or put a `&nbsp;` between the last two words.

## Truncation

### Truncate in the middle when the end is what tells items apart
File names, versions, paths and IDs usually differ **at the end** (`-v3.pdf`, `-v4.pdf`,
`-legal.pdf`). Truncating at the end with `truncate` cuts exactly the part that differentiates them,
and every row ends up looking the same (`Q4-board-deck-fi…`).

Truncate **in the middle** instead, keeping the start and the end: `Q4-boar…final-v3.pdf`.

| Content | Where to truncate | Why |
|---|---|---|
| File names | **Middle**, always keep the extension | Versions and suffixes live at the end |
| File paths | **Middle** (keep the root and the file name) | `/Users/…/project/index.ts` |
| Hashes, IDs, wallet addresses | **Middle** (`0x7a3f…9c2e`) | People check the first and last characters |
| Emails | Middle or by parts (keep the domain) | The domain tells you whose it is |
| Titles, descriptions, prose | **End** (`truncate`, or `line-clamp-2` for several lines) | The beginning carries the meaning |

### Rules
- **Always show the full text** somewhere: a `title` or tooltip on hover, and the full name for
  screen readers (`aria-label` or `sr-only` text).
- Don't truncate if it fits. Truncation is the last resort, after using the available width.
- With middle truncation, keep enough at the end to tell items apart: ~8–12 characters, always
  including the extension.

### In code
Pure CSS can't truncate in the middle, but the two-span trick does it and adapts to the width:

```html
<span class="flex min-w-0 whitespace-nowrap" title="Q4-board-deck-final-v3.pdf">
  <span class="truncate">Q4-board-deck-fin</span>   <!-- this part shrinks -->
  <span class="shrink-0">al-v3.pdf</span>           <!-- this part is always visible -->
</span>
```
```js
// split the name: the last ~10 characters (extension included) stay fixed
const splitForMiddle = (name, tail = 10) =>
  name.length <= tail ? [name, ''] : [name.slice(0, -tail), name.slice(-tail)];
```
- Inside flex rows, every flex ancestor needs `min-w-0` (and grid cells `min-w-0` too), or the text
  won't shrink.
