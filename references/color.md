# Color

## One accent color
The whole UI is **quiet (neutral grays) except for the thing you want clicked**. Color is a signal:
use it once.
- The typical failure: spreading color everywhere (colored icons, colored cards, gradients), so
  nothing stands out and everything looks generated. The classic tell is **the purple gradient every
  AI app has**.
- Palette = **one neutral scale + one accent**. The accent is for primary actions, the active state
  (selected tab, focus ring, checked toggle) and key links. Nothing decorative.
- Semantic colors (red for errors and destructive actions, green for success, amber for warnings)
  are allowed, but only when they carry that meaning, small and sparingly.
- If the only colored thing on screen is the button you need, the design is working.

```css
:root {
  /* neutrals do 90% of the work */
  --bg: #0A0A0A; --surface: #141414; --text: #EDEDED; --text-muted: #8F8F8F;
  --divider: rgba(255,255,255,.08);
  /* one accent (dark text on it: white on this teal is only 2.5:1 and FAILS) */
  --accent: #14B8A6; --accent-hover: #2DD4BF; --on-accent: #0A0A0A;
}
```
All the pairs above are verified: text 16.9:1, muted 6.1:1 on `--bg` and 5.7:1 on `--surface`,
on-accent 8:1.
- Pick the neutral scale with a slight tint toward the accent (warm or cool gray) rather than a pure
  gray, so the palette feels cohesive.
- No gradients as decoration by default. If the brand needs one, a single subtle one in a single
  place (hero), never on every button and card.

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
- **White text on bright accents usually fails.** Teal, green, yellow, orange and light blue buttons
  often need dark text, or a darker shade of the accent. Always check the button label against the
  button color.
- **Semi-transparent text or backgrounds**: check the color that actually results over the real
  background. Text on glass and on images must be checked against the worst case (add a scrim or
  overlay if needed).
- Don't rely on color alone to convey meaning (errors, status): add an icon or text.
- Dividers at 6–8% opacity are fine: they're decoration, not content. But input borders that tell you
  where to type need 3:1.

### Check it
Run the checker in this skill (it handles `#RRGGBBAA`, compositing the alpha over the background):
```bash
node scripts/contrast.mjs "#8F8F8F" "#0A0A0A"  "#FFFFFF" "#14B8A6"
# #8F8F8F on #0A0A0A: 6.12:1  body text (4.5) PASS ...
# #FFFFFF on #14B8A6: 2.49:1  body text (4.5) FAIL ...
```
Run it for every text/background pair in the palette before delivering: text, muted, on-accent,
placeholder, and the text on any colored or glass surface.
