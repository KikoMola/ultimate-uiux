# Color

## One accent color
The whole UI is **quiet (neutral grays) except for the thing you want clicked**. Color is a signal:
use it once.
- The typical failure: spreading color everywhere (colored icons, colored cards, gradients), so
  nothing stands out and everything looks generated. The classic tell is **the purple gradient every
  AI app has** (`bg-linear-to-r from-purple-500 to-blue-500`).
- Palette = **one neutral scale + one accent**. The accent is for primary actions, the active state
  (selected tab, focus ring, checked toggle) and key links. Nothing decorative.
- Semantic colors (red for errors and destructive actions, green for success, amber for warnings)
  are allowed, but only when they carry that meaning, small and sparingly.
- If the only colored thing on screen is the button you need, the design is working.

The palette lives in `assets/theme.css` as Tailwind tokens. Use the tokens, never the raw Tailwind
palette (`bg-teal-500`, `text-gray-400`, `border-slate-200`):

| Token | Utility | Light | Dark | Use |
|---|---|---|---|---|
| canvas | `bg-canvas` | `#FFFFFF` | `#0A0A0A` | Page background |
| surface | `bg-surface` | `#FAFAFA` | `#141414` | Cards, panels, popovers |
| fg | `text-fg` | `#0A0A0A` | `#EDEDED` | Primary text |
| muted | `text-muted` | `#6B6B6B` | `#8F8F8F` | Secondary text, placeholders, labels |
| subtle | `bg-subtle` | black 5% | white 6% | Hover / highlighted fill, secondary buttons |
| divider | `border-divider` `divide-divider` | black 8% | white 8% | Hairlines |
| input | `border-input` | `#8A8A8A` | white 36% | Input borders |
| accent | `bg-accent` `text-accent` | `#0F766E` | `#14B8A6` | Primary action, active state, focus, links |
| accent-hover | `hover:bg-accent-hover` | `#115E59` | `#2DD4BF` | Hover of the primary action |
| on-accent | `text-on-accent` | `#FFFFFF` | `#0A0A0A` | Text on the accent |
| danger / success / warning | `text-danger` … | `#DC2626` `#15803D` `#B45309` | `#F87171` `#4ADE80` `#FBBF24` | Meaning only |

All the pairs are verified: light text 19.8:1, muted 5.3:1 on canvas and 5.1:1 on surface,
on-accent 5.5:1, input border 3.5:1; dark text 16.9:1, muted 6.1:1 / 5.7:1, on-accent 8:1, input
border 3.3:1. To use your own brand color, change `--color-accent`, `--color-accent-hover` and
`--color-on-accent` in both modes and **re-run the contrast check**.

```html
<!-- ❌ color everywhere: colored icons, a gradient, colored card backgrounds -->
<div class="rounded-xl bg-linear-to-br from-indigo-500 to-purple-600 p-6 text-white">…</div>

<!-- ✅ neutral surface, the only color is the action -->
<div class="rounded-xl border bg-surface p-6">
  <h3 class="text-lg">Upgrade your plan</h3>
  <p class="mt-1 text-card text-muted">More projects and unlimited members.</p>
  <button class="focus-ring mt-4 h-10 rounded-lg bg-accent px-4 text-button font-medium text-on-accent hover:bg-accent-hover">
    Upgrade
  </button>
</div>
```

- Pick the neutral scale with a slight tint toward the accent (warm or cool gray) rather than a pure
  gray, so the palette feels cohesive.
- No gradients as decoration by default. If the brand needs one, a single subtle one in a single
  place (hero), never on every button and card.
- **Status without loud color**: a small dot plus text in the normal color. The dot is a meaningful
  graphic, so it needs 3:1 (all semantic tokens pass on canvas and surface).
```html
<span class="inline-flex items-center gap-2 text-sm text-fg">
  <span class="size-2 rounded-full bg-success"></span>Active
</span>
```
- **Tinted backgrounds** (`bg-accent/10`, `bg-danger/10`) keep the text in `text-fg`. Colored text on
  its own tint often drops under 4.5:1 at small sizes (e.g. `#15803D` on a 12% green tint ≈ 4.3:1).

## Contrast ratio
Contrast ratio measures how much text stands out from its background. **If it can't be read, it
isn't minimal. It's broken.** The typical failure is pale gray text that looks elegant on a design
monitor and can't be read on a phone in sunlight.

### Minimums (WCAG 2.x AA)
| What | Minimum ratio |
|---|---|
| Body text (anything under ~24px regular or ~19px bold) | **4.5:1** |
| Large text (≥24px regular, or ≥18.7px bold) | **3:1** |
| UI components and meaningful icons: input borders, focus rings, toggles, icons without a label | **3:1** against what's next to them |
| Disabled elements, pure decoration, logos | No requirement |
| AAA (nice to have for long reading) | 7:1 |

### Rules
- **Muted text must pass 4.5:1 too.** Secondary text, captions, table headers, timestamps and
  **placeholders** are where contrast usually fails. "Muted" means less contrast than the primary
  text, not illegible.
- **Tailwind defaults that fail**: `text-gray-400` on white is **2.6:1** (fails), `text-gray-500` is
  4.8:1 (passes). White on `bg-teal-500` is ~2.5:1 and white on `bg-violet-500` ~4.2:1: both fail for
  button labels. Never trust a palette step by its name; check it.
- **White text on bright accents usually fails.** Teal, green, yellow, orange and light blue buttons
  often need dark text, or a darker shade of the accent. Always check the button label against the
  button color.
- **Semi-transparent text or backgrounds** (`text-fg/60`, `bg-white/10`): check the color that
  actually results over the real background. Text on glass and on images must be checked against
  the worst case (add a scrim if needed: `bg-linear-to-t from-black/60`).
- Don't rely on color alone to convey meaning (errors, status): add an icon or text.
- Dividers at 6–8% opacity are fine: they're decoration, not content. But input borders that tell you
  where to type need 3:1 (`border-input`, not `border-divider`).

### Check it
Run the checker in this skill (it handles `#RRGGBBAA`, compositing the alpha over the background).
For Tailwind palette steps, use their hex values (v4 defines them in `oklch`, so convert first):
```bash
node scripts/contrast.mjs "#8F8F8F" "#0A0A0A"  "#FFFFFF" "#14B8A6"
# #8F8F8F on #0A0A0A: 6.12:1  body text (4.5) PASS ...
# #FFFFFF on #14B8A6: 2.49:1  body text (4.5) FAIL ...
```
Run it for every text/background pair in the palette before delivering: text, muted, on-accent,
placeholder, and the text on any colored or glass surface.
