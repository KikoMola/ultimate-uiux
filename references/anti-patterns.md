# Anti-patterns: what makes UI look AI-generated

Default AI output fails in predictable ways. Check every screen against this list. Each line gives
the failure, then the fix and where the full rule lives.

## 🚫 Banned outright
These scream "vibecoded" louder than anything else. Never produce them, not even as a first draft.

1. **"Claude cards"**: cards with little content and a **colored border on one side** (a left or top
   stripe in red, amber or green), usually with a loud uppercase status badge, a bold title and two
   lines of text. Fixes:
   - Few items with little content → **don't use cards at all**. Use a list with dividers, or a
     table.
   - Status → a small status dot or icon plus text in the normal color, or a quiet badge (tinted
     background ~10–15%, not saturated, sentence case). Never a colored stripe.
   - If cards are really needed: a neutral surface, one radius, a hairline border *or* a soft shadow,
     and no colored edges.
   - In Tailwind, the tell is `border-l-4 border-amber-500 bg-amber-50` + `uppercase font-bold`
     badge. The fix: `rounded-xl border bg-surface p-6` (see `components.md` → Cards).
2. **Two-tone headings**: half of the heading in the accent color ("Claude gift card: *what exists
   today*" in green), or a gradient word (`bg-linear-to-r … bg-clip-text text-transparent`). The
   heading is one color. Hierarchy comes from size and position.
3. **The native `<select>`**: an arrow glued to the right edge, and a gray dropdown without radius,
   padding or animation. See `forms.md` → Select.
4. **Layout shift when a form error appears.** See `forms.md` → Errors without layout shift.
5. **The purple/blue AI gradient**, emoji as icons, and the sparkle ✨ as decoration.

| ❌ Typical AI output | ✅ Fix | Reference |
|---|---|---|
| Everything the same size and weight, nothing stands out | One headline, one primary button, everything else quieter | `ux-principles.md` → Visual hierarchy |
| Cramped cards pushed edge to edge, every gap filled | Double the whitespace between sections; space is a design element | `layout-spacing.md` → Whitespace |
| Random 13px, 17px, 22px gaps | 8-point grid with spacing tokens only | `layout-spacing.md` → 8-point grid |
| Nine different font sizes on one page | Type scale with ratio 1.25 and at most 5 sizes | `typography.md` → Type scale |
| Color everywhere, plus the purple gradient | Neutral grays plus one accent, used only for actions | `color.md` |
| Pale gray text that "looks elegant" and nobody can read (`text-gray-400`); white text on a bright accent | Every text ≥4.5:1 (WCAG AA), checked with `scripts/contrast.mjs` | `color.md` → Contrast ratio |
| Bold 700 headings everywhere; italic headings or one italic serif word in the hero | 400 for text, 400–500 for headings, headings always upright | `typography.md` → Weights & style |
| Card titles as big as section titles | Heading size follows nesting: page > section > card; card text and button labels 1px smaller | `typography.md` → Heading levels |
| Three or four font families | One sans for text, one family for all headings | `typography.md` → Font families |
| A single word alone on the last line of a heading | `text-balance` | `typography.md` → Line breaks |
| Big headings with default letter-spacing and loose line height | Tighter spacing and line height as size grows | `typography.md` → Letter-spacing & line height |
| Decorative eyebrow labels, badges and duplicate buttons | Remove them (see Restraint) | below |
| Stock photos, AI illustrations, 3D blobs, emoji as icons | Real, high-quality photos or no image | below → Imagery |
| Icons centered by their box, which looks off | Optical alignment (nudge play icons right, etc.) | `layout-spacing.md` → Optical alignment |
| A blank page when there's no data | An empty state explaining what goes here, plus one action | `ux-principles.md` → Empty state |
| A spinner on a blank page | A skeleton shaped like the real content | `ux-principles.md` → Skeleton screens |
| Flat text nobody realizes is clickable | Clear affordance: filled, rounded, with hover, pressed and focus states | `components.md` → Buttons & affordance |
| Shadows, gradients, glows and badges all at once | Restraint: remove one effect from every component | below |
| The same `rounded-xl` on the card and on the button inside it | Concentric radius | `surfaces.md` |
| Borders and dividers everywhere, doubled at the edges | Space first; faint inset hairlines only between rows | `layout-spacing.md` → Separating content |
| Colored stripe on one side of the card + saturated badge | Plain list or neutral card; status as a dot or quiet badge | above → Banned |
| A form that jumps when an error appears | Reserved slot for helper/error text | `forms.md` |
| Native select arrow glued to the edge, plain gray dropdown | Custom chevron with padding; styled, animated listbox | `forms.md` → Select |
| A clear button outside the input, or always visible | A discreet × inside the input, only when there's a value | `forms.md` → Clear button |
| Placeholder used as the label | A visible label above the input | `forms.md` → Field anatomy |
| Bouncy dialogs and menus | Crisp ease-out, no overshoot | `motion.md` → Baseline defaults |
| Truncating file names at the end | Truncate in the middle and keep the extension | `typography.md` → Truncation |

## Tailwind tells
Classes that show up in almost every AI-generated Tailwind UI. Seeing several of them together is the
fastest way to spot it.

| ❌ Tell | Why it's wrong | ✅ Instead |
|---|---|---|
| `bg-linear-to-r from-purple-500 to-blue-500` (or `bg-gradient-to-r` in v3) | The AI gradient | `bg-accent` on the one primary action, neutrals elsewhere |
| `bg-clip-text text-transparent` on a heading word | Two-tone heading | One color: `text-fg` |
| `border-l-4 border-{color}-500` on cards | "Claude card" | `rounded-xl border bg-surface` |
| `text-gray-400` / `text-slate-400` on white | 2.6:1, fails contrast | `text-muted` (checked) or `text-gray-500` at least |
| `text-white` on `bg-teal-500`, `bg-emerald-500`, `bg-amber-400`… | Fails 4.5:1 | Dark text on bright accents, or a darker shade |
| `text-4xl font-bold` / `font-extrabold` headings | Weight shouting | A scale step + `font-medium` |
| `text-xs uppercase tracking-widest text-purple-600` above every section | Decorative eyebrow | Remove it; keep functional `section-label`s only |
| `rounded-xl` on the card **and** on the button inside | Not concentric | Child one step smaller (`rounded-lg` in `rounded-xl p-1`) |
| `shadow-lg` + `border` + `ring` + gradient on one card | Every effect at once | One of them: `border` *or* `shadow-sm` |
| `hover:-translate-y-1 hover:shadow-xl` on every card | Floaty, distracting | `hover:bg-subtle` only on clickable cards |
| `transition-all duration-300` everywhere | Animates layout, sluggish | `transition` (150ms) on what actually changes |
| `animate-bounce`, `animate-pulse` on CTAs | Toy-like, endless motion | Static; one `animate-confirm` after an action |
| `border-b` on every row, plus a container `border` | Doubled lines | `divide-y divide-divider` on the parent |
| `border-gray-200` / `border-gray-300` dividers | Too strong, don't adapt to the surface | `border-divider` (8% alpha) |
| `p-5 gap-7 mt-[22px] text-[17px]` | Off the grid and the scale | Even spacing steps and the 5 type sizes |
| `focus:outline-none` with no replacement | Invisible keyboard focus | `focus-ring` |
| `<select class="border rounded p-2">` | Native select look | Custom trigger + listbox (`forms.md`) |
| Emoji in headings and buttons (🚀 ✨ 🎉) | Emoji as icons | One icon set (Lucide, Phosphor) at `size-4`/`size-5` |

## Restraint
Restraint means **choosing what not to add**. Adding every known effect is exactly what makes UI look
AI-made. Premium design is mostly what you leave out: the products that look most expensive have the
least on screen.
- **Remove one effect from every component.** After building a component, list its effects (shadow,
  border, gradient, glow, blur, badge, icon, animation) and remove at least one.
- **At most one decorative effect per component.** A card has a border *or* a shadow, not both plus a
  gradient plus a glow.
- The special effects in this skill (glass, metal, spotlight, magnetic buttons, mask reveals) are
  **seasoning**. Use them in one or two places per product, never everywhere.
- Before adding anything, ask "what does this communicate?". If the answer is "it looks cool", leave
  it out.
- **Remove decorative labels, badges and redundant buttons**:
  - Eyebrow labels above every section ("✨ FEATURES", "WHY US") that repeat what the heading says.
  - "New", "Beta" and "Popular" badges that don't mark anything real.
  - Two or three buttons that lead to the same place in the same view ("Get started", "Start now",
    "Try it free").
  - Functional labels stay: a section label that names a group of settings
    (`layout-spacing.md`) is structure, not decoration.

## Imagery
- **Real, high-quality photos are better** than generic stock, AI-generated illustrations, 3D blobs,
  abstract gradients or emoji used as icons. Real product screenshots are the best image for a
  product.
- No image is better than a filler image. If there's nothing real to show, use typography and space.
- Consistent treatment: same aspect ratios, same corner radius (concentric if nested), and the same
  color temperature across the photos of a page.
- Icons come from one single set, with the same stroke and size (e.g. Lucide or Phosphor at 1.5–2px
  stroke). Never mixed sets, and never emoji as UI icons.
