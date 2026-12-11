# Motion & Interaction

Motion should explain **what happened, where things came from, and where they went**. If an
animation doesn't answer one of those, cut it.

## Baseline defaults
- **Durations**: micro-feedback (hover, press, toggle) 100–200ms · **dropdowns, popovers and tooltips
  at most 250ms** · large surfaces (modals, sheets, page transitions) 250–400ms. Anything over 500ms
  feels slow. Menus that people open dozens of times a day should feel instant.
- **Exits are shorter than entrances**: about 60–75% of the entry duration (enter 250ms → exit
  150–180ms). Once the user has decided to close something, they don't want to watch it leave.
- **Easing by intent**:
  - *Entering*: ease-out (fast start, soft landing).
  - *Exiting*: ease-in (soft start, accelerating away).
  - *Moving something already on screen from A to B*: **ease-in-out** (it accelerates, then
    decelerates, like a real object).
  - Never `linear` for UI movement (only for spinners and progress).
- **Never scale from 0.** Things don't appear out of nothing. Start popovers, menus and dialogs at
  `scale(0.95)` (0.9–0.97) combined with opacity 0. From 0 it looks like a cartoon zoom.
- **No bounce on everyday UI.** Dialogs, dropdowns, menus, toasts, tabs and buttons use a crisp
  ease-out with **no overshoot**. Bounce reads as toy-like and slow when you see it 50 times a day.
  Bounce, overshoot and follow-through are allowed only in:
  1. gesture-driven motion that inherits real momentum (fling, drag release, rubber band),
  2. celebratory or rare moments (success, onboarding, empty-state illustrations),
  3. brands that are deliberately playful.
- **Springs** for anything driven by a gesture (drag, fling, swipe). They carry the finger's velocity
  and stay natural when interrupted. In product UI, configure them with **no visible bounce**
  (critically damped: Framer `type: "spring", bounce: 0`, or high damping).
- **Performance**: animate only `transform` and `opacity`. Never animate `width`, `height`, `top` or
  `left`.
- **Accessibility**: respect `prefers-reduced-motion`. Replace movement with a short fade or nothing.

```css
:root {
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in: cubic-bezier(0.7, 0, 0.84, 0);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .01ms !important; transition-duration: .01ms !important; }
}
```

## Techniques

### Staggering: stagger your entries
When a list or a grid of cards appears, don't show everything at once. Animate each item with a small
delay after the previous one, so the eye reads them as a sequence.
- 30–60ms between items. Cap the total: stagger only the first ~6–10 items and show the rest together.
- Use it on first load or when new content arrives, not on every re-render.
```css
.item { animation: fade-up 300ms var(--ease-out) both; animation-delay: calc(var(--i) * 40ms); }
@keyframes fade-up { from { opacity: 0; transform: translateY(8px); } }
```

### Rolling numbers: roll the changing digits
When a number changes (a price, a counter, a balance), animate only the **digits that change**,
rolling them vertically like an odometer, instead of swapping the whole number.
- Use `tabular-nums` so the width doesn't jump.
- Direction carries meaning: going up rolls upward, going down rolls downward.
- Libraries: `@number-flow/react` / `number-flow` (web component).
- **Count-up** variant for KPIs and stats on first view: count from 0 to the value in 600–1000ms with
  ease-out (fast at first, slowing at the end). Do it once, not on every re-render.

### Origin awareness: grow from where the action happened
Popovers, menus, modals and ripples should grow out of the **point that triggered them** (the clicked
button, the tap position), not from the center of the screen.
- Popovers and dropdowns: set `transform-origin` to the side of the trigger (Radix exposes
  `--radix-popover-content-transform-origin`).
- Scale from ~0.95 (not from 0) plus a fade.
```css
.popover { transform-origin: var(--radix-popover-content-transform-origin, top left);
           animation: pop 180ms var(--ease-out); }
@keyframes pop { from { opacity: 0; transform: scale(.95); } }
```

### Shared element transition
When going from a list to a detail view, the element the user tapped (a product image, an avatar, a
card) **travels and transforms** into its position on the new page. The user never loses track of it.
- Web: View Transitions API (`view-transition-name`). In React: Framer Motion `layoutId`.
```css
.card-image  { view-transition-name: product-42; }   /* in the list */
.hero-image  { view-transition-name: product-42; }   /* in the detail page */
```

### Morph: the button becomes the spinner
On submit, the button itself turns into the loading state (it shrinks into a circle with a spinner,
or swaps its label for a spinner while keeping its size), and then into a ✓ on success.
- Feedback stays exactly where the user is looking.
- **Keep the button's width fixed** so the layout doesn't jump.
- Disable it while loading to prevent double submits.

### Exaggeration: exaggerate feedback for key moments
Important moments (payment completed, a like, a goal reached, an error) deserve feedback **bigger than
real life**: a bounce, a pop to 1.2× and back, a shake on error, confetti on a milestone.
- Only for moments that matter. If everything is exaggerated, nothing is.
- Error shake: 3–4 short horizontal oscillations of about 4–8px in ~300ms.

### Anticipation: a small wind-up before the movement
Before a big movement, a tiny opposite movement "charges" it: an element dips 2–4px before flying up,
or a button compresses (scale 0.97) on press before the action fires. It makes motion feel physical
and predictable.
- Subtle in product UI. The obvious, cartoon-style version is for playful or brand moments.
```css
button:active { transform: scale(.97); transition: transform 100ms var(--ease-out); }
```

### Squash and stretch
Objects **stretch** along their direction of movement while moving fast and **squash** on impact,
like a rubber ball. Gives weight and elasticity.
- Use it in playful UI: toggles, drag-and-drop landing, game-like interfaces, mascots. Avoid it in
  serious or data-dense UI.
- Keep it small: 5–15% deformation, and roughly preserve the area (stretch Y ↔ shrink X).

### Follow-through (and overlapping action)
When the main movement stops, **not everything stops at the same instant**: the object overshoots a
little and settles, and its loose parts (children, content, shadows) keep moving a moment longer.
That's how real objects with mass behave.
- Overlapping action: children lag 20–50ms behind their parent. A sheet stops, and its content settles
  just after.
- Overshoot only in the cases allowed by "No bounce on everyday UI" (gestures with momentum and
  celebratory moments). In everyday UI, use the lag between parent and children instead: it adds
  depth without bounce.

### Move in arcs
Natural movements follow **curved paths**, not straight lines (a thrown ball, a hand reaching). When
an element travels a long way across the screen, give it a slight arc.
- Use it for fly-to-cart, an item thrown into a folder, a FAB moving to another position, or a
  shared element covering a large distance.
- Techniques: use different easings for X and Y (e.g. X ease-out and Y ease-in produces a curve),
  CSS `offset-path`, or Framer keyframes with a midpoint.
```css
.fly { animation: fly-x 600ms var(--ease-in-out) forwards, fly-y 600ms var(--ease-in) forwards; }
/* fly-x animates translate on X, fly-y on Y: the different curves make the arc */
```
- Short moves (a few dozen px) stay straight. The arc is only noticeable, and only useful, over
  distance.

### Rubber banding: pull past the end, spring back
Dragging or scrolling past a limit doesn't stop dead. The element follows the finger with increasing
**resistance** and springs back on release. Tells the user "this is the end" without feeling broken.
- Resistance: the displacement grows sub-linearly (e.g. `offset = overscroll * 0.3`, or a logarithmic
  curve).
- Apply it to bottom sheets, drawers, sliders and custom carousels.

### Scroll snap: always land on a whole card
A flicked carousel must always stop with a card perfectly aligned. Never half a card cut off at the
edge.
```css
.carousel { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; }
.carousel > * { scroll-snap-align: start; flex: 0 0 auto; }
```

### Fling: a quick flick should close it
Gesture-dismissed elements (sheets, drawers, toasts, modals, swipeable cards) should decide based on
**velocity, not only distance**. A fast flick closes it even if it barely moved. A slow drag only
closes it past a distance threshold (~30–50% of its size).
- Rule: `if (velocity > ~500px/s || distance > threshold) dismiss() else springBack()`.
- Framer Motion: use `info.velocity` in `onDragEnd`.

### Interruptible motion
Users must be able to **change their mind mid-animation**: close a menu that's still opening, reverse
a swipe, cancel a press by dragging off the button. The animation reverses from its current state
instead of finishing first or jumping.
- CSS transitions are interruptible by default. Keyframe animations are not.
- Never block input while an animation runs.
- Press-and-hold or long actions: releasing or moving away cancels them.

### Pulse to confirm
After an action, the element that changed gives **one short pulse** (a scale to ~1.05 and back, or a
glow or ring that expands and fades) to confirm "done, it was this". Examples: a saved field, a
cart badge that increments, a copied value, a setting that applied.
- One pulse, 300–500ms. Not a loop. Infinite pulses are only for "live" indicators (recording,
  online).
```css
@keyframes confirm { 50% { transform: scale(1.05); } }
.saved { animation: confirm 400ms var(--ease-out); }
/* ring variant */
@keyframes ring { from { box-shadow: 0 0 0 0 rgb(20 184 166 / .5); } to { box-shadow: 0 0 0 10px transparent; } }
```

### Reveal with masks
Instead of a plain fade, content **reveals itself from behind a mask**: text lines rise from behind
an invisible edge, an image is uncovered with a wipe, a section opens like a curtain. Elegant and
"editorial".
- `clip-path: inset()` for wipes, `overflow: hidden` on a wrapper with the text animating
  `translateY(100%) → 0` for line reveals, and `mask-image` with gradients for soft edges.
- Ideal for hero headings, landing sections on scroll, and images. Use it sparingly in app UI.
```css
.line { overflow: hidden; }
.line > span { display: block; animation: rise 600ms var(--ease-out) both; }
@keyframes rise { from { transform: translateY(100%); } }

.img-reveal { animation: wipe 700ms var(--ease-in-out) both; }
@keyframes wipe { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
```

### Stage the focus (staging)
When something needs full attention (a modal, an expanded card, an onboarding step, a picker),
**push everything else into the background**: dim it, blur it, or scale it down slightly. Only one
thing is "on stage" at a time.
- Backdrop: `rgba(0,0,0,.4–.6)` plus optional `backdrop-filter: blur(4–8px)`.
- iOS-style variant: the page behind scales to ~0.95 when a sheet opens.
- Onboarding tours: a spotlight cut-out on the target element, with everything else dimmed.

### Fly-to-target (counters change blindness)
See `ux-principles.md` → Change blindness. When something is added somewhere else on screen (cart,
favorites, a folder), animate a copy flying to its destination and give the target a small bump.

## Component micro-interactions

The same design and the same layout feel far more polished with these. None of them change how
the UI looks when it's standing still.

### Button press
Press: `scale(.97)` on `:active` in ~100ms. Release: return with a crisp ease-out, no bounce. See
Anticipation above. Optional on desktop: a hover that lightens the background. No big jumps or lifts.

### Tab indicator: the active marker slides
The underline or pill marking the active tab (or segmented control option) **slides and resizes**
to the new tab instead of disappearing from one and appearing on the other.
- 200–300ms, ease-in-out or a spring.
- Framer Motion: render the indicator inside the active tab with the same `layoutId` and it slides
  by itself. Without libraries: measure the active tab's `offsetLeft` and `offsetWidth` and animate
  `transform: translateX()` plus `scaleX()` (or `width`, which is acceptable here).

### Expanding cards
A card **expands in place** into its detail view (it grows into a modal or a full section) instead
of opening a separate modal from nowhere. Closing it shrinks it back exactly into its slot.
- It's the same idea as a shared element transition, within one page: Framer `layoutId` on the card
  and on the expanded view.
- Dim or fade the rest of the content behind it. Close with Esc, a click outside, or a swipe down on
  mobile.

### Expanding buttons
A button **expands into what it opens**: a search icon stretches into the search field, a "+"
becomes a menu, a floating "Feedback" button grows into the form. The container morphs and the
content fades in once it has room.
- Same tools as expanding cards (`layout` / `layoutId`). Fade the inner content in *after* the
  container has grown (delay ~100ms) so the text doesn't squash.

### Icon morphing
When an icon changes state (☰→✕, play→pause, copy→✓, 🤍→❤️), it **transforms** into the new icon
instead of swapping abruptly.
- Easy version, which works for any icon pair: crossfade with `scale(.5)` plus `blur(4px)` +
  `opacity: 0` on the outgoing icon and the reverse on the incoming one, in 150–200ms.
- Advanced version: morph the SVG paths (hamburger lines rotating into an X).
- Copy→✓: show the check for ~1.5–2s, then go back.

### Slide direction: motion follows navigation
The direction of the transition matches the direction of navigation. Going "forward" (next step,
next month, a tab to the right), the new content enters **from the right**. Going "back", it enters
**from the left**. Up and down for vertical hierarchies.
- Keep the previous index to compute the direction (`dir = newIndex > oldIndex ? 1 : -1`) and use it
  in both the exit and the entry (Framer: the `custom` prop on `AnimatePresence`).
- Short distances (20–40px plus a fade) are better than full-width slides inside components.

### Animated sorting / reordering
When a list is sorted, filtered or reordered, items **move to their new position** instead of
jumping. Items that enter fade in, items that leave fade out and collapse.
- Technique: FLIP. Easiest: `@formkit/auto-animate` (one line on the parent) or Framer `layout` on
  each item.
- 200–300ms. With very long lists (>100 visible items), skip it.

### Drag and drop
- **Lift** the dragged item: `scale(1.02–1.05)`, a larger shadow, and optionally a slight tilt (1–2°).
- **The others make room** with animation while you drag over them. Show a placeholder or gap where
  it will land.
- **Drop** settles into place with a spring (it inherits the release velocity; keep overshoot
  minimal), never teleporting.
- Libraries: `dnd-kit`, `@hello-pangea/dnd`, Framer Motion `Reorder`, Angular CDK `DragDrop`. Keep it
  keyboard accessible (dnd-kit supports it).
- **Hand-rolled? These are the bugs that make it feel broken** (card "lets go" or freezes mid-air):
  - **Never move the dragged element in the DOM** while dragging: removing and re-inserting it drops
    its pointer capture. Move the *siblings* around it instead (`insertBefore(prev, item.nextSibling)`).
  - Listen for `pointermove`/`pointerup`/`pointercancel` on `window`, not on the handle, so the drag
    survives the pointer leaving the item. Filter by `pointerId`.
  - Decide swaps with **layout positions** (`offsetTop`), not `getBoundingClientRect()`: siblings that
    are mid-animation report a moving position and cause double swaps and jitter.
  - **Loop** the swap check: a fast move can pass several items in one frame.
  - When a sibling moves again mid-animation, read where it *visually* is, cancel its animation, then
    animate from there (interruptible FLIP).
  - Clamp to the list with a rubber band (≈20% of the overshoot), disable text selection during the
    drag, and announce the new position in an `aria-live` region.

### Interruptible animations
See Interruptible motion above. It matters most in toggles, menus, tabs and anything users click
fast or repeatedly.

### Animated undo
For deletions and destructive actions, **prefer undo over a confirm dialog**:
1. The item leaves with animation (fade plus height collapse, so the list closes the gap smoothly).
2. A toast appears: "Item deleted · Undo", for ~5–8s.
3. On Undo, the item **animates back into its original position** (the gap reopens, the item fades
   in). It doesn't just reappear.
- Actually delete only after the toast expires (or soft-delete on the backend).
- Animating height: use the `grid-template-rows: 0fr → 1fr` trick or a layout animation. This is
  the acceptable exception to "only transform/opacity".
- **Exception**: use a confirmation dialog only when the action **can't be undone** (deleting an
  account, a permanent purge, sending money). See Dialog in the screen transitions below.

### Magnetic buttons
On desktop, a button is slightly **attracted toward the cursor** when the cursor is near or over it,
and springs back when the cursor leaves.
- Translate by ~20–30% of the cursor's distance from the button's center, capped at ~6–10px. The
  inner label can move a bit more than the background for depth.
- Only for a few hero CTAs or icon buttons in landing pages and portfolios. Never in dense app UI or
  forms. Only with `@media (pointer: fine)`.

### Mouse spotlight
A soft **radial glow follows the cursor** over a card, a grid of cards or a border, as if a
flashlight were pointed at the surface.
- Subtle: 5–10% white on dark UI. Works best on dark backgrounds and in feature grids on landings.
- Desktop only (`pointer: fine`). Decorative, so it never carries information.
```js
card.addEventListener('pointermove', e => {
  const r = card.getBoundingClientRect();
  card.style.setProperty('--x', `${e.clientX - r.left}px`);
  card.style.setProperty('--y', `${e.clientY - r.top}px`);
});
```
```css
.card { background:
  radial-gradient(300px circle at var(--x) var(--y), rgba(255,255,255,.06), transparent 60%),
  var(--surface); }
```

## Screen transitions: vocabulary and when to use each

Each way of changing screens has a name and a meaning. **Choose it by the relationship between the
two screens**, not by taste. When asking for one (or deciding), use its name.

| # | Name | Use it when | How it moves |
|---|---|---|---|
| 1 | **Push** | Going deeper in a hierarchy: list → detail | Enters from the right; back reverses |
| 2 | **Modal / sheet** | A temporary task outside the flow: create, edit, compose | Rises from the bottom; closes downward |
| 3 | **Crossfade** | Peer screens with no spatial relationship (bottom nav sections) | One fades into the other |
| 4 | **Tab change** | Switching between sibling views of the same level | The indicator slides; content slides in the tab's direction |
| 5 | **Shared element** | The same object in two screens (photo → detail) | The element travels and transforms |
| 6 | **Zoom from icon** | Opening something from its icon or card | The screen grows from the tapped element and shrinks back into it |
| 7 | **Side drawer** | Secondary navigation and settings | Slides in from the edge it's anchored to (usually left) |
| 8 | **Card flip** | The front and back of the same thing (answer, explanation, details) | Rotates 180° on Y |
| 9 | **Page through** | Linear sets of pages: onboarding, gallery, presentation | Horizontal swipe with snap and dots showing the position |
| 10 | **Step by step** | Splitting a long process (sign-up, checkout) into steps | Forward from the right, back from the left, with visible progress |
| 11 | **Expanding search** | Search on demand without taking up space | The search icon stretches into the field |
| 12 | **Dialog** | Confirming an irreversible decision | Centered, over a dimmed backdrop |
| 13 | **Reorder** | The user orders a list | Long-press, the item lifts, the others make room |
| 14 | **Swipe to delete** | Quick actions on list rows (mobile) | Swiping the row left reveals the action |
| 15 | **Split view** | List + detail on wide screens | List on the left, detail on the right, without leaving the screen |
| 16 | **Shrinking header** | Long scrolling screens with a big title | The header collapses into a compact bar on scroll |

### Specs for each one
Several are already detailed above; only the new specs are listed here.

1. **Push**: new screen `translateX(100%) → 0`, ~300ms ease-out; the previous one moves ~30% to the
   left and dims slightly. Back does the reverse. On mobile, swiping from the left edge goes back.
   Follows Slide direction.
2. **Modal / sheet**: rises from the bottom (`translateY(100%) → 0`, ~300ms) with a dimmed backdrop
   (see Stage the focus). Closes by swiping down (see Fling), with Esc, or by tapping the backdrop.
   On desktop, a centered dialog with fade + `scale(.95) → 1` instead.
3. **Crossfade**: 150–250ms. If the two layouts are very different, use *fade through* (the old one
   fades out fully, then the new one fades in) to avoid a messy overlap.
4. **Tab change**: see Tab indicator and Slide direction.
5. **Shared element**: see Shared element transition.
6. **Zoom from icon**: see Origin awareness and Expanding cards. Closing must shrink back into the
   same element.
7. **Side drawer**: width ~80% of the screen, at most ~320px; dimmed backdrop; closes by swiping
   toward its edge, with Esc or by tapping the backdrop. Prefer visible navigation (tabs, bottom nav)
   for main sections: the drawer hides things.
8. **Card flip**: `perspective: 1000px` on the parent, `transform: rotateY(180deg)` on the card,
   `backface-visibility: hidden` on both faces, ~500ms ease-in-out. A rare, playful resource
   (flashcards, games, "tap to see the answer"). With reduced motion, crossfade instead. Both faces
   must be reachable by keyboard and screen readers.
9. **Page through**: Scroll snap plus a dots indicator (the active dot wider or highlighted, and dots
   tappable). Dots only for ≤5–7 pages; beyond that, use "3 / 12".
10. **Step by step**: ~3–5 steps; show progress ("Step 2 of 3" + bar); keep the data when going back;
    the primary button always in the same place; transitions follow Slide direction.
11. **Expanding search**: see Expanding buttons. Focus the input automatically when it opens; Esc
    closes it.
12. **Dialog**: only for irreversible or high-stakes actions. Everything reversible uses Animated
    undo instead. A title that states the action ("Delete project?"), a sentence on the consequence,
    **specific button labels** ("Delete project" / "Cancel", never "OK" / "Yes"), destructive button
    in red, focus on Cancel by default.
13. **Reorder**: see Drag and drop. On touch, start the drag with a long-press (~300–500ms) or with a
    visible drag handle, so it doesn't conflict with scrolling.
14. **Swipe to delete**: swiping left reveals a red "Delete" action. A full swipe or a fling deletes
    directly, followed by an undo toast. **Always offer an alternative without gestures** (a "⋯" menu
    or a button): gestures are invisible and not accessible to everyone.
15. **Split view**: from ~768–1024px wide. List on the left (~280–360px), detail on the right; the
    selected item highlighted in the list. On mobile, the same flow becomes a Push.
16. **Shrinking header**: a large title (~31px) collapses into a compact bar (~17–20px, ~48–56px
    tall) on scroll, sticky at the top. Implement with scroll-driven animations
    (`animation-timeline: scroll()`) or an IntersectionObserver on the large title. A variant: hide
    the bar on scroll down and show it again on scroll up.
