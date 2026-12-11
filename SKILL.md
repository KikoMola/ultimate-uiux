---
name: ultimate-ui
description: Practical UI/UX design rules for building or reviewing interfaces (web apps, dashboards, settings screens, landing pages, forms, tables, lists). Use whenever writing frontend UI code, styling components, or critiquing a screen, even if the user doesn't say "design".
---

# Ultimate UI

> 🚧 DRAFT. This skill is still being built as tips are collected.

Concrete rules that make interfaces feel clean and professional instead of AI-generated. Apply them
by default when writing UI code. When reviewing a UI, check it against them and against
`references/anti-patterns.md`.

## Core principles
1. **One clear hierarchy.** One headline, one primary button, everything else quieter. If everything is loud, nothing is.
2. **Restraint.** Premium design is mostly what you leave out. At most one decorative effect per component, and remove one before shipping.
3. **Whitespace is a design element.** When in doubt, double the space between sections. The space inside a group is smaller than the space between groups.
4. **One system, no improvised values.** Spacing on an 8-point grid; a type scale with ratio 1.25 and at most 5 sizes; neutral grays plus one accent color, used only for actions.
5. **Readable beats subtle.** Every text passes WCAG AA (4.5:1, or 3:1 for large text and UI parts), muted text and placeholders included. Verify with `scripts/contrast.mjs`; never eyeball it.
6. **Space before lines.** Group with whitespace and labels. Lines only between siblings, and faint (6–8%).
7. **Design for eyes, not rulers.** Align optically. Nested corners are concentric (inner = outer − border − padding, at least outer/2).
8. **Clear affordance.** Interactive things look interactive and have every state (hover, pressed, focus, disabled, loading).
9. **Design every state.** Loading (skeletons), empty (explain plus one action), error and populated.
10. **Motion explains, crisply.** Every animation shows where something came from, where it went, or what happened. Transform/opacity only, no bounce on everyday UI, respect reduced motion.
11. **Instant feedback.** Visible response in under 100ms, full result within 400ms, or make the wait visible.

## 🚫 Never
- **"Claude cards"**: small cards with a colored left or top border stripe and a loud status badge. Use a list, a table or a neutral card instead.
- **Two-tone headings** (part of the heading in the accent color).
- **Native `<select>` look** (arrow glued to the edge, unstyled dropdown). Use a styled, animated listbox from a headless primitives library.
- **Layout shift when form errors appear.** Always reserve the message slot.
- The purple AI gradient, emoji as icons, ✨ as decoration.

## References
Read the relevant file when the task touches that topic:

| Topic | File | Covers |
|-------|------|--------|
| Anti-patterns | `references/anti-patterns.md` | What makes UI look AI-generated and how to fix it; restraint (decorative labels, badges, redundant buttons); imagery. **Read when reviewing any UI.** |
| Typography & text | `references/typography.md` | Type scale (1.25, at most 5 sizes), heading levels by nesting, 1px offsets in cards and buttons, weights (400/500) and no italics, font families, letter-spacing and line height by size, balanced line breaks; truncation (middle vs end) |
| Color | `references/color.md` | Neutrals plus one accent, semantic colors, no decorative gradients; contrast ratio (WCAG AA) and how to check it |
| Layout & spacing | `references/layout-spacing.md` | 8-point grid, whitespace, optical alignment, separating content (dividers, section labels), label/value rows |
| Forms | `references/forms.md` | Field anatomy, errors without layout shift, validation timing, custom select (trigger and chevron, animated listbox, keyboard), clear button inside search and combobox inputs, form buttons |
| Components | `references/components.md` | Buttons and affordance (all states), data tables |
| Surfaces | `references/surfaces.md` | Concentric border radius; glass materials (clear, frosted, liquid, satin, smoked, tinted, pearl, obsidian) and metal (chrome, brushed aluminium) with CSS recipes |
| Motion | `references/motion.md` | Durations and easing, exits vs entrances, no-bounce rule, follow-through, arcs, stagger, rolling numbers, pulse to confirm, mask reveals, staging, origin-aware popovers, shared element transitions, morph, gestures (fling, rubber band, snap), interruptible motion, micro-interactions (tab indicator, expanding cards and buttons, icon morph, slide direction, animated sorting, drag and drop, animated undo, magnetic buttons, mouse spotlight), and **screen transitions vocabulary** (push, modal/sheet, crossfade, tab change, shared element, zoom from icon, drawer, card flip, page through, step by step, expanding search, dialog, reorder, swipe to delete, split view, shrinking header): which one to use by the relationship between screens |
| UX principles | `references/ux-principles.md` | Visual hierarchy, screen states (empty, loading, error), Doherty threshold, skeletons, labour illusion, Von Restorff, change blindness, Fitts's law, Hick's law, peak-end rule |

## Scripts
- `scripts/contrast.mjs`: WCAG contrast checker. `node scripts/contrast.mjs <fg> <bg> [<fg> <bg> ...]` (supports `#RRGGBBAA`). Exits with code 2 if any pair fails 4.5:1.

## Pre-delivery checklist

**Hierarchy & restraint**
- [ ] The squint test passes: the most important thing is seen first; one headline and one primary button per view
- [ ] Only one element per view is visually "special"; at most one decorative effect per component
- [ ] One primary action per screen; advanced options sit behind progressive disclosure

**System**
- [ ] Every spacing value is on the 8-point grid (4px half-steps only inside components)
- [ ] At most 5 font sizes, from the type scale; card titles smaller than section titles
- [ ] Weights 400 (text) and 400–500 (headings); no italic headings; at most 2 font families
- [ ] Big headings: tighter letter-spacing and line height, `text-wrap: balance` (no single word on the last line)
- [ ] No decorative eyebrows, fake badges or duplicate CTAs; real photos or none
- [ ] Neutrals plus one accent; the accent is used only for actions and active states; no decorative gradients
- [ ] Every text/background pair checked with `node scripts/contrast.mjs`: ≥4.5:1 for text (muted and placeholders included), ≥3:1 for large text, input borders, focus rings and icons

**Layout & surfaces**
- [ ] Generous whitespace; the gap between groups is at least 2× the gap inside them
- [ ] Groups separated by space and a section label, not by lines
- [ ] No doubled lines; dividers at 6–8% opacity, between rows only, inset to the text when rows have icons
- [ ] Tables: horizontal lines only, numbers right-aligned with tabular-nums
- [ ] Nested rounded elements are concentric, never the same radius as the parent
- [ ] Icons aligned optically (play icons nudged right, icons aligned to the text)
- [ ] Glass only over varied content, with readable text, a fallback and `prefers-reduced-transparency`
- [ ] File names, paths and IDs are truncated in the middle (extension kept), with the full text on hover

**Forms**
- [ ] Visible labels above inputs; placeholders only as examples
- [ ] The helper/error slot is reserved: no layout shift when errors appear; validate on blur or submit
- [ ] No native select look: custom chevron with padding, animated listbox with concentric pill options and keyboard support
- [ ] Search and combobox inputs: a discreet × inside, only when there's a value; Esc clears

**Interaction & states**
- [ ] Every interactive element has hover, pressed, focus-visible, disabled and loading states
- [ ] Touch targets are at least 44×44px
- [ ] Empty, loading (skeleton) and error states are designed, not just the populated one
- [ ] Every action gives visible feedback in under 100ms; submit buttons show their loading state in place without changing width
- [ ] Deletions offer an animated undo; confirm dialogs only for irreversible actions, with specific button labels
- [ ] Confirmed actions pulse the element that changed; modals and overlays dim the rest

**Motion**
- [ ] Transform/opacity only, interruptible, honoring `prefers-reduced-motion`
- [ ] Dropdowns ≤250ms, exits shorter than entrances, popovers scale from 0.95 (never 0) and grow from their trigger
- [ ] No bounce or overshoot on everyday UI
- [ ] Nothing teleports: tab indicators slide, icons morph, lists animate when sorted, added or removed
- [ ] The screen transition matches the relationship between screens (push = deeper, sheet = temporary task, crossfade = peers) and follows the direction of navigation
- [ ] Every gesture (swipe to delete, reorder) has a visible, non-gesture alternative
- [ ] Lists stagger in on first load
