# UX Principles & Perceived Performance

Psychology and laws that explain *why* some interfaces feel better. Each one comes with what to do
in practice, and the Tailwind for it.

## Perceived performance

### Doherty threshold: respond within 400ms
If the system responds in under ~400ms, people stay in flow. Above that, attention drifts and the app
feels slow.
- **Every action must give visible feedback immediately** (<100ms): the pressed state
  (`active:scale-97`), the item appearing, the spinner starting. The real result can arrive later.
- **Optimistic UI**: show the result before the server confirms (a like, a sent message, a check) and
  roll back if it fails. A pending item can look slightly quieter (`opacity-60`) until confirmed.
- Don't show a loader for actions under ~300ms (it flashes and makes things feel slower). If you show
  one, keep it on screen at least ~500ms so it doesn't flicker.
```js
// show the spinner only after 300ms, and once shown keep it at least 500ms
const showAfter = 300, minVisible = 500;
```

### Skeleton screens instead of spinners
While content loads, show a **grey sketch of its shape** (blocks where the title, image and lines of
text will go) instead of a spinning circle. It feels faster and avoids a layout jump when content
arrives.
- The skeleton must match the real layout: same sizes, same positions, same radius.
- Subtle shimmer or pulse animation (`animate-pulse`). Use it for content (lists, cards, profiles),
  and spinners for short actions (a button submitting).
```html
<div class="flex animate-pulse items-center gap-3 p-4" aria-busy="true" aria-label="Loading">
  <div class="size-10 rounded-full bg-fg/8"></div>                 <!-- avatar -->
  <div class="flex flex-1 flex-col gap-2">
    <div class="h-4 w-1/3 rounded-sm bg-fg/8"></div>               <!-- name: one line of text-base -->
    <div class="h-3 w-2/3 rounded-sm bg-fg/8"></div>               <!-- meta: one line of text-sm -->
  </div>
</div>
```

### Labour illusion: show the work while people wait
When something takes a while, **show what the system is doing** ("Searching 300 flights…",
"Analyzing your file…", step 2 of 4). People value the result more and tolerate the wait better when
they see effort.
- Use real steps when you have them. Use progress bars for long tasks.
- Don't fake a delay on something that is already instant.
```html
<div role="status" aria-live="polite" class="flex flex-col gap-3">
  <p class="text-sm text-muted">Analyzing your file… <span class="text-fg">step 2 of 4</span></p>
  <div class="h-1 overflow-hidden rounded-full bg-subtle">
    <div class="h-full origin-left scale-x-(--progress) bg-accent transition-transform duration-300"
         style="--progress: 0.5"></div>
  </div>
</div>
```

## Attention & perception

### Visual hierarchy
Make **the most important thing look the most important**. If everything is loud, nothing is. The
typical failure is giving every element the same weight, so nothing leads and the eye doesn't know
where to go.
- Per screen: **one headline, one primary button, everything else quieter.**
- Decide the order before styling: what's 1st, 2nd and 3rd? Then express it with size, weight,
  color and position, roughly in that order of strength.
- Quieter means a smaller size *or* muted color *or* lighter weight. Usually one of them is enough.
- Squint test: blur your eyes (or the screenshot). The first thing you see should be the most
  important thing.
```html
<header class="flex items-end justify-between gap-4">
  <div>
    <h1 class="text-2xl">Invoices</h1>                                   <!-- 1st: size -->
    <p class="mt-1 text-muted">12 paid, 2 pending this month</p>         <!-- 3rd: muted -->
  </div>
  <div class="flex gap-2">
    <button class="… bg-subtle text-fg">Export</button>                   <!-- quiet -->
    <button class="… bg-accent text-on-accent">New invoice</button>       <!-- 2nd: the only color -->
  </div>
</header>
```

### Von Restorff effect (isolation effect)
The item that **looks different** from the rest gets noticed and remembered.
- Use it for the main CTA, the recommended plan in a pricing table, or a new feature.
- Only **one** distinct element per view. If everything stands out, nothing does.
- Don't rely on color alone: also use size, weight, a badge or position (color blindness).
```html
<div class="grid gap-4 md:grid-cols-3">
  <div class="rounded-2xl border bg-surface p-6">…Starter…</div>
  <div class="relative rounded-2xl border-2 border-accent bg-surface p-6">   <!-- the one distinct item -->
    <span class="absolute -top-3 left-6 rounded-full bg-accent px-2 text-sm font-medium text-on-accent">Recommended</span>
    …Pro…
  </div>
  <div class="rounded-2xl border bg-surface p-6">…Team…</div>
</div>
```

### Change blindness
People don't notice changes outside their focus. A cart counter going from 2 to 3 in a corner goes
unseen.
- **Connect the action to its consequence with motion**: fly the product to the cart, then bump or
  pulse the counter (`animate-confirm`, see `motion.md`).
- Important changes happen near where the user is looking, or get a toast or highlight.

## Interaction

### Fitts's law
The time to hit a target depends on its **size and distance**. Big, close targets are faster and
easier to hit.
- Minimum touch target **44×44px** (iOS, `size-11`) or 48×48px (Material, `size-12`), even if the
  icon is smaller: enlarge the clickable area with padding or a pseudo-element.
```html
<!-- 32px visual button, 48px hit area -->
<button class="relative grid size-8 place-items-center rounded-md after:absolute after:-inset-2" aria-label="Close">
  <XIcon class="size-4" />
</button>
```
- Put frequent actions close to where the cursor or thumb already is. In mobile, primary actions go
  within the thumb's reach (bottom: `fixed inset-x-0 bottom-0 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]`).
- Screen edges and corners are "infinite" targets on desktop (the cursor can't overshoot them).
- Make the whole row or card clickable, not just the small text inside (stretched link:
  `relative` on the card, `after:absolute after:inset-0` on the link).

### Hick's law
Decision time grows with the **number and complexity of choices**. More options means slower
decisions and more abandonment.
- Cut options: one primary action per screen, at most ~3 visually equal choices (e.g. pricing
  plans), and a short main navigation (~5–7 items).
- **Progressive disclosure**: show the essentials and hide advanced options behind "More options",
  a menu or a secondary step.
```html
<details class="group">
  <summary class="flex cursor-pointer list-none items-center gap-2 text-sm text-muted hover:text-fg">
    <ChevronRightIcon class="size-4 transition-transform group-open:rotate-90" /> Advanced options
  </summary>
  <div class="mt-4 flex flex-col gap-4">…</div>
</details>
```
- Highlight a recommended or default option so most people don't have to decide at all (combine
  with Von Restorff).
- Split long forms into steps, and group long lists into categories with search.

## Screen states

Every screen that shows data has at least four states: **loading, empty, error, and populated**.
Design all of them, not just the populated one.

### Empty state
The empty state is what a screen shows before there's any content, and **it's your real welcome
screen**: it's the first thing every new user sees. The typical failure is designing the full
dashboard and forgetting it, so a new user lands on a blank white page.
- Explain **what goes here** and **why it's useful**, in one sentence.
- Offer **one action to start** (a primary button): "No projects yet. Create your first one →".
- Optional: a simple illustration or icon, a link to docs or a template, or sample data.
- Distinguish between "empty because new" (invite them to create) and "empty because of filters or
  search" ("No results for 'xyz'", plus a button to clear the filters).
```html
<div class="flex flex-col items-center gap-4 rounded-2xl border border-dashed px-6 py-16 text-center">
  <div class="grid size-12 place-items-center rounded-xl bg-subtle text-muted"><FolderIcon class="size-6" /></div>
  <div>
    <h2 class="text-lg">No projects yet</h2>
    <p class="mt-1 max-w-sm text-card text-muted">Projects keep your files, tasks and people in one place.</p>
  </div>
  <button class="focus-ring h-10 rounded-lg bg-accent px-4 text-button font-medium text-on-accent hover:bg-accent-hover">
    Create project
  </button>
</div>
```

### Loading state
Use skeletons shaped like the real content, not a spinner on a blank page. See Skeleton screens above.

### Error state
Say what happened in plain language, what the user can do, and offer a retry. Never a raw error
code alone.
```html
<div role="alert" class="flex items-start gap-3 rounded-xl border bg-surface p-4">
  <AlertCircleIcon class="mt-0.5 size-5 shrink-0 text-danger" />
  <div class="flex-1">
    <p class="text-fg">We couldn't load your invoices.</p>
    <p class="mt-1 text-sm text-muted">Check your connection and try again. If it keeps happening, contact support.</p>
  </div>
  <button class="focus-ring h-8 rounded-lg bg-subtle px-3 text-button font-medium">Retry</button>
</div>
```

## Memory

### Peak-end rule
People judge an experience by its **best (or worst) moment and by how it ends**, not by the average.
- Polish the peak: the "aha" moment, the success moment (see Exaggeration in `motion.md`).
- Polish the ending: a satisfying confirmation after checkout or onboarding, not a dry "OK".
- Soften the negative peaks: clear and kind error messages, an easy way to recover.
