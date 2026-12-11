# Motion & Interaction

Motion should explain **what happened, where things came from, and where they went**. If an
animation doesn't answer one of those, cut it.

The easing curves, keyframes (`animate-*`) and the reduced-motion reset used below are defined in
`assets/theme.css`.

## Baseline defaults
- **Durations**: micro-feedback (hover, press, toggle) 100–200ms (`duration-100` to `duration-200`) ·
  **dropdowns, popovers and tooltips at most 250ms** · large surfaces (modals, sheets, page
  transitions) 250–400ms (`duration-300`). Anything over 500ms feels slow. Menus that people open
  dozens of times a day should feel instant.
- **Exits are shorter than entrances**: about 60–75% of the entry duration (enter 250ms → exit
  150–180ms). Once the user has decided to close something, they don't want to watch it leave.
  With state variants that's `duration-150 data-open:duration-250` (the open state's duration is
  used when opening, the base one when closing).
- **Easing by intent** (the theme replaces Tailwind's curves with these):
  - *Entering*: `ease-out` (fast start, soft landing).
  - *Exiting*: `ease-in` (soft start, accelerating away).
  - *Moving something already on screen from A to B*: **`ease-in-out`** (it accelerates, then
    decelerates, like a real object).
  - Never `ease-linear` for UI movement (only for spinners and progress).
- **Never scale from 0.** Things don't appear out of nothing. Start popovers, menus and dialogs at
  `scale-95` (0.9–0.97) combined with `opacity-0`. From `scale-0` it looks like a cartoon zoom.
- **No bounce on everyday UI.** Dialogs, dropdowns, menus, toasts, tabs and buttons use a crisp
  ease-out with **no overshoot**. Bounce reads as toy-like and slow when you see it 50 times a day.
  `animate-bounce` is never for UI. Bounce, overshoot and follow-through are allowed only in:
  1. gesture-driven motion that inherits real momentum (fling, drag release, rubber band),
  2. celebratory or rare moments (success, onboarding, empty-state illustrations),
  3. brands that are deliberately playful.
- **Springs** for anything driven by a gesture (drag, fling, swipe). They carry the finger's velocity
  and stay natural when interrupted. In product UI, configure them with **no visible bounce**
  (critically damped: Framer `type: "spring", bounce: 0`, or high damping).
- **Performance**: animate only `transform` and `opacity`. Never animate `width`, `height`, `top` or
  `left`. In Tailwind: `transition` (v4's default list covers color, opacity, transform, translate,
  scale and rotate) or `transition-transform` / `transition-opacity`. **Never `transition-all`**.
- **Accessibility**: respect `prefers-reduced-motion`. The theme makes all motion near-instant
  globally; for finer control use `motion-safe:` (only animate when allowed) and `motion-reduce:`
  (replace movement with a fade or nothing).

```css
/* in assets/theme.css */
@theme {
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in: cubic-bezier(0.7, 0, 0.84, 0);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  --default-transition-timing-function: var(--ease-out);
}
```

**Enter and exit without JavaScript** (popover API, `<dialog>`, `<details>`): `starting:` defines
the "from" state of the entry (`@starting-style`), and `transition-discrete` lets `display` animate,
so the exit plays too.
```html
<button popovertarget="menu">Options</button>
<div id="menu" popover
     class="origin-top rounded-xl border bg-surface p-1 shadow-popover
            scale-95 opacity-0 transition transition-discrete duration-120 ease-in
            open:scale-100 open:opacity-100 open:duration-180 open:ease-out
            starting:open:scale-95 starting:open:opacity-0">…</div>
```

## Techniques

### Staggering: stagger your entries
When a list or a grid of cards appears, don't show everything at once. Animate each item with a small
delay after the previous one, so the eye reads them as a sequence.
- 30–60ms between items. Cap the total: stagger only the first ~6–10 items and show the rest together
  (the theme's `stagger` utility caps at 8).
- Use it on first load or when new content arrives, not on every re-render.
```html
<ul class="flex flex-col gap-2">
  <li class="animate-fade-up stagger" style="--i: 0">…</li>
  <li class="animate-fade-up stagger" style="--i: 1">…</li>
  <li class="animate-fade-up stagger" style="--i: 2">…</li>
</ul>
<!-- Angular: [style.--i]="$index" · React: style={{ '--i': i }} -->
```

### Rolling numbers: roll the changing digits
When a number changes (a price, a counter, a balance), animate only the **digits that change**,
rolling them vertically like an odometer, instead of swapping the whole number.
- Use `tabular-nums` so the width doesn't jump.
- Direction carries meaning: going up rolls upward, going down rolls downward.
- Libraries: `@number-flow/react` / `number-flow` (web component); style it with Tailwind classes
  on the element (`class="text-2xl tabular-nums"`).
- **Count-up** variant for KPIs and stats on first view: count from 0 to the value in 600–1000ms with
  ease-out (fast at first, slowing at the end). Do it once, not on every re-render.

### Origin awareness: grow from where the action happened
Popovers, menus, modals and ripples should grow out of the **point that triggered them** (the clicked
button, the tap position), not from the center of the screen.
- Popovers and dropdowns: the transform origin on the side of the trigger. Radix exposes it as a
  variable: `origin-(--radix-popover-content-transform-origin)`. Without a library: `origin-top-left`,
  `origin-top`, `origin-bottom-right` depending on where it opens.
- Scale from ~0.95 (not from 0) plus a fade.
```html
<div class="origin-(--radix-popover-content-transform-origin)
            data-[state=open]:animate-pop-in data-[state=closed]:animate-pop-out">…</div>
```

### Shared element transition
When going from a list to a detail view, the element the user tapped (a product image, an avatar, a
card) **travels and transforms** into its position on the new page. The user never loses track of it.
- Web: View Transitions API. In React: Framer Motion `layoutId`. Angular router:
  `withViewTransitions()`.
```html
<img class="[view-transition-name:product-42]" …>   <!-- in the list -->
<img class="[view-transition-name:product-42]" …>   <!-- in the detail page -->
<!-- dynamic name: style="view-transition-name: product-{{ id }}" -->
```

### Morph: the button becomes the spinner
On submit, the button itself turns into the loading state (it shrinks into a circle with a spinner,
or swaps its label for a spinner while keeping its size), and then into a ✓ on success.
- Feedback stays exactly where the user is looking.
- **Keep the button's width fixed** so the layout doesn't jump: keep the label in place with
  `invisible` and lay the spinner over it (see `forms.md` → Buttons in forms).
- Disable it while loading to prevent double submits.
```html
<button data-state="loading" class="group focus-ring relative h-10 rounded-lg bg-accent px-4 text-button font-medium text-on-accent">
  <span class="transition group-data-[state=loading]:scale-95 group-data-[state=loading]:opacity-0
               group-data-[state=done]:opacity-0">Pay $49</span>
  <SpinnerIcon class="absolute inset-0 m-auto size-4 animate-spin opacity-0 transition
                      group-data-[state=loading]:opacity-100" />
  <CheckIcon class="absolute inset-0 m-auto size-4 scale-50 opacity-0 transition
                    group-data-[state=done]:scale-100 group-data-[state=done]:opacity-100" />
</button>
```

### Exaggeration: exaggerate feedback for key moments
Important moments (payment completed, a like, a goal reached, an error) deserve feedback **bigger than
real life**: a bounce, a pop to 1.2× and back, a shake on error, confetti on a milestone.
- Only for moments that matter. If everything is exaggerated, nothing is.
- Error shake: 3–4 short horizontal oscillations of about 4–8px in ~300ms: `animate-shake` (add the
  class on the failed submit, remove it on `animationend`).

### Anticipation: a small wind-up before the movement
Before a big movement, a tiny opposite movement "charges" it: an element dips 2–4px before flying up,
or a button compresses on press before the action fires. It makes motion feel physical and
predictable.
- Subtle in product UI. The obvious, cartoon-style version is for playful or brand moments.
```html
<button class="transition duration-100 active:scale-97">…</button>
```

### Squash and stretch
Objects **stretch** along their direction of movement while moving fast and **squash** on impact,
like a rubber ball. Gives weight and elasticity.
- Use it in playful UI: toggles, drag-and-drop landing, game-like interfaces, mascots. Avoid it in
  serious or data-dense UI.
- Keep it small: 5–15% deformation, and roughly preserve the area (stretch Y ↔ shrink X):
  e.g. a toggle knob `active:scale-x-110 active:scale-y-90`.

### Follow-through (and overlapping action)
When the main movement stops, **not everything stops at the same instant**: the object overshoots a
little and settles, and its loose parts (children, content, shadows) keep moving a moment longer.
That's how real objects with mass behave.
- Overlapping action: children lag 20–50ms behind their parent. A sheet stops, and its content
  settles just after (`delay-30` on the content's transition, or a `stagger`).
- Overshoot only in the cases allowed by "No bounce on everyday UI" (gestures with momentum and
  celebratory moments). In everyday UI, use the lag between parent and children instead: it adds
  depth without bounce.

### Move in arcs
Natural movements follow **curved paths**, not straight lines (a thrown ball, a hand reaching). When
an element travels a long way across the screen, give it a slight arc.
- Use it for fly-to-cart, an item thrown into a folder, a FAB moving to another position, or a
  shared element covering a large distance.
- Techniques: use different easings for X and Y (e.g. X ease-out and Y ease-in produces a curve),
  CSS `offset-path`, or Framer keyframes with a midpoint. Keyframes like these live in CSS (add them
  to the theme as one `--animate-fly` with two animations):
```css
@theme {
  --animate-fly: fly-x 600ms var(--ease-in-out) forwards, fly-y 600ms var(--ease-in) forwards;
  @keyframes fly-x { to { translate: var(--dx) 0; } }
  @keyframes fly-y { to { transform: translateY(var(--dy)); } }  /* different property: they combine */
}
```
```html
<div class="animate-fly" style="--dx: 320px; --dy: -180px">…</div>
```
- Short moves (a few dozen px) stay straight. The arc is only noticeable, and only useful, over
  distance.

### Rubber banding: pull past the end, spring back
Dragging or scrolling past a limit doesn't stop dead. The element follows the finger with increasing
**resistance** and springs back on release. Tells the user "this is the end" without feeling broken.
- Resistance: the displacement grows sub-linearly (e.g. `offset = overscroll * 0.3`, or a logarithmic
  curve).
- Apply it to bottom sheets, drawers, sliders and custom carousels. Native scroll containers already
  do it on iOS; don't kill it with `overscroll-none` unless a parent scroll would hijack the gesture
  (then `overscroll-contain`).

### Scroll snap: always land on a whole card
A flicked carousel must always stop with a card perfectly aligned. Never half a card cut off at the
edge.
```html
<div class="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-6 px-6 [scrollbar-width:none]">
  <article class="w-72 shrink-0 snap-start">…</article>
  <article class="w-72 shrink-0 snap-start">…</article>
</div>
```

### Fling: a quick flick should close it
Gesture-dismissed elements (sheets, drawers, toasts, modals, swipeable cards) should decide based on
**velocity, not only distance**. A fast flick closes it even if it barely moved. A slow drag only
closes it past a distance threshold (~30–50% of its size).
- Rule: `if (velocity > ~500px/s || distance > threshold) dismiss() else springBack()`.
- Framer Motion: use `info.velocity` in `onDragEnd`. While dragging, turn off the CSS transition
  (`transition-none` while `data-dragging`) so the element follows the finger 1:1.

### Interruptible motion
Users must be able to **change their mind mid-animation**: close a menu that's still opening, reverse
a swipe, cancel a press by dragging off the button. The animation reverses from its current state
instead of finishing first or jumping.
- CSS transitions are interruptible by default; keyframe animations (`animate-*`) are not. For
  things users toggle fast (menus, toggles, tabs), prefer `transition` + state variants
  (`data-open:opacity-100`) over `animate-*`.
- Never block input while an animation runs.
- Press-and-hold or long actions: releasing or moving away cancels them.

### Pulse to confirm
After an action, the element that changed gives **one short pulse** (a scale to ~1.05 and back, or a
glow or ring that expands and fades) to confirm "done, it was this". Examples: a saved field, a
cart badge that increments, a copied value, a setting that applied.
- One pulse, 300–500ms: `animate-confirm` (scale) or `animate-ring` (accent ring). Not a loop.
  Infinite pulses (`animate-ping`, `animate-pulse`) are only for "live" indicators (recording,
  online) and skeletons.
```html
<!-- add the class when the value is saved; remove it on animationend -->
<span class="rounded-full bg-accent px-2 text-sm text-on-accent tabular-nums animate-confirm">3</span>

<!-- live indicator: the only place for an infinite pulse -->
<span class="relative flex size-2">
  <span class="absolute inline-flex size-full animate-ping rounded-full bg-danger opacity-75"></span>
  <span class="relative inline-flex size-2 rounded-full bg-danger"></span>
</span>
```

### Reveal with masks
Instead of a plain fade, content **reveals itself from behind a mask**: text lines rise from behind
an invisible edge, an image is uncovered with a wipe, a section opens like a curtain. Elegant and
"editorial".
- `overflow-hidden` on a wrapper with the text animating `translateY(100%) → 0` (`animate-rise`)
  for line reveals, `clip-path: inset()` for wipes (`animate-wipe`), and mask gradients for soft
  edges (`mask-b-from-60%`, v4.1+).
- Ideal for hero headings, landing sections on scroll, and images. Use it sparingly in app UI.
```html
<h1 class="text-display">
  <span class="block overflow-hidden"><span class="block animate-rise">Design that</span></span>
  <span class="block overflow-hidden"><span class="block animate-rise stagger" style="--i: 2">feels inevitable</span></span>
</h1>
<img class="animate-wipe rounded-2xl" src="…" alt="…" />
<div class="mask-b-from-60%">…long content that fades out at the bottom…</div>
```

### Stage the focus (staging)
When something needs full attention (a modal, an expanded card, an onboarding step, a picker),
**push everything else into the background**: dim it, blur it, or scale it down slightly. Only one
thing is "on stage" at a time.
- Backdrop: black at 40–60% plus an optional 4–8px blur:
  `backdrop:bg-black/50 backdrop:backdrop-blur-xs` on a `<dialog>`, or a `fixed inset-0 bg-black/50`
  overlay.
- iOS-style variant: the page behind scales to ~0.95 when a sheet opens
  (`transition duration-300 data-sheet-open:scale-95 data-sheet-open:rounded-2xl` on the page
  wrapper).
- Onboarding tours: a spotlight cut-out on the target element, with everything else dimmed
  (`shadow-[0_0_0_9999px_rgb(0_0_0/.5)]` on a box over the target is the cheapest cut-out).

### Fly-to-target (counters change blindness)
See `ux-principles.md` → Change blindness. When something is added somewhere else on screen (cart,
favorites, a folder), animate a copy flying to its destination (Move in arcs) and give the target a
small bump (`animate-confirm`).

## Component micro-interactions

The same design and the same layout feel far more polished with these. None of them change how
the UI looks when it's standing still.

### Button press
Press: `active:scale-97` in ~100ms. Release: return with a crisp ease-out, no bounce. See
Anticipation above. Optional on desktop: a hover that lightens the background
(`pointer-fine:hover:bg-accent-hover`). No big jumps or lifts (`hover:-translate-y-1 hover:shadow-xl`
on every card is an AI tell).

### Tab indicator: the active marker slides
The underline or pill marking the active tab (or segmented control option) **slides and resizes**
to the new tab instead of disappearing from one and appearing on the other.
- 200–300ms, ease-in-out or a spring.
- Framer Motion: render the indicator inside the active tab with the same `layoutId` and it slides
  by itself. Without libraries: measure the active tab's `offsetLeft` and `offsetWidth` and set them
  as variables; Tailwind animates them.
```html
<div role="tablist" class="relative inline-flex rounded-xl bg-subtle p-1">
  <!-- indicator: positioned from JS via --x and --w -->
  <span aria-hidden="true"
        class="absolute inset-y-1 left-0 w-(--w) translate-x-(--x) rounded-lg bg-canvas shadow-xs
               transition-[translate,width] duration-250 ease-in-out"></span>
  <button role="tab" aria-selected="true" class="relative z-10 h-8 rounded-lg px-3 text-button font-medium">Overview</button>
  <button role="tab" aria-selected="false" class="relative z-10 h-8 rounded-lg px-3 text-button text-muted">Activity</button>
</div>
```
```js
const move = (tab) => {
  indicator.style.setProperty('--x', `${tab.offsetLeft}px`);
  indicator.style.setProperty('--w', `${tab.offsetWidth}px`);
};
```

### Expanding cards
A card **expands in place** into its detail view (it grows into a modal or a full section) instead
of opening a separate modal from nowhere. Closing it shrinks it back exactly into its slot.
- It's the same idea as a shared element transition, within one page: Framer `layoutId` on the card
  and on the expanded view, or the View Transitions API (`document.startViewTransition` +
  `[view-transition-name:card-42]` on both).
- Dim or fade the rest of the content behind it. Close with Esc, a click outside, or a swipe down on
  mobile.

### Expanding buttons
A button **expands into what it opens**: a search icon stretches into the search field, a "+"
becomes a menu, a floating "Feedback" button grows into the form. The container morphs and the
content fades in once it has room.
- Same tools as expanding cards (`layout` / `layoutId`). Fade the inner content in *after* the
  container has grown (`delay-100` on the content) so the text doesn't squash.
- CSS-only version for an expanding search (animating width is acceptable here, it's one element):
```html
<div data-open class="group flex h-10 w-10 items-center overflow-hidden rounded-full bg-subtle
                      transition-[width] duration-250 ease-in-out data-open:w-64
                      focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent">
  <SearchIcon class="mx-3 size-4 shrink-0 text-muted" />
  <input class="w-full bg-transparent opacity-0 transition-opacity delay-100 outline-hidden
                group-data-open:opacity-100" placeholder="Search" />
</div>
```

### Icon morphing
When an icon changes state (☰→✕, play→pause, copy→✓, 🤍→❤️), it **transforms** into the new icon
instead of swapping abruptly.
- Easy version, which works for any icon pair: crossfade with `scale-50` plus `blur-xs` +
  `opacity-0` on the outgoing icon and the reverse on the incoming one, in 150–200ms. Stack both in
  one grid cell:
```html
<button data-copied class="group grid size-8 place-items-center rounded-md hover:bg-subtle
                           *:col-start-1 *:row-start-1 *:transition *:duration-200" aria-label="Copy">
  <CopyIcon  class="size-4 group-data-copied:scale-50 group-data-copied:opacity-0 group-data-copied:blur-xs" />
  <CheckIcon class="size-4 scale-50 opacity-0 blur-xs text-success
                    group-data-copied:scale-100 group-data-copied:opacity-100 group-data-copied:blur-none" />
</button>
```
- Advanced version: morph the SVG paths (hamburger lines rotating into an X: two `<span>` bars with
  `transition` and `group-aria-expanded:rotate-45 group-aria-expanded:translate-y-…`).
- Copy→✓: show the check for ~1.5–2s, then go back.

### Slide direction: motion follows navigation
The direction of the transition matches the direction of navigation. Going "forward" (next step,
next month, a tab to the right), the new content enters **from the right**. Going "back", it enters
**from the left**. Up and down for vertical hierarchies.
- Keep the previous index to compute the direction (`dir = newIndex > oldIndex ? 1 : -1`) and use it
  in both the exit and the entry (Framer: the `custom` prop on `AnimatePresence`). In CSS, pass it
  as a variable: `style="--dir: 1"` and a keyframe that starts at
  `translate: calc(var(--dir) * 24px) 0`.
- Short distances (20–40px plus a fade) are better than full-width slides inside components.

### Animated sorting / reordering
When a list is sorted, filtered or reordered, items **move to their new position** instead of
jumping. Items that enter fade in, items that leave fade out and collapse.
- Technique: FLIP. Easiest: `@formkit/auto-animate` (one line on the parent) or Framer `layout` on
  each item. Angular: `@formkit/auto-animate` works too, or Angular animations.
- 200–300ms. With very long lists (>100 visible items), skip it.

### Drag and drop
- **Lift** the dragged item: `scale-102`–`scale-105`, a larger shadow (`shadow-xl`), and optionally a
  slight tilt (`rotate-1`): `data-dragging:scale-103 data-dragging:shadow-xl data-dragging:rotate-1`.
- **The others make room** with animation while you drag over them. Show a placeholder or gap where
  it will land (`border-2 border-dashed border-divider rounded-xl`).
- **Drop** settles into place with a spring (it inherits the release velocity; keep overshoot
  minimal), never teleporting.
- Libraries: `dnd-kit`, `@hello-pangea/dnd`, Framer Motion `Reorder`, Angular CDK `DragDrop` (style
  its `.cdk-drag-preview`, `.cdk-drag-placeholder` and `.cdk-drag-animating` with `@apply` or
  plain CSS, since you don't own that markup). Keep it keyboard accessible (dnd-kit supports it).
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
    drag (`select-none` on the list), use `touch-none` on the handle, and announce the new position
    in an `aria-live` region.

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
```html
<li data-removed class="grid grid-rows-[1fr] opacity-100 transition-all duration-200 ease-in-out
                        data-removed:grid-rows-[0fr] data-removed:opacity-0">
  <div class="min-h-0 overflow-hidden">…row content…</div>
</li>

<div role="status" class="fixed bottom-6 left-1/2 flex -translate-x-1/2 animate-fade-up items-center gap-4
                          rounded-xl bg-fg py-2 pr-2 pl-4 text-sm text-canvas shadow-popover">
  Project deleted
  <button class="h-8 rounded-lg px-3 font-medium text-canvas hover:bg-canvas/10">Undo</button>
</div>
```
(`transition-all` is acceptable here only because the element has nothing else transitioning.)
- **Exception**: use a confirmation dialog only when the action **can't be undone** (deleting an
  account, a permanent purge, sending money). See Dialog in the screen transitions below.

### Magnetic buttons
On desktop, a button is slightly **attracted toward the cursor** when the cursor is near or over it,
and springs back when the cursor leaves.
- Translate by ~20–30% of the cursor's distance from the button's center, capped at ~6–10px. The
  inner label can move a bit more than the background for depth.
- Only for a few hero CTAs or icon buttons in landing pages and portfolios. Never in dense app UI or
  forms. Only with a mouse (`pointer-fine:`).
```html
<button class="translate-x-(--mx) translate-y-(--my) transition-transform duration-200 ease-out
               pointer-coarse:translate-none">Get started</button>
```
```js
btn.addEventListener('pointermove', (e) => {
  const r = btn.getBoundingClientRect();
  const clamp = (v) => Math.max(-8, Math.min(8, v));
  btn.style.setProperty('--mx', `${clamp((e.clientX - r.left - r.width / 2) * 0.25)}px`);
  btn.style.setProperty('--my', `${clamp((e.clientY - r.top - r.height / 2) * 0.25)}px`);
});
btn.addEventListener('pointerleave', () => { btn.style.setProperty('--mx', '0px'); btn.style.setProperty('--my', '0px'); });
```

### Mouse spotlight
A soft **radial glow follows the cursor** over a card, a grid of cards or a border, as if a
flashlight were pointed at the surface.
- Subtle: 5–10% white on dark UI. Works best on dark backgrounds and in feature grids on landings.
- Desktop only (`pointer-fine:`). Decorative, so it never carries information.
```js
card.addEventListener('pointermove', (e) => {
  const r = card.getBoundingClientRect();
  card.style.setProperty('--x', `${e.clientX - r.left}px`);
  card.style.setProperty('--y', `${e.clientY - r.top}px`);
});
```
```html
<div class="relative overflow-hidden rounded-2xl border bg-surface p-6
            before:pointer-events-none before:absolute before:inset-0 before:opacity-0 before:transition-opacity
            before:bg-[radial-gradient(300px_circle_at_var(--x)_var(--y),rgb(255_255_255/.06),transparent_60%)]
            pointer-fine:hover:before:opacity-100">…</div>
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

1. **Push**: new screen `translate-x-full → translate-x-0`, ~300ms ease-out; the previous one moves
   ~30% to the left (`-translate-x-1/3`) and dims slightly. Back does the reverse. On mobile,
   swiping from the left edge goes back. Follows Slide direction. On the web, the View Transitions
   API with `::view-transition-old(root)` / `::view-transition-new(root)` keyframes in CSS.
2. **Modal / sheet**: rises from the bottom (`translate-y-full → translate-y-0`, ~300ms) with a
   dimmed backdrop (see Stage the focus). Closes by swiping down (see Fling), with Esc, or by tapping
   the backdrop. On desktop, a centered dialog with fade + `scale-95 → scale-100` instead.
```html
<!-- mobile bottom sheet; on desktop use the centered Dialog pattern (#12) -->
<dialog class="mt-auto mb-0 w-full max-w-none rounded-t-2xl bg-surface p-6
               translate-y-full transition transition-discrete duration-200 ease-in
               open:translate-y-0 open:duration-300 open:ease-out starting:open:translate-y-full
               backdrop:bg-black/0 backdrop:transition backdrop:duration-300
               open:backdrop:bg-black/50 starting:open:backdrop:bg-black/0">…</dialog>
```
3. **Crossfade**: 150–250ms. If the two layouts are very different, use *fade through* (the old one
   fades out fully, then the new one fades in) to avoid a messy overlap.
4. **Tab change**: see Tab indicator and Slide direction.
5. **Shared element**: see Shared element transition.
6. **Zoom from icon**: see Origin awareness and Expanding cards. Closing must shrink back into the
   same element.
7. **Side drawer**: width ~80% of the screen, at most ~320px (`w-4/5 max-w-80`); dimmed backdrop;
   closes by swiping toward its edge, with Esc or by tapping the backdrop. Prefer visible navigation
   (tabs, bottom nav) for main sections: the drawer hides things.
```html
<aside data-open class="fixed inset-y-0 left-0 w-4/5 max-w-80 -translate-x-full bg-surface
                        transition duration-200 ease-in data-open:translate-x-0 data-open:duration-300
                        data-open:ease-out">…</aside>
```
8. **Card flip**: `perspective-[1000px]` on the parent, `rotate-y-180` on the card with
   `transform-3d`, `backface-hidden` on both faces, ~500ms ease-in-out. A rare, playful resource
   (flashcards, games, "tap to see the answer"). With reduced motion, crossfade instead. Both faces
   must be reachable by keyboard and screen readers.
```html
<div class="group perspective-[1000px]" data-flipped>
  <div class="relative transition duration-500 ease-in-out transform-3d group-data-flipped:rotate-y-180
              motion-reduce:transition-none">
    <div class="backface-hidden">Front</div>
    <div class="absolute inset-0 rotate-y-180 backface-hidden">Back</div>
  </div>
</div>
```
9. **Page through**: Scroll snap plus a dots indicator (the active dot wider or highlighted, and dots
   tappable). Dots only for ≤5–7 pages; beyond that, use "3 / 12".
```html
<div class="flex gap-1.5">
  <button aria-current="true" aria-label="Page 1"
          class="h-1.5 w-1.5 rounded-full bg-fg/20 transition-[width] aria-[current=true]:w-4 aria-[current=true]:bg-fg"></button>
  …
</div>
```
10. **Step by step**: ~3–5 steps; show progress ("Step 2 of 3" + bar: a track `h-1 rounded-full
    bg-subtle` with a fill `origin-left scale-x-(--progress) transition-transform`); keep the data
    when going back; the primary button always in the same place; transitions follow Slide
    direction.
11. **Expanding search**: see Expanding buttons. Focus the input automatically when it opens; Esc
    closes it.
12. **Dialog**: only for irreversible or high-stakes actions. Everything reversible uses Animated
    undo instead. A title that states the action ("Delete project?"), a sentence on the
    consequence, **specific button labels** ("Delete project" / "Cancel", never "OK" / "Yes"),
    destructive button in red, focus on Cancel by default (`autofocus`).
```html
<dialog class="m-auto w-full max-w-md rounded-2xl bg-surface p-6 shadow-popover
               scale-95 opacity-0 transition transition-discrete duration-150 ease-in
               open:scale-100 open:opacity-100 open:duration-200 open:ease-out
               starting:open:scale-95 starting:open:opacity-0
               backdrop:bg-black/50 backdrop:backdrop-blur-xs">
  <h2 class="text-lg">Delete "Website redesign"?</h2>
  <p class="mt-2 text-card text-muted">This deletes the project and its 24 files for everyone. It can't be undone.</p>
  <div class="mt-6 flex justify-end gap-2">
    <button autofocus class="focus-ring h-10 rounded-lg bg-subtle px-4 text-button font-medium">Cancel</button>
    <button class="focus-ring h-10 rounded-lg bg-danger px-4 text-button font-medium text-white dark:text-canvas">Delete project</button>
  </div>
</dialog>
```
13. **Reorder**: see Drag and drop. On touch, start the drag with a long-press (~300–500ms) or with a
    visible drag handle (`cursor-grab active:cursor-grabbing touch-none`), so it doesn't conflict
    with scrolling.
14. **Swipe to delete**: swiping left reveals a red "Delete" action. A full swipe or a fling deletes
    directly, followed by an undo toast. **Always offer an alternative without gestures** (a "⋯" menu
    or a button): gestures are invisible and not accessible to everyone.
15. **Split view**: from ~768–1024px wide (`md:` / `lg:`). List on the left (~280–360px), detail on
    the right; the selected item highlighted in the list. On mobile, the same flow becomes a Push.
```html
<div class="lg:grid lg:grid-cols-[320px_1fr] lg:divide-x lg:divide-divider">
  <nav class="…">list</nav>
  <main class="hidden lg:block">detail</main>
</div>
```
16. **Shrinking header**: a large title (~31px) collapses into a compact bar (~17–20px, ~48–56px
    tall) on scroll, sticky at the top (`sticky top-0`). Implement with scroll-driven animations or
    an IntersectionObserver on the large title. A variant: hide the bar on scroll down and show it
    again on scroll up. Scroll-driven animations need CSS (no Tailwind utility yet), and the
    timeline must come after the `animation` shorthand, which resets it, so keep them together in
    one utility:
```css
@utility shrink-on-scroll {
  animation: shrink-title linear both;
  animation-timeline: scroll();
  animation-range: 0 120px;
}
@keyframes shrink-title { to { scale: 0.6; translate: 0 -8px; } }
```
```html
<h1 class="sticky top-0 origin-left text-2xl shrink-on-scroll">Inbox</h1>
```
