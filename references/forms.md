# Forms

Forms are where "vibecoded" UI shows the most: native controls without any care, layouts that jump,
errors that appear out of nowhere. For complex controls (select, combobox, date picker, dialog),
use a **headless, accessible primitives library** and style it with Tailwind, instead of building
from scratch or shipping the native look: Angular Primitives (`ng-primitives`), Radix / Base UI /
React Aria (React), Headless UI, Ark UI, Melt UI / Bits UI (Svelte), Reka UI (Vue). They expose
their state as attributes (`data-[state=open]`, `data-open`, `data-highlighted`, `aria-selected`),
which you style with Tailwind variants.

## Field anatomy
```
Label                      (always visible, above the input)
[ Input                 ]  (40px tall, the same height as buttons)
Helper text or error       (reserved slot: it always takes up space)
```
- **Label above the input**, always visible. The placeholder is not a label: it disappears when you
  type and usually fails contrast. Use it only as an example ("e.g. john@company.com").
- Input height 40px (`h-10`; `h-8` in dense UI, `h-12` for touch), the same as the buttons next to it.
- Mark the minority: if most fields are required, mark the optional ones ("(optional)") instead of
  putting a red asterisk on everything.
- Use the right `type`, `inputmode` and `autocomplete` (`email`, `tel`, `one-time-code`,
  `postal-code`…) so mobile shows the right keyboard and the browser can autofill.
- Spacing (8-point grid): 8px between label and input (`mb-2`), 4px between input and message
  (`mt-1`), 16–24px between fields (`gap-4`/`gap-6`), 32–48px between groups of fields
  (`gap-8`/`gap-12`).
- One column for forms. Two columns only for fields that naturally go together (first name and last
  name, city and postal code): `grid grid-cols-2 gap-4`.
- Read-only is not disabled: read-only values must still be readable and selectable
  (`read-only:bg-subtle`, never `opacity-50`).

```html
<div class="flex flex-col">
  <label for="email" class="mb-2 text-sm font-medium text-fg">Work email</label>
  <input id="email" type="email" autocomplete="email" placeholder="e.g. ana@company.com"
         aria-describedby="email-msg"
         class="h-10 w-full rounded-lg border border-input bg-canvas px-3 text-base text-fg
                placeholder:text-muted
                focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-accent
                aria-[invalid=true]:border-danger aria-[invalid=true]:focus-visible:outline-danger
                disabled:cursor-not-allowed disabled:opacity-50" />
  <p id="email-msg" class="mt-1 min-h-[1lh] text-sm text-muted">We'll send invoices here.</p>
</div>
```

## Errors without layout shift
**The space for the error message is always reserved, even when there's no error.** When the error
appears it fills a space that already existed, so nothing below the input moves. A form that jumps
when you blur out of a field is broken.

```html
<!-- the slot always takes one line of its own text (1lh), with or without content -->
<p id="email-msg" class="mt-1 min-h-[1lh] text-sm text-muted data-error:text-danger"
   data-error>   <!-- present only when there's an error -->
  <!-- key the span by the message so it re-animates when the text changes -->
  <span class="block animate-fade-down">Enter an email like name@company.com</span>
</p>
```
- **Helper text and error share the same slot**: the error *replaces* the helper text, it doesn't
  add a new line. If both have to coexist, stack them in the same grid cell
  (`grid *:col-start-1 *:row-start-1`) and crossfade them with `opacity-0`/`opacity-100` +
  `transition`.
- Short errors that fit on one line. If one can be longer, reserve two lines (`min-h-[2lh]`), or
  make the message float over the space below (`absolute`) without pushing.
- Appear with a quick fade plus `translateY(-4px) → 0` (`animate-fade-down`, 150ms) inside the
  reserved slot. Never toggle `hidden`/`block` on the slot itself.
- **When to validate**: on blur, or on submit. Never while the user is still typing the first time
  (yelling "invalid email" at the second letter). Once a field is in error, revalidate while typing
  so the error disappears as soon as it's fixed. With native validation, `user-invalid:` (v4.1+)
  styles a field only after the user has interacted with it, unlike `invalid:`, which fires on load:
  `user-invalid:border-danger`.
- The error says **how to fix it**, not only what's wrong: "Enter an email like name@company.com",
  not "Invalid input".
- Not color alone: red border **plus** message (plus an optional icon).
- Accessibility: `aria-invalid="true"` on the input and `aria-describedby` pointing to the message.
- On submit with errors: scroll to and focus the first field with an error, and keep the button
  where it is. An optional `animate-shake` on the form or the field helps on submit, not on blur.

## Select: never the native look
The native `<select>` arrow glued to the right edge, and the native gray dropdown with no animation,
are the clearest signs of a UI made without care. **Never ship them as they are.**

### The trigger
- `appearance-none` and your own chevron icon (16px `size-4`, `text-muted`).
- **The chevron has breathing room**: inset from the right edge by the same padding as the text on
  the left (12px: `right-3`), and the text has right padding (`pr-10` = 12 + 16 + 12) so it never
  runs under the icon.
- The chevron rotates 180° when the panel is open (150ms): `group-aria-expanded:rotate-180`.
- Same height, radius, border and focus ring as text inputs. Placeholder ("Select an option") in
  `text-muted`.

```html
<!-- custom trigger (headless library) -->
<button type="button" aria-haspopup="listbox" aria-expanded="false"
        class="group relative flex h-10 w-full items-center rounded-lg border border-input bg-canvas
               pr-10 pl-3 text-left text-base text-fg
               focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-accent">
  <span class="truncate data-placeholder:text-muted" data-placeholder>Select a country</span>
  <ChevronDownIcon class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted
                          transition-transform duration-150 group-aria-expanded:rotate-180" />
</button>

<!-- native select, minimum acceptable version (no animation possible) -->
<div class="relative">
  <select class="h-10 w-full appearance-none rounded-lg border border-input bg-canvas pr-10 pl-3 text-base
                 focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-accent">…</select>
  <ChevronDownIcon class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted" />
</div>
```

### The panel (listbox)
What a good dropdown looks like:
- **4–8px gap** below the trigger (`mt-1` / `sideOffset={4}`), at least as wide as the trigger.
- Surface with a hairline border and a soft shadow (`border bg-surface shadow-popover`; border +
  shadow is acceptable here: it's a floating layer that needs elevation, not decoration).
- **Inner padding of 4px, and options as rounded "pills"** with a **concentric** radius (panel
  `rounded-xl` 12px, padding `p-1` 4px → option `rounded-lg` 8px). The hover or highlighted state
  is a subtle background on the pill (`data-highlighted:bg-subtle`), not a full-width block.
- Options 36px tall (`h-9`; `h-10`–`h-11` on touch), 8–12px of horizontal padding (`px-2`).
- Selected option: a ✓ on the right (or left) and/or 500 weight. Never only a background color.
- `max-h-70` (280px, ~7 options), then scroll with a thin scrollbar (`[scrollbar-width:thin]`).
- **Animation**: opens with fade + `translateY(-4px)` + `scale(.98)` from the top
  (`origin-top animate-dropdown-in`, or towards the side it opens on), 150–200ms ease-out. Closes
  faster (100–150ms: `animate-pop-out`). See `motion.md`.
- **Keyboard**: ↑/↓ to move, Enter to select, Esc to close and return focus to the trigger,
  Home/End, and typeahead (typing letters jumps to the matching option). The primitives library
  gives you this for free.
- It flips upward if there's no room below, and never gets cut off by an `overflow-hidden` parent
  (render it in a portal / overlay, or use the native popover API / anchor positioning).

```html
<ul role="listbox"
    class="mt-1 max-h-70 origin-top animate-dropdown-in overflow-y-auto rounded-xl border bg-surface p-1
           shadow-popover [scrollbar-width:thin]">
  <li role="option" aria-selected="true"
      class="group flex h-9 cursor-pointer items-center justify-between gap-2 rounded-lg px-2 text-base
             text-fg data-highlighted:bg-subtle aria-selected:font-medium">
    Spain
    <CheckIcon class="hidden size-4 text-accent group-aria-selected:block" />
  </li>
  <li role="option" aria-selected="false" class="…same classes…">Portugal</li>
</ul>
```
With Radix / shadcn / ng-primitives-style state attributes, drive the enter and exit from the state
and grow from the trigger:
```html
<div class="origin-(--radix-select-content-transform-origin)
            data-[state=open]:animate-dropdown-in data-[state=closed]:animate-pop-out">…</div>
```
- Progressive enhancement: modern browsers support a fully stylable native select:
  `[appearance:base-select] [&::picker(select)]:[appearance:base-select]`. It's useful for simple
  cases when there's no primitives library, keeping the native fallback where it isn't supported.

## Clear button inside search and combobox inputs
When a search input or combobox has a value, the button to clear it goes **inside the input, on the
right**, and it's discreet.
- **Only visible when there's a value.** Empty input = no ×.
- A muted ×/⊗ icon (14–16px) inside a ~24–28px hit area (`size-6`) that gets a subtle background on
  hover. Keep it quiet: it's a secondary action.
- Reserve right padding so the text never runs under the button (`pr-9`).
- On click: clear the value, **return focus to the input**, and reopen the suggestions if it's a
  combobox. **Esc** also clears (first Esc closes the panel, second Esc clears).
- `aria-label="Clear search"`, and the button must not be reachable with Tab as a separate stop if
  Esc does the same (`tabindex="-1"`), or keep it tabbable if it's the only way to clear.
- With a chevron too (combobox): order × then chevron, both inside, with 4px between them (×
  at `right-8`, chevron at `right-3`, input `pr-16`).
- The theme hides the native, inconsistent clear button of `type="search"`. Without the theme:
  `[&::-webkit-search-cancel-button]:appearance-none`.
- Search icon on the left (muted, 16px, 12px from the edge: `left-3`, text with 36px left padding:
  `pl-9`).

```html
<div class="relative">
  <SearchIcon class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
  <!-- a placeholder is required: the × hides itself with peer-placeholder-shown -->
  <input type="search" placeholder="Search projects" aria-label="Search projects"
         class="peer h-10 w-full rounded-lg border border-input bg-canvas pr-9 pl-9 text-base
                focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-accent" />
  <button type="button" tabindex="-1" aria-label="Clear search"
          class="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 place-items-center rounded-md
                 text-muted transition hover:bg-subtle hover:text-fg peer-placeholder-shown:hidden">
    <XIcon class="size-3.5" />
  </button>
</div>
```
(In a framework you can also render the button only when the value isn't empty.)
- Multi-select: the selected values are chips inside the input, each one with its own small ×, and
  Backspace on an empty input removes the last chip. Chip radius concentric with the input (input
  `rounded-lg` + `p-1` → chip `rounded-sm`):
```html
<span class="inline-flex h-6 items-center gap-1 rounded-sm bg-subtle pr-1 pl-2 text-sm text-fg">
  Design
  <button class="grid size-4 place-items-center rounded-xs text-muted hover:text-fg" aria-label="Remove Design">
    <XIcon class="size-3" />
  </button>
</span>
```

## Buttons in forms
- Primary action on the right in dialogs (`flex justify-end gap-2`) and on the left at the end of
  page forms, aligned with the fields. Be consistent across the whole product.
- Specific labels: "Save changes", "Create account". Never "Submit" or "OK".
- Don't disable the submit button to signal errors (the user doesn't know why it doesn't work). Let
  them click, then show the errors. Disable it only while submitting (with the loading state).
- **Loading in place without changing width**: keep the label in the layout but invisible, and lay
  the spinner over it.
```html
<button type="submit" aria-busy="true" disabled
        class="group focus-ring relative inline-flex h-10 items-center justify-center rounded-lg bg-accent px-4
               text-button font-medium text-on-accent disabled:cursor-not-allowed">
  <span class="group-aria-busy:invisible">Save changes</span>
  <SpinnerIcon class="absolute inset-0 m-auto hidden size-4 animate-spin group-aria-busy:block" />
</button>
```
