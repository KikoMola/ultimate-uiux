# Tailwind CSS: how to apply this skill

This skill is written for **Tailwind CSS v4**. Every rule has a Tailwind version in its reference
file; this page covers setup, the conventions the examples follow, and the v4 details that matter.

## Setup
1. Copy `assets/theme.css` into the project and import it after Tailwind:
   ```css
   @import "tailwindcss";
   @import "./theme.css";
   @import "./materials.css";   /* optional: glass & metal utilities */
   ```
2. Toggle dark mode with the `dark` class on `<html>` (or switch to the OS preference; see the note
   at the end of `theme.css`).
3. **Existing project with its own tokens?** Don't add a parallel system. Map the rules onto the
   tokens it already has, and borrow only what's missing (easing curves, keyframes, utilities).

What `theme.css` gives you:

| Token / utility | What it encodes |
|---|---|
| `text-sm` `text-base` `text-lg` `text-xl` `text-2xl` | The 1.25 scale (12.8 / 16 / 20 / 25 / 31px) with line height and tracking per size. Tailwind's other sizes are removed |
| `text-card` `text-button` | The 1px offsets (15px) for text inside cards and button labels |
| `text-display` | Hero size for landing pages only |
| `font-heading` `tracking-label` | Heading family; letter-spacing for uppercase labels |
| `bg-canvas` `bg-surface` `text-fg` `text-muted` | Neutrals |
| `bg-subtle` | Hover / highlighted fill, secondary buttons |
| `border-divider` `border-input` | Hairlines (8%) and input borders (3:1) |
| `bg-accent` `hover:bg-accent-hover` `text-on-accent` | The one accent and the text on it |
| `text-danger` `text-success` `text-warning` | Semantic colors |
| `shadow-popover` | Elevation for floating layers |
| `ease-out` `ease-in` `ease-in-out` | The skill's curves (they replace Tailwind's) |
| `animate-fade-up` `animate-fade-down` `animate-dropdown-in` `animate-pop-in` `animate-pop-out` `animate-confirm` `animate-ring` `animate-shake` `animate-rise` `animate-wipe` | The keyframes used in `motion.md` |
| `focus-ring` | 2px accent outline on `:focus-visible`, 2px offset |
| `section-label` | 12.8px, uppercase, letter-spaced, muted |
| `stagger` | `animation-delay` from `--i`, capped at 8 items |
| `rounded-concentric` | Inner radius from the parent's `--r`, `--b`, `--p` |
| `reduce-transparency:` | Variant for `prefers-reduced-transparency` |

It also fixes v4 defaults that go against the skill: borders default to the divider color (v4
uses `currentColor`), placeholders use the muted color, buttons get `cursor: pointer`, headings are
balanced, 500 weight and upright, and reduced motion is respected globally.

## Conventions in the examples
- Examples use `class="…"`. In React use `className`; in Angular, Vue and Svelte it's the same.
  Dynamic CSS variables: `style="--i: 3"` (Angular `[style.--i]="i"`, React `style={{ '--i': i }}`).
- **Tokens, never raw palette classes.** `bg-accent`, `text-muted`, `border-divider`, not
  `bg-teal-500` or `text-gray-400`. Colors flip in dark mode by themselves, so `dark:` is rarely
  needed.
- **No arbitrary values for spacing, sizes or colors** (`p-[13px]`, `text-[17px]`, `bg-[#7c3aed]`).
  If a value is missing, add a token. Arbitrary values are fine only for things with no utility:
  a computed radius, `[scrollbar-width:thin]`, `[text-box:trim-both_cap_alphabetic]`, a gradient.
- **Spacing on the 8-point grid**: `1` = 4px, so use the even steps (`2 4 6 8 10 12 16 24`) for
  layout, and `1`, `3` (4px, 12px) only inside components. `gap-*` over `space-*` and margins.
- **Repeated classes become a component, not `@apply`.** A `Button` component (with `cva` or a
  variants map plus `tailwind-merge`) is the Tailwind way. `@apply` only for markup you don't
  control (CMS content, third-party widgets).
- Sort classes with `prettier-plugin-tailwindcss` so diffs stay readable.

```ts
// cn(): merge classes so the last one wins (bg-accent + bg-subtle → bg-subtle)
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
```
`tailwind-merge` must know about custom tokens that share a prefix with built-ins (`text-card`,
`text-button`, `text-display` are font sizes, not colors), or it will drop the wrong class:
```ts
import { extendTailwindMerge } from 'tailwind-merge';
const twMerge = extendTailwindMerge({
  extend: { classGroups: { 'font-size': [{ text: ['card', 'button', 'display'] }] } },
});
```

## Rule → utilities, at a glance

| Rule | Tailwind |
|---|---|
| 8-point grid | `p-4 gap-6 py-12` (even steps); `h-8 h-10 h-12` for controls |
| Readable line length | `max-w-prose` (65ch) |
| One primary button | `bg-accent text-on-accent`; others `bg-subtle` or ghost `hover:bg-subtle` |
| Heading levels | page `text-2xl`, section `text-xl`, card `text-lg` or `text-base font-medium` |
| Weights | `font-normal` text, `font-medium` headings; never `font-bold` headings or `italic` |
| Balanced headings | `text-balance` (automatic on h1–h4 with the theme), `text-pretty` on paragraphs |
| Numbers in tables | `text-right tabular-nums` |
| Dividers between rows only | `divide-y divide-divider` on the parent |
| Faint lines | `border-divider` (8%), never `border-gray-300` |
| Concentric radius | `rounded-2xl p-1` → child `rounded-xl`; `rounded-xl p-1` → `rounded-lg` |
| Focus | `focus-ring` (or `focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`) |
| Disabled | `disabled:opacity-50 disabled:cursor-not-allowed` |
| Press | `active:scale-97 transition` |
| Touch targets | `size-11` (44px) or an invisible hit area: `relative after:absolute after:-inset-2` |
| Transform/opacity only | `transition` (v4 includes transform, translate, scale, opacity), never `transition-all` |
| Reduced motion | global in the theme; per element `motion-safe:animate-fade-up` / `motion-reduce:transition-none` |
| Entry animation without JS | `starting:` (`@starting-style`) with `transition-discrete` |
| Hover only with a mouse | `pointer-fine:hover:…` |
| Middle truncation | `flex min-w-0` → `truncate` + `shrink-0` |

## Variants the skill relies on (v4)
| Variant | Use |
|---|---|
| `aria-expanded:` `aria-selected:` `aria-[invalid=true]:` | State from ARIA attributes (chevron rotation, selected option, error border) |
| `data-[state=open]:` | Radix / shadcn / ng-primitives style state attributes |
| `data-open:` `data-closed:` `data-highlighted:` | Headless UI / Base UI style boolean attributes (`[data-open]`) |
| `open:` | `<details open>`, `<dialog open>` and `:popover-open` |
| `starting:` | `@starting-style`: the "from" state of an entry transition |
| `backdrop:` | `::backdrop` of `<dialog>` and popovers |
| `group-*` / `peer-*` | Style a child from the parent's state, or a sibling from an input's state |
| `has-[…]:` | Style a parent from its content (`has-[input:focus-visible]:`) |
| `not-first:` `*:` | Between siblings; style direct children from the parent |
| `user-invalid:` | `:user-invalid`: only after the user interacted (v4.1+) |
| `motion-safe:` `motion-reduce:` | Reduced motion |
| `pointer-fine:` `pointer-coarse:` | Mouse vs touch (v4.1+) |
| `supports-[backdrop-filter]:` | Feature fallback |
| `reduce-transparency:` | From the theme |

## v4 details that bite
- **Renamed scales**: v3 `shadow-sm` → `shadow-xs`, `shadow` → `shadow-sm`; same for `rounded-*`,
  `blur-*` and `drop-shadow-*`. `outline-none` → `outline-hidden` (keeps an outline in forced-colors
  mode). `bg-gradient-to-r` → `bg-linear-to-r`. `ring` is 1px by default (it was 3px).
- **Opacity modifiers** replace `bg-opacity-*`: `bg-black/50`, `border-white/14`, `bg-accent/10`.
  Any integer works.
- **CSS variables**: `bg-(--my-color)`, `origin-(--radix-popover-content-transform-origin)`,
  `rounded-(--r)`, `w-(--width)`.
- **Dynamic numbers**: every integer is valid for spacing, `duration-*`, `scale-*`, `z-*`,
  `grid-cols-*`. That's why the grid rule matters: Tailwind won't stop you from writing `p-[13px]`
  or `p-3.25`, so you have to.
- **Individual transforms**: `translate-*`, `scale-*` and `rotate-*` use the CSS `translate`,
  `scale` and `rotate` properties, so they don't conflict with `transform` in keyframes.
- **3D**: `perspective-*`, `transform-3d`, `rotate-y-180`, `backface-hidden` exist (card flip).

## Still on Tailwind v3?
The rules are the same. Differences: tokens go in `tailwind.config.js` → `theme.extend` (fontSize
with `[size, { lineHeight, letterSpacing }]`, colors as `rgb(var(--canvas) / <alpha-value>)`,
`transitionTimingFunction`, `keyframes` + `animation`); custom utilities go in
`@layer utilities`. v3 has no `starting:`, `not-*`, `user-invalid:`, `pointer-fine:` or 3D
utilities: use arbitrary variants (`[&:not(:first-child)]:`), plain CSS or JS for those.
