# The Way the Motor Works

**An illustrated, interactive explainer of the axial-flux motor, in the visual
tradition of David Macaulay's *The Way Things Work* — parchment, sepia ink,
cross-hatching, and woolly mammoths.**

**Live page:** https://banagale.com/the-way-the-motor-works/

This is a re-imagining of [mohsen1's axial-flux motor explainer](https://github.com/mohsen1/axial-flux-motor-explainer),
which hit the front page of Hacker News in
[this thread](https://news.ycombinator.com/item?id=48475428). Two comments in
that thread shaped this version:

- **utopiah** wished the parameters were interactive ("Widen the disc and
  torque rises with diameter cubed — I wish there was a slider") and wondered
  aloud whether pages of *The Way Things Work* could be adapted this way.
  Plate V is that slider, with a live d³-vs-d² graph and the torque expressed
  in mammoth-pulls at the rim. utopiah also (fairly) complained that the
  original shipped as a 2 MB self-extracting bundle; this repo is plain,
  unminified HTML/CSS/JS with no build step.
- **elictronic** pointed out the original drew its stator cores straight and
  perpendicular, missing the angled cores and windings that smooth the
  hand-off between magnetic fields in real axial-flux machines. Plate VI is
  devoted to exactly that, with a lever and a torque-ripple needle.

## The plates

| Plate | Subject | Interaction |
|-------|---------|-------------|
| I | A Parable of Turning | torque = push × arm, demonstrated by mammoths at a millstone |
| II | Of Geometry | radial vs axial flux, animated flux arrows |
| III | Anatomy | exploded view with a pull-apart slider |
| IV | Operation | animated three-phase commutation, speed governor, RUN/HALT lever, dynamo-cranking mammoth |
| V | The Law of the Cube | diameter slider → live d³/d² graph + mammoth-pull gauge |
| VI | On the Skewing of Teeth | straight/skewed lever → cogging needle smooths |
| VII | Of Stacking Pancakes | stack 1–4 modules on one shaft |
| VIII | In the Wild | applications; a mammoth tests in-wheel motors |

## Structure

```
index.html      structure, prose, hand-authored SVG plates, the mammoth
css/style.css   the paper, the ink, the instruments (sliders & levers)
js/figures.js   procedural ink drawings (exploded view, face view, graph, skew rig, stack)
js/main.js      wiring and the single animation loop
```

No frameworks, no bundler, no build step. Open `index.html` in a browser, or
serve the directory with anything. Fonts (Alegreya, Caveat) load from Google
Fonts; everything else is self-contained. The hand-drawn line quality is an
SVG `feTurbulence`/`feDisplacementMap` filter; the paper grain is the same
trick in CSS.

## Accuracy notes

Checked against [Wikipedia: Axial flux motor](https://en.wikipedia.org/wiki/Axial_flux_motor).
The cube-law plate carries its own honesty footnote: torque scales with d³ at
fixed electromagnetic loading, and real machines spend some of that dividend
on mass, stiffness, and cost. Figures quoted (YASA 750R: 800 N·m in 98 mm;
YASA 2025 prototype: 42 kW/kg vs ~16 kW/kg for state-of-the-art radial EV
motors) come from the original explainer and public reporting.

## Credits

- Original explainer and the prompt-only experiment that started this:
  [@mohsen1](https://github.com/mohsen1)
- Visual tradition honored, never traced: David Macaulay,
  *The Way Things Work* (1988). Every drawing here is original SVG.
- Built one-shot-ish with Claude Code, then screenshot-iterated.

## License

MIT — see [LICENSE](LICENSE).
