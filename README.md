# ultimate-ui

A Claude Code skill with practical UI/UX rules for building interfaces with **Tailwind CSS v4**:
concrete numbers and classes, so interfaces look designed instead of AI-generated.

## Install

```bash
git clone https://github.com/KikoMola/ultimate-uiux.git ~/.claude/skills/ultimate-ui
```

Claude loads it automatically when writing or reviewing UI code.

## Use the theme in your project

```css
@import "tailwindcss";
@import "./theme.css";       /* copy from assets/theme.css */
@import "./materials.css";   /* optional: glass & metal utilities */
```

## Contents

| Path | What |
|---|---|
| `SKILL.md` | Core principles, what never to do, index and pre-delivery checklist |
| `references/tailwind.md` | Setup, conventions, rule → utility cheat sheet, v4 gotchas |
| `references/*.md` | Anti-patterns, typography, color, layout, forms, components, surfaces, motion, UX principles |
| `assets/theme.css` | Tailwind v4 theme: type scale, palette (light/dark, contrast-checked), easing, keyframes, utilities |
| `assets/materials.css` | Glass and metal utilities |
| `scripts/contrast.mjs` | WCAG contrast checker: `node scripts/contrast.mjs "#8F8F8F" "#0A0A0A"` |
