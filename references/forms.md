# Forms

Forms are where "vibecoded" UI shows the most: native controls without any care, layouts that jump,
errors that appear out of nowhere. These rules are framework-agnostic. For complex controls
(select, combobox, date picker, dialog), use a **headless, accessible primitives library** and style
it, instead of building from scratch or shipping the native look: Angular Primitives (`ng-primitives`),
Radix / Base UI / React Aria (React), Headless UI, Ark UI, Melt UI / Bits UI (Svelte), Reka UI (Vue).

## Field anatomy
```
Label                      (always visible, above the input)
[ Input                 ]  (40px tall, the same height as buttons)
Helper text or error       (reserved slot: it always takes up space)
```
- **Label above the input**, always visible. The placeholder is not a label: it disappears when you
  type and usually fails contrast. Use it only as an example ("e.g. john@company.com").
- Input height 40px (32px in dense UI, 48px for touch), the same as the buttons next to it.
- Mark the minority: if most fields are required, mark the optional ones ("(optional)") instead of
  putting a red asterisk on everything.
- Use the right `type`, `inputmode` and `autocomplete` (`email`, `tel`, `one-time-code`,
  `postal-code`…) so mobile shows the right keyboard and the browser can autofill.
- Spacing (8-point grid): 6–8px between label and input, 4–6px between input and message, 16–24px
  between fields, 32–48px between groups of fields.
- One column for forms. Two columns only for fields that naturally go together (first name and last
  name, city and postal code).
- Read-only is not disabled: read-only values must still be readable and selectable.

## Errors without layout shift
**The space for the error message is always reserved, even when there's no error.** When the error
appears it fills a space that already existed, so nothing below the input moves. A form that jumps
when you blur out of a field is broken.

```css
.field { display: grid; gap: 6px; }
/* the message slot always takes one line, with or without content */
.field-message {
  min-height: calc(var(--text-sm) * 1.4);   /* one line of small text */
  font-size: var(--text-sm);
  color: var(--text-muted);
}
.field-message[data-error] { color: var(--danger); }
```
- **Helper text and error share the same slot**: the error *replaces* the helper text, it doesn't
  add a new line. If both have to coexist, stack them in the same grid cell (`grid-area: 1 / 1`)
  and crossfade.
- Short errors that fit on one line. If one can be longer, reserve two lines, or make the message
  float over the space below (absolute position) without pushing.
- Appear with a quick fade plus `translateY(-4px) → 0` (150ms) inside the reserved slot. Never
  `display: none → block`.
- **When to validate**: on blur, or on submit. Never while the user is still typing the first time
  (yelling "invalid email" at the second letter). Once a field is in error, revalidate while typing
  so the error disappears as soon as it's fixed.
- The error says **how to fix it**, not only what's wrong: "Enter an email like name@company.com",
  not "Invalid input".
- Not color alone: red border **plus** message (plus an optional icon).
- Accessibility: `aria-invalid="true"` on the input and `aria-describedby` pointing to the message.
- On submit with errors: scroll to and focus the first field with an error, and keep the button
  where it is.

## Select: never the native look
The native `<select>` arrow glued to the right edge, and the native gray dropdown with no animation,
are the clearest signs of a UI made without care. **Never ship them as they are.**

### The trigger
- `appearance: none` and your own chevron icon (16px, muted color).
- **The chevron has breathing room**: inset from the right edge by the same padding as the text on
  the left (12px), and the text has right padding so it never runs under the icon.
- The chevron rotates 180° when the panel is open (150ms).
- Same height, radius, border and focus ring as text inputs. Placeholder ("Select an option") in the
  muted color.

```css
.select-wrap { position: relative; }
.select-wrap select,
.select-trigger { appearance: none; height: 40px; width: 100%;
                  padding: 0 40px 0 12px;            /* 12 + 16px icon + 12 */
                  border-radius: 8px; border: 1px solid var(--border-input); }
.select-wrap .chevron { position: absolute; right: 12px; top: 50%; translate: 0 -50%;
                        width: 16px; height: 16px; pointer-events: none; color: var(--text-muted);
                        transition: rotate 150ms var(--ease-out); }
.select-trigger[aria-expanded="true"] .chevron { rotate: 180deg; }
```

### The panel (listbox)
What a good dropdown looks like:
- **4–8px gap** below the trigger, at least as wide as the trigger.
- Surface with a hairline border and a soft shadow (border + shadow is acceptable here: it's a
  floating layer that needs elevation, not decoration).
- **Inner padding of 4px, and options as rounded "pills"** with a **concentric** radius (panel 10px,
  padding 4px → option 6px). The hover or highlighted state is a subtle background on the pill, not
  a full-width block.
- Options 36px tall (40–44px on touch), 8–12px of horizontal padding.
- Selected option: a ✓ on the right (or left) and/or 500 weight. Never only a background color.
- `max-height` showing ~6–8 options, then scroll with a thin scrollbar (`scrollbar-width: thin`).
- **Animation**: opens with fade + `translateY(-4px)` + `scale(.98)` from the top
  (`transform-origin: top`, or towards the side it opens on), 150–200ms ease-out. Closes faster
  (100–150ms). See `motion.md`.
- **Keyboard**: ↑/↓ to move, Enter to select, Esc to close and return focus to the trigger,
  Home/End, and typeahead (typing letters jumps to the matching option). The primitives library
  gives you this for free.
- It flips upward if there's no room below, and never gets cut off by an `overflow: hidden` parent
  (render it in a portal / overlay, or use the native popover API / anchor positioning).

```css
.listbox { margin-top: 4px; padding: 4px; border-radius: 10px;
           background: var(--surface); border: 1px solid var(--divider);
           box-shadow: 0 8px 24px rgb(0 0 0 / .12);
           max-height: 280px; overflow-y: auto; scrollbar-width: thin;
           transform-origin: top; animation: listbox-in 160ms var(--ease-out); }
@keyframes listbox-in { from { opacity: 0; transform: translateY(-4px) scale(.98); } }
.option { display: flex; align-items: center; height: 36px; padding: 0 8px; border-radius: 6px; }
.option[data-highlighted] { background: var(--hover); }   /* e.g. rgba(0,0,0,.05) / rgba(255,255,255,.06) */
```
- Progressive enhancement: modern browsers support a fully stylable native select
  (`select, ::picker(select) { appearance: base-select; }`). It's useful for simple cases when there's
  no primitives library, keeping the native fallback where it isn't supported.

## Clear button inside search and combobox inputs
When a search input or combobox has a value, the button to clear it goes **inside the input, on the
right**, and it's discreet.
- **Only visible when there's a value.** Empty input = no ×.
- A muted ×/⊗ icon (14–16px) inside a ~24–28px hit area that gets a subtle background on hover.
  Keep it quiet: it's a secondary action.
- Reserve right padding so the text never runs under the button.
- On click: clear the value, **return focus to the input**, and reopen the suggestions if it's a
  combobox. **Esc** also clears (first Esc closes the panel, second Esc clears).
- `aria-label="Clear search"`, and the button must not be reachable with Tab as a separate stop if
  Esc does the same (`tabindex="-1"`), or keep it tabbable if it's the only way to clear.
- With a chevron too (combobox): order × then chevron, both inside, with 4px between them.
- Hide the native, inconsistent clear button of `type="search"`:
```css
input[type="search"]::-webkit-search-cancel-button { appearance: none; }
```
- Search icon on the left (muted, 16px, 12px from the edge, text with 36px left padding).
- Multi-select: the selected values are chips inside the input, each one with its own small ×, and
  Backspace on an empty input removes the last chip.

## Buttons in forms
- Primary action on the right in dialogs and on the left at the end of page forms, aligned with the
  fields. Be consistent across the whole product.
- Specific labels: "Save changes", "Create account". Never "Submit" or "OK".
- Don't disable the submit button to signal errors (the user doesn't know why it doesn't work). Let
  them click, then show the errors. Disable it only while submitting (with the loading state).
