# Typography & Text

## Type scale
A type scale is a **fixed set of font sizes**, each one a set ratio bigger than the previous one. The
typical failure is to invent a new size every time one is needed, ending with nine sizes on one page.
- **Ratio 1.25** and **at most 5 sizes** per screen or product. Fewer sizes, used consistently, look
  professional.
- Base 16px with ratio 1.25 (rounded):

| Token | Size | Use |
|---|---|---|
| `--text-sm` | 12–13px | Section labels, table headers, captions, metadata |
| `--text-base` | 16px | Body, inputs, buttons, most of the UI |
| `--text-lg` | 20px | Card titles, subheadings |
| `--text-xl` | 25px | Section headings |
| `--text-2xl` | 31px | Page title |

```css
:root { --text-sm: 12.8px; --text-base: 16px; --text-lg: 20px; --text-xl: 25px; --text-2xl: 31.25px; }
```
- For landing pages, a hero size can go above the scale (40–64px), but keep the rest on the scale.
- Create hierarchy with **size, color and position** before weight: the same 16px in the primary
  color vs the muted color already gives two clear levels.

### Heading levels follow the container
- **Card titles are smaller than section titles.** The nesting order (page > section > card) must
  read in the type sizes too: page title `2xl`, section title `xl`, card title `lg` or `base`.
  A card title as large as the section heading above it breaks the hierarchy.
- **Contextual 1px offsets**: text inside a card is **1px smaller** than similar text outside it
  (body 16 → card body 15). Button labels are **1px smaller** than the text around them (16 → 15).
  These offsets are refinements of a step, not new steps: define them as tokens and use them
  consistently, so the "at most 5 sizes" rule still holds in spirit.
```css
:root { --text-card: calc(var(--text-base) - 1px); --text-button: calc(var(--text-base) - 1px); }
```

## Weights & style
- **400 for text, 400 or 500 for headings.** Large sizes don't need bold to stand out: size already
  does that. Heavy bold (700+) headings everywhere is a typical AI tell.
- 600 only in small doses (small labels or emphasis inside text). Avoid 100–300 for UI text.
- **Upright headings, never italic.** Italic headings, or the trendy single italic serif word in a
  hero ("Build *beautifully*"), are another AI tell. Italic is for emphasis inside body text, and
  even then sparingly.

## Font families
- **One sans serif for text + one family for all headings.** The headings family can be the same as
  the text one (the safest option) or a single display family. Never more than 2 families (plus a
  monospace for code or numbers if needed).
- Every heading uses the same family. Don't mix display fonts between sections.
- Safe sans serifs for UI: Inter, Geist, IBM Plex Sans, Manrope, system-ui.

## Letter-spacing & line height
**The bigger the text, the tighter the letter-spacing and the line height.**

| Size | Letter-spacing | Line height |
|---|---|---|
| ≤13px (small text) | 0 to +0.01em | 1.4–1.5 |
| 14–20px (body, UI) | 0 | 1.5 (body), 1.3–1.4 (short UI text) |
| 24–32px (section headings) | −0.01 to −0.02em | 1.2–1.25 |
| 40px+ (hero, display) | −0.02 to −0.04em | 1.0–1.1 |
| Small UPPERCASE labels | +0.06 to +0.08em | 1.2 |

## Line breaks
- **Balance multi-line headings: no single word on the last line** (orphans). Use
  `text-wrap: balance` on headings and `text-wrap: pretty` on paragraphs.
```css
h1, h2, h3 { text-wrap: balance; }
p { text-wrap: pretty; }
```
- If the browser doesn't support it, or the result is still unbalanced, use `max-width` in `ch`
  on the heading, or a `&nbsp;` between the last two words.

## Truncation

### Truncate in the middle when the end is what tells items apart
File names, versions, paths and IDs usually differ **at the end** (`-v3.pdf`, `-v4.pdf`,
`-legal.pdf`). Truncating at the end with `text-overflow: ellipsis` cuts exactly the part that
differentiates them, and every row ends up looking the same (`Q4-board-deck-fi…`).

Truncate **in the middle** instead, keeping the start and the end: `Q4-boar…final-v3.pdf`.

| Content | Where to truncate | Why |
|---|---|---|
| File names | **Middle**, always keep the extension | Versions and suffixes live at the end |
| File paths | **Middle** (keep the root and the file name) | `/Users/…/project/index.ts` |
| Hashes, IDs, wallet addresses | **Middle** (`0x7a3f…9c2e`) | People check the first and last characters |
| Emails | Middle or by parts (keep the domain) | The domain tells you whose it is |
| Titles, descriptions, prose | **End** (normal ellipsis) | The beginning carries the meaning |

### Rules
- **Always show the full text** somewhere: a `title` or tooltip on hover, and the full name for
  screen readers (`aria-label` or visually hidden text).
- Don't truncate if it fits. Truncation is the last resort, after using the available width.
- With middle truncation, keep enough at the end to tell items apart: ~8–12 characters, always
  including the extension.

### In code
Pure CSS can't truncate in the middle, but the two-span trick does it and adapts to the width:

```html
<span class="mid-truncate" title="Q4-board-deck-final-v3.pdf">
  <span class="start">Q4-board-deck-fin</span><span class="end">al-v3.pdf</span>
</span>
```
```css
.mid-truncate { display: flex; min-width: 0; white-space: nowrap; }
.mid-truncate .start { overflow: hidden; text-overflow: ellipsis; }  /* this part shrinks */
.mid-truncate .end   { flex-shrink: 0; }                              /* this part is always visible */
```
```js
// split the name: the last ~10 characters (extension included) stay fixed
const splitForMiddle = (name, tail = 10) =>
  name.length <= tail ? [name, ''] : [name.slice(0, -tail), name.slice(-tail)];
```
- Inside flex rows, the container needs `min-width: 0`, or the text won't shrink.
