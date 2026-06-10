# The Way the Motor Works — Agent Instructions

A static, no-build-step interactive explainer page. See README.md for full
context (origin: mohsen1/axial-flux-motor-explainer + HN thread 48475428,
styled after David Macaulay's *The Way Things Work*).

## Ground rules

- **No build step, ever.** Plain HTML/CSS/JS, unminified, readable. This is a
  deliberate response to criticism of the original's 2 MB bundle. Do not add
  bundlers, frameworks, or minification.
- **The aesthetic is the product.** Parchment, sepia ink (#44321f), terracotta
  (#b65c38), cross-hatching, the wobble filter, Alegreya/Caveat. New figures
  must go through the same `feTurbulence` wobble filter and palette.
- **Mammoths are load-bearing.** The single `<g id="mammoth">` in index.html
  defs is reused everywhere via `<use>`. It is a plain `<g>`, NOT a `<symbol>`
  (symbol viewBox scaling breaks `<use>` transforms — this bug was already
  fixed once; don't reintroduce it).
- Keep physics honest. The cube-law plate carries a caveat footnote on
  purpose; don't remove qualifiers to make claims punchier.

## Layout

- `index.html` — prose + hand-authored SVG plates (I, II, VIII) + defs
- `js/figures.js` — procedural drawings (plates III, IV, V, VI, VII)
- `js/main.js` — slider/lever wiring, one rAF loop, IntersectionObserver
- `css/style.css` — paper, plates, instruments

## Verify changes

Screenshot with headless Chromium (playwright-core rig pattern in
`/tmp/shot-rig/` history, or any browser). Check: no JS console errors, the
mammoths render at intended sizes, sliders update readouts, reduced-motion
still presents sensible static drawings.

## Deploy

Public copy lives at https://banagale.com/the-way-the-motor-works/
(`/var/www/banagale.com/the-way-the-motor-works/` on the DigitalOcean droplet
`143.198.70.216`, per the banagale.com repo's AGENTS.md):

```bash
rsync -avz --exclude .git ./ root@143.198.70.216:/var/www/banagale.com/the-way-the-motor-works/
```

GitHub: https://github.com/banagale/the-way-the-motor-works (public).
