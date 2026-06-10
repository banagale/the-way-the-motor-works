/* ────────────────────────────────────────────────────────────────────────────
   figures.js — procedural ink drawings.

   Each builder draws into an inline <svg> already present in index.html and
   returns whatever handles main.js needs to animate it. Everything is plain
   SVG DOM; no libraries. Colors echo the CSS palette.
   ──────────────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const TAU = Math.PI * 2;
  const INK = '#44321f';
  const INK_FADED = '#6e5a40';
  const BRICK = '#b65c38';
  const BRICK_DEEP = '#94472a';
  const STEEL = '#6e8896';
  const IRON = '#a7b0a2';
  const MUSTARD = '#c9a04e';
  const CREAM = '#f6efdd';
  const TAN = '#cfc3a4';
  const GREY = '#aeb7ad';
  const MAGNET_N = '#c46a4a';
  const MAGNET_S = '#6e8896';

  function el(name, attrs, parent) {
    const node = document.createElementNS(NS, name);
    for (const k in attrs) node.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(node);
    return node;
  }

  function txt(parent, x, y, str, cls, attrs) {
    const t = el('text', Object.assign({ x: x, y: y, 'class': cls || 'lbl' }, attrs || {}), parent);
    t.textContent = str;
    return t;
  }

  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }

  /* ══════════════════════════════════════════════════════════════════════
     EXPLODED SIDE VIEW (Plate III, and the hero in miniature)

     The axle runs along screen-x. A point at radius r, angle a (0 = right,
     measured on the disc face), axial position z is projected:
         x = cx + z + KX·r·cos(a)      y = cy + r·sin(a)
     KX squashes the face into the familiar explainer-diagram ellipse.
     ══════════════════════════════════════════════════════════════════════ */
  const KX = 0.30;

  function px(cx, z, r, a) { return cx + z + KX * r * Math.cos(a); }
  function py(cy, r, a) { return cy + r * Math.sin(a); }

  // closed wedge between two radii / two angles, on the face at axial pos z
  function wedgePath(cx, cy, z, r1, r2, a1, a2) {
    const steps = 6;
    let d = '';
    for (let i = 0; i <= steps; i++) {
      const a = a1 + (a2 - a1) * (i / steps);
      d += (i ? 'L' : 'M') + px(cx, z, r2, a).toFixed(1) + ' ' + py(cy, r2, a).toFixed(1) + ' ';
    }
    for (let i = steps; i >= 0; i--) {
      const a = a1 + (a2 - a1) * (i / steps);
      d += 'L' + px(cx, z, r1, a).toFixed(1) + ' ' + py(cy, r1, a).toFixed(1) + ' ';
    }
    return d + 'Z';
  }

  // a disc (cylinder seen side-on): back face, body, front face
  function drawDisc(g, cx, cy, zLeft, th, R, fill) {
    const rx = KX * R;
    el('ellipse', { cx: cx + zLeft + th, cy: cy, rx: rx, ry: R, fill: fill, stroke: INK, 'stroke-width': 2.4 }, g);
    el('path', {
      d: 'M ' + (cx + zLeft) + ' ' + (cy - R) +
         ' L ' + (cx + zLeft + th) + ' ' + (cy - R) +
         ' A ' + rx + ' ' + R + ' 0 0 1 ' + (cx + zLeft + th) + ' ' + (cy + R) +
         ' L ' + (cx + zLeft) + ' ' + (cy + R),
      fill: fill, stroke: INK, 'stroke-width': 2.4
    }, g);
    el('ellipse', { cx: cx + zLeft, cy: cy, rx: rx, ry: R, fill: fill, stroke: INK, 'stroke-width': 2.4 }, g);
  }

  function exploded(target, t, opts) {
    opts = opts || {};
    const cx = opts.cx || 550, cy = opts.cy || 268, R = opts.R || 198;
    const labels = opts.labels !== false;
    clear(target);
    const root = opts.noFilter
      ? el('g', {}, target)
      : el('g', { 'class': 'wob', filter: 'url(#wobble)' }, target);

    const rotorTh = R * 0.15, statorTh = R * 0.28;
    const pull = t * R * 0.9;
    const zRotorL = -R * 0.33 - rotorTh - pull;   // left rotor: [zRotorL, +th]
    const zStator = -statorTh / 2;                 // stator centered
    const zRotorR = R * 0.33 + pull;               // right rotor
    const shaftR = R * 0.13;
    const shaftL = zRotorL - R * 0.55 - t * 30, shaftRgt = zRotorR + rotorTh + R * 0.55 + t * 30;

    // shaft (behind everything), then parts right-to-left so nearer overdraw
    const shaft = el('g', {}, root);
    el('path', {
      d: 'M ' + (cx + shaftL) + ' ' + (cy - shaftR) + ' L ' + (cx + shaftRgt) + ' ' + (cy - shaftR) +
         ' A ' + (KX * shaftR) + ' ' + shaftR + ' 0 0 1 ' + (cx + shaftRgt) + ' ' + (cy + shaftR) +
         ' L ' + (cx + shaftL) + ' ' + (cy + shaftR),
      fill: '#b8a87f', stroke: INK, 'stroke-width': 2.2
    }, shaft);
    el('ellipse', { cx: cx + shaftL, cy: cy, rx: KX * shaftR, ry: shaftR, fill: '#d9c69c', stroke: INK, 'stroke-width': 2.2 }, shaft);

    // ── right rotor: magnets visible on its stator-facing (left) face
    drawDisc(root, cx, cy, zRotorR, rotorTh, R, GREY);
    const poles = 10, poleArc = TAU / poles * 0.78, gapArc = TAU / poles - poleArc;
    for (let i = 0; i < poles; i++) {
      const a1 = i * TAU / poles + gapArc / 2;
      el('path', {
        d: wedgePath(cx, cy, zRotorR, R * 0.5, R * 0.92, a1, a1 + poleArc),
        fill: i % 2 ? MAGNET_S : MAGNET_N, stroke: INK, 'stroke-width': 1.6,
        opacity: 0.95
      }, root);
      const mid = a1 + poleArc / 2, rm = R * 0.71;
      txt(root, px(cx, zRotorR, rm, mid), py(cy, rm, mid) + 5, i % 2 ? 'S' : 'N', 'lbl-sc',
        { 'text-anchor': 'middle', 'font-size': 14, fill: CREAM, 'font-weight': 700 });
    }

    // ── stator: ring with a hole, coils capsule-wound around its rim
    const holeR = R * 0.42;
    el('ellipse', { cx: cx + zStator + statorTh, cy: cy, rx: KX * R, ry: R, fill: TAN, stroke: INK, 'stroke-width': 2.4 }, root);
    el('path', {
      d: 'M ' + (cx + zStator) + ' ' + (cy - R) + ' L ' + (cx + zStator + statorTh) + ' ' + (cy - R) +
         ' A ' + (KX * R) + ' ' + R + ' 0 0 1 ' + (cx + zStator + statorTh) + ' ' + (cy + R) +
         ' L ' + (cx + zStator) + ' ' + (cy + R),
      fill: TAN, stroke: INK, 'stroke-width': 2.4
    }, root);
    el('ellipse', { cx: cx + zStator, cy: cy, rx: KX * R, ry: R, fill: TAN, stroke: INK, 'stroke-width': 2.4 }, root);
    el('ellipse', { cx: cx + zStator, cy: cy, rx: KX * holeR, ry: holeR, fill: '#e3d7ba', stroke: INK, 'stroke-width': 2 }, root);

    // coils: one copper capsule per tooth, lying radially on the front face
    const teeth = 12;
    for (let i = 0; i < teeth; i++) {
      const a = i * TAU / teeth + TAU / 24;
      const x1 = px(cx, zStator, R * 0.52, a), y1 = py(cy, R * 0.52, a);
      const x2 = px(cx, zStator, R * 0.93, a), y2 = py(cy, R * 0.93, a);
      el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: INK, 'stroke-width': 17, 'stroke-linecap': 'round' }, root);
      el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: BRICK, 'stroke-width': 13, 'stroke-linecap': 'round' }, root);
      // winding turns
      const n = 3;
      for (let j = 1; j <= n; j++) {
        const f = j / (n + 1);
        const xm = x1 + (x2 - x1) * f, ym = y1 + (y2 - y1) * f;
        const dx = (y2 - y1), dy = -(x2 - x1), L = Math.hypot(dx, dy) || 1;
        el('line', {
          x1: xm - dx / L * 7, y1: ym - dy / L * 7, x2: xm + dx / L * 7, y2: ym + dy / L * 7,
          stroke: BRICK_DEEP, 'stroke-width': 1.6
        }, root);
      }
    }

    // ── left rotor: we see its outer face — plain steel, bolts, hub
    drawDisc(root, cx, cy, zRotorL, rotorTh, R, GREY);
    el('ellipse', { cx: cx + zRotorL, cy: cy, rx: KX * R * 0.97, ry: R * 0.97, fill: 'url(#hatch-lite)', stroke: 'none' }, root);
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + 0.5;
      el('ellipse', {
        cx: px(cx, zRotorL, R * 0.34, a), cy: py(cy, R * 0.34, a),
        rx: KX * 9, ry: 9, fill: CREAM, stroke: INK, 'stroke-width': 1.6
      }, root);
    }
    el('ellipse', { cx: cx + zRotorL, cy: cy, rx: KX * shaftR * 1.7, ry: shaftR * 1.7, fill: '#c2ab82', stroke: INK, 'stroke-width': 2 }, root);

    // shaft stub in front of the left rotor
    el('path', {
      d: 'M ' + (cx + shaftL) + ' ' + (cy - shaftR) + ' L ' + (cx + zRotorL) + ' ' + (cy - shaftR) +
         ' M ' + (cx + shaftL) + ' ' + (cy + shaftR) + ' L ' + (cx + zRotorL) + ' ' + (cy + shaftR),
      fill: 'none', stroke: INK, 'stroke-width': 2.2
    }, root);

    // ── numbered callouts
    if (labels) {
      const defs = [
        { n: 1, ax: cx + zRotorL, ay: cy - R * 0.92, lx: cx + zRotorL - R * 0.62, ly: cy - R - 34 },
        { n: 2, ax: px(cx, zRotorR, R * 0.74, -1.1), ay: py(cy, R * 0.74, -1.1), lx: cx + zRotorR + R * 0.55, ly: cy - R - 34 },
        { n: 3, ax: cx + zStator + statorTh / 2, ay: cy - R * 0.99, lx: cx, ly: cy - R - 56 },
        { n: 4, ax: px(cx, zStator, R * 0.8, 2.6), ay: py(cy, R * 0.8, 2.6), lx: cx - R * 1.05, ly: cy + R * 0.5 },
        { n: 5, ax: (cx + zStator + statorTh + cx + zRotorR) / 2, ay: cy + R * 0.74, lx: cx + R * 0.7, ly: cy + R + 40 },
        { n: 6, ax: cx + shaftRgt - 14, ay: cy - shaftR * 0.4, lx: cx + shaftRgt + 10, ly: cy - R * 0.45 }
      ];
      defs.forEach(function (d2) {
        el('path', {
          d: 'M ' + d2.ax + ' ' + d2.ay + ' Q ' + ((d2.ax + d2.lx) / 2) + ' ' + (Math.min(d2.ay, d2.ly) - 8) + ' ' + d2.lx + ' ' + d2.ly,
          'class': 'leader'
        }, root);
        const key = el('g', { 'class': 'keynum' }, root);
        el('circle', { cx: d2.lx, cy: d2.ly, r: 13 }, key);
        txt(key, d2.lx, d2.ly + 4.5, String(d2.n), null, { 'text-anchor': 'middle' });
      });
    }
    return root;
  }

  /* ══════════════════════════════════════════════════════════════════════
     FACE-ON RUNNING VIEW (Plate IV)
     ══════════════════════════════════════════════════════════════════════ */
  function sectorPath(cx, cy, r1, r2, a1, a2) {
    const steps = 8;
    let d = '';
    for (let i = 0; i <= steps; i++) {
      const a = a1 + (a2 - a1) * i / steps;
      d += (i ? 'L' : 'M') + (cx + r2 * Math.cos(a)).toFixed(1) + ' ' + (cy + r2 * Math.sin(a)).toFixed(1) + ' ';
    }
    for (let i = steps; i >= 0; i--) {
      const a = a1 + (a2 - a1) * i / steps;
      d += 'L' + (cx + r1 * Math.cos(a)).toFixed(1) + ' ' + (cy + r1 * Math.sin(a)).toFixed(1) + ' ';
    }
    return d + 'Z';
  }

  function faceView(svg) {
    clear(svg);
    const root = el('g', { 'class': 'wob', filter: 'url(#wobble)' }, svg);
    const cx = 400, cy = 322;

    // ── stator ring: 12 teeth, each with a copper collar
    const teeth = [];
    const T = 12;
    for (let i = 0; i < T; i++) {
      const mid = i * TAU / T - TAU / 4, half = TAU / T * 0.36;
      const g = el('g', {}, root);
      const tooth = el('path', { d: sectorPath(cx, cy, 232, 304, mid - half, mid + half), fill: IRON, stroke: INK, 'stroke-width': 2.2 }, g);
      el('path', { d: sectorPath(cx, cy, 244, 292, mid - half * 0.82, mid + half * 0.82), fill: 'none', stroke: BRICK, 'stroke-width': 8, opacity: 0.95 }, g);
      el('path', { d: sectorPath(cx, cy, 254, 282, mid - half * 0.82, mid + half * 0.82), fill: 'none', stroke: BRICK_DEEP, 'stroke-width': 1.6 }, g);
      const arrow = el('line', {
        x1: cx + 226 * Math.cos(mid), y1: cy + 226 * Math.sin(mid),
        x2: cx + 200 * Math.cos(mid), y2: cy + 200 * Math.sin(mid),
        stroke: BRICK_DEEP, 'stroke-width': 4, 'marker-end': 'url(#arr-brick)', opacity: 0
      }, g);
      teeth.push({ tooth: tooth, arrow: arrow, phase: i % 3 });
    }
    el('path', { 'class': 'leader', d: 'M 150 78 C 160 94 174 106 188 118' }, root);
    txt(root, 20, 64, 'the stator stands perfectly still', 'lbl');

    // ── rotor: 10 magnets + shaft, all in one rotating group
    const rotorG = el('g', {}, root);
    const magTexts = [];
    const P = 10;
    for (let i = 0; i < P; i++) {
      const mid = i * TAU / P - TAU / 4, half = TAU / P * 0.40;
      el('path', { d: sectorPath(cx, cy, 132, 216, mid - half, mid + half), fill: i % 2 ? MAGNET_S : MAGNET_N, stroke: INK, 'stroke-width': 2.2 }, rotorG);
      const tx = cx + 174 * Math.cos(mid), ty = cy + 174 * Math.sin(mid);
      const t2 = txt(rotorG, tx, ty + 6, i % 2 ? 'S' : 'N', 'lbl-sc', { 'text-anchor': 'middle', 'font-size': 19, fill: CREAM, 'font-weight': 700 });
      magTexts.push({ el: t2, x: tx, y: ty });
    }
    el('circle', { cx: cx, cy: cy, r: 70, fill: CREAM, stroke: INK, 'stroke-width': 2.6 }, rotorG);
    el('circle', { cx: cx, cy: cy, r: 14, fill: '#c2ab82', stroke: INK, 'stroke-width': 2 }, rotorG);
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5 - TAU / 4;
      el('circle', { cx: cx + 42 * Math.cos(a), cy: cy + 42 * Math.sin(a), r: 7, fill: '#e3d7ba', stroke: INK, 'stroke-width': 1.6 }, rotorG);
    }

    // rotation arrow + label
    el('path', { d: 'M ' + (cx + 96) + ' ' + (cy - 96) + ' A 136 136 0 0 1 ' + (cx + 134) + ' ' + (cy - 18), fill: 'none', stroke: INK, 'stroke-width': 2.4, 'marker-end': 'url(#arr)' }, root);

    // ── the dynamo corner: a mammoth earning its hay
    const dyn = el('g', {}, root);
    el('use', { href: '#mammoth', transform: 'translate(880,396) scale(0.5)' }, dyn);
    // generator box
    el('rect', { x: 778, y: 540, width: 78, height: 48, fill: TAN, stroke: INK, 'stroke-width': 2 }, dyn);
    txt(dyn, 817, 570, 'DYNAMO', 'lbl-sc', { 'text-anchor': 'middle', 'font-size': 11 });
    // crank wheel
    const wcx = 880, wcy = 522;
    el('circle', { cx: wcx, cy: wcy, r: 30, fill: CREAM, stroke: INK, 'stroke-width': 2.2 }, dyn);
    el('circle', { cx: wcx, cy: wcy, r: 4, fill: INK }, dyn);
    const pin = el('circle', { cx: wcx + 22, cy: wcy, r: 4.5, fill: BRICK_DEEP, stroke: INK, 'stroke-width': 1.4 }, dyn);
    // connecting rod from trunk tip (fixed) to the pin
    const trunk = { x: 893, y: 464 };
    const rod = el('line', { x1: trunk.x, y1: trunk.y, x2: wcx + 22, y2: wcy, stroke: INK, 'stroke-width': 3.4, 'stroke-linecap': 'round' }, dyn);
    // wire from dynamo to the stator
    el('path', {
      d: 'M 778 574 C 700 590 620 596 560 588 C 520 583 490 568 478 540',
      fill: 'none', stroke: BRICK_DEEP, 'stroke-width': 2.6
    }, dyn);
    txt(dyn, 700, 620, 'one mammoth-power, alternating current', 'lbl-hand', { 'text-anchor': 'middle' });

    return { cx: cx, cy: cy, rotorG: rotorG, teeth: teeth, magTexts: magTexts, pin: pin, rod: rod, wheel: { x: wcx, y: wcy, r: 22 } };
  }

  /* ══════════════════════════════════════════════════════════════════════
     THE GROWING DISC + THE GRAPH (Plate V)
     ══════════════════════════════════════════════════════════════════════ */
  function disc(svg, d) {
    clear(svg);
    const root = el('g', { 'class': 'wob', filter: 'url(#wobble-soft)' }, svg);
    const cx = 230, cy = 158, R0 = 70, R = R0 * d;
    // reference circle at d = 1
    el('circle', { cx: cx, cy: cy, r: R0, fill: 'none', stroke: INK_FADED, 'stroke-width': 1.4, 'stroke-dasharray': '5 6' }, root);
    // the disc
    el('circle', { cx: cx, cy: cy, r: R, fill: TAN, stroke: INK, 'stroke-width': 2.6 }, root);
    el('circle', { cx: cx, cy: cy, r: R * 0.97, fill: 'none', stroke: INK, 'stroke-width': 1, opacity: 0.5 }, root);
    const P = 8;
    for (let i = 0; i < P; i++) {
      const mid = i * TAU / P, half = TAU / P * 0.38;
      el('path', { d: sectorPath(cx, cy, R * 0.55, R * 0.9, mid - half, mid + half), fill: i % 2 ? MAGNET_S : MAGNET_N, stroke: INK, 'stroke-width': 1.6 }, root);
    }
    el('circle', { cx: cx, cy: cy, r: R * 0.16, fill: CREAM, stroke: INK, 'stroke-width': 2 }, root);
    // diameter annotation
    el('line', { x1: cx - R, y1: cy + R + 18, x2: cx + R, y2: cy + R + 18, stroke: BRICK_DEEP, 'stroke-width': 1.6, 'marker-start': 'url(#arr-brick)', 'marker-end': 'url(#arr-brick)' }, root);
    txt(root, cx, cy + R + 38, 'd = ×' + d.toFixed(2), 'lbl', { 'text-anchor': 'middle', fill: BRICK_DEEP });
  }

  function graph(svg) {
    clear(svg);
    const root = el('g', { 'class': 'wob', filter: 'url(#wobble-soft)' }, svg);
    const x0 = 78, y0 = 366, x1 = 520, y1 = 44;
    const X = (d) => x0 + (d - 1) / 1 * (x1 - x0);
    const Y = (t) => y0 - (t / 8.4) * (y0 - y1);

    // axes
    el('line', { x1: x0, y1: y0, x2: x1 + 14, y2: y0, stroke: INK, 'stroke-width': 2, 'marker-end': 'url(#arr)' }, root);
    el('line', { x1: x0, y1: y0, x2: x0, y2: y1 - 14, stroke: INK, 'stroke-width': 2, 'marker-end': 'url(#arr)' }, root);
    txt(root, (x0 + x1) / 2, y0 + 34, 'diameter of the disc', 'lbl', { 'text-anchor': 'middle' });
    const yl = txt(root, 0, 0, 'torque', 'lbl', { 'text-anchor': 'middle', transform: 'translate(' + (x0 - 40) + ' ' + ((y0 + y1) / 2) + ') rotate(-90)' });
    // ticks
    [1, 1.5, 2].forEach(function (d) {
      el('line', { x1: X(d), y1: y0, x2: X(d), y2: y0 + 6, stroke: INK, 'stroke-width': 1.6 }, root);
      txt(root, X(d), y0 + 22, '×' + d, 'lbl', { 'text-anchor': 'middle', 'font-size': 13 });
    });
    [2, 4, 8].forEach(function (t) {
      el('line', { x1: x0 - 6, y1: Y(t), x2: x0, y2: Y(t), stroke: INK, 'stroke-width': 1.6 }, root);
      txt(root, x0 - 14, Y(t) + 5, '×' + t, 'lbl', { 'text-anchor': 'end', 'font-size': 13 });
    });

    // curves
    function curve(fn, color, w) {
      let d = '';
      for (let i = 0; i <= 40; i++) {
        const dd = 1 + i / 40;
        d += (i ? 'L' : 'M') + X(dd).toFixed(1) + ' ' + Y(fn(dd)).toFixed(1) + ' ';
      }
      return el('path', { d: d, fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round' }, root);
    }
    curve(function (d) { return d * d * d; }, BRICK_DEEP, 3.4);
    curve(function (d) { return d * d; }, STEEL, 2.6);
    txt(root, X(2) - 4, Y(8) - 14, 'AXIAL — d³', 'lbl-sc', { 'text-anchor': 'end', fill: BRICK_DEEP, 'font-size': 15 });
    txt(root, X(2) - 4, Y(4) - 14, 'RADIAL — d²', 'lbl-sc', { 'text-anchor': 'end', fill: '#4f6b7a', 'font-size': 15 });

    // moving parts: a plumb line and two markers
    const plumb = el('line', { x1: X(1), y1: y0, x2: X(1), y2: Y(1), stroke: INK_FADED, 'stroke-width': 1.2, 'stroke-dasharray': '3 5' }, root);
    const mAx = el('circle', { cx: X(1), cy: Y(1), r: 7, fill: CREAM, stroke: BRICK_DEEP, 'stroke-width': 2.6 }, root);
    const mRad = el('circle', { cx: X(1), cy: Y(1), r: 6, fill: CREAM, stroke: '#4f6b7a', 'stroke-width': 2.4 }, root);

    return function update(d) {
      const t3 = d * d * d, t2 = d * d;
      plumb.setAttribute('x1', X(d)); plumb.setAttribute('x2', X(d));
      plumb.setAttribute('y2', Y(t3));
      mAx.setAttribute('cx', X(d)); mAx.setAttribute('cy', Y(t3));
      mRad.setAttribute('cx', X(d)); mRad.setAttribute('cy', Y(t2));
    };
  }

  /* ══════════════════════════════════════════════════════════════════════
     THE SKEW RIG (Plate VI) — the ring unrolled flat
     ══════════════════════════════════════════════════════════════════════ */
  function skew(svg) {
    clear(svg);
    const root = el('g', { 'class': 'wob', filter: 'url(#wobble)' }, svg);
    const PITCH = 110;

    // clip window so the sliding magnets don't escape the bench
    const defs = el('defs', {}, svg);
    const clip = el('clipPath', { id: 'skew-clip' }, defs);
    el('rect', { x: 80, y: 40, width: 940, height: 130 }, clip);

    // bench frame
    el('rect', { x: 80, y: 40, width: 940, height: 130, fill: '#e3d7ba', stroke: INK, 'stroke-width': 2 }, root);

    // sliding magnet row
    const rowHost = el('g', { 'clip-path': 'url(#skew-clip)' }, root);
    const magRow = el('g', {}, rowHost);
    for (let i = -2; i < 12; i++) {
      const x = i * PITCH;
      el('rect', { x: x, y: 58, width: 92, height: 94, fill: i % 2 ? MAGNET_S : MAGNET_N, stroke: INK, 'stroke-width': 2 }, magRow);
      txt(magRow, x + 46, 112, i % 2 ? 'S' : 'N', 'lbl-sc', { 'text-anchor': 'middle', 'font-size': 22, fill: CREAM, 'font-weight': 700 });
    }
    el('line', { x1: 870, y1: 24, x2: 990, y2: 24, stroke: INK, 'stroke-width': 2.2, 'marker-end': 'url(#arr)' }, root);
    txt(root, 858, 29, 'the magnet ring, unrolled, gliding past', 'lbl', { 'text-anchor': 'end' });

    // the air gap
    el('line', { x1: 80, y1: 186, x2: 1020, y2: 186, stroke: INK_FADED, 'stroke-width': 1.2, 'stroke-dasharray': '4 6' }, root);
    txt(root, 1032, 191, 'gap', 'lbl', { 'font-size': 13 });

    // teeth: morph between rect and parallelogram
    const teethPaths = [];
    for (let i = 0; i < 8; i++) {
      const x = 116 + i * PITCH, y = 206, w = 72, h = 96;
      const g = el('g', {}, root);
      const p = el('path', { d: '', fill: IRON, stroke: INK, 'stroke-width': 2.2 }, g);
      const c = el('path', { d: '', fill: 'none', stroke: BRICK, 'stroke-width': 6, opacity: 0.95 }, g);
      teethPaths.push({ p: p, c: c, x: x, y: y, w: w, h: h });
    }
    txt(root, 550, 336, 'the stator teeth, standing still', 'lbl', { 'text-anchor': 'middle' });

    function setSkew(on) {
      const s = on ? 22 : 0;   // horizontal lean of the top edge
      teethPaths.forEach(function (t) {
        const x = t.x, y = t.y, w = t.w, h = t.h;
        t.p.setAttribute('d',
          'M ' + (x + s) + ' ' + y + ' L ' + (x + s + w) + ' ' + y +
          ' L ' + (x - s + w) + ' ' + (y + h) + ' L ' + (x - s) + ' ' + (y + h) + ' Z');
        const i = 9; // coil inset
        t.c.setAttribute('d',
          'M ' + (x + s + i) + ' ' + (y + i) + ' L ' + (x + s + w - i) + ' ' + (y + i) +
          ' L ' + (x - s + w - i) + ' ' + (y + h - i) + ' L ' + (x - s + i) + ' ' + (y + h - i) + ' Z');
      });
    }
    setSkew(false);

    // ── the torque dial
    const dcx = 550, dcy = 452, dr = 64;
    el('path', { d: 'M ' + (dcx - dr) + ' ' + dcy + ' A ' + dr + ' ' + dr + ' 0 0 1 ' + (dcx + dr) + ' ' + dcy, fill: CREAM, stroke: INK, 'stroke-width': 2.2 }, root);
    el('line', { x1: dcx - dr - 16, y1: dcy, x2: dcx + dr + 16, y2: dcy, stroke: INK, 'stroke-width': 2.2 }, root);
    for (let i = -3; i <= 3; i++) {
      const a = -Math.PI / 2 + i * 0.32;
      el('line', {
        x1: dcx + (dr - 8) * Math.cos(a), y1: dcy + (dr - 8) * Math.sin(a),
        x2: dcx + (dr - 2) * Math.cos(a), y2: dcy + (dr - 2) * Math.sin(a),
        stroke: INK, 'stroke-width': 1.8
      }, root);
    }
    const needle = el('line', { x1: dcx, y1: dcy, x2: dcx, y2: dcy - dr + 12, stroke: BRICK_DEEP, 'stroke-width': 3.2, 'stroke-linecap': 'round' }, root);
    el('circle', { cx: dcx, cy: dcy, r: 5, fill: INK }, root);
    txt(root, dcx, dcy - dr - 12, 'TORQUE', 'lbl-sc', { 'text-anchor': 'middle', 'font-size': 13 });
    txt(root, dcx - dr - 26, dcy - 8, 'thump', 'lbl-hand', { 'text-anchor': 'end', 'font-size': 19 });
    txt(root, dcx + dr + 26, dcy - 8, 'glide', 'lbl-hand', { 'font-size': 19 });

    return {
      magRow: magRow, needle: needle, dcx: dcx, dcy: dcy, dr: dr,
      pitch: PITCH, setSkew: setSkew
    };
  }

  /* ══════════════════════════════════════════════════════════════════════
     THE STACK (Plate VII)
     ══════════════════════════════════════════════════════════════════════ */
  function stack(svg, n) {
    clear(svg);
    const root = el('g', { 'class': 'wob', filter: 'url(#wobble)' }, svg);
    const cy = 150;

    // shaft + bearing pedestals
    el('rect', { x: 180, y: cy - 9, width: 740, height: 18, rx: 6, fill: '#b8a87f', stroke: INK, 'stroke-width': 2.2 }, root);
    [212, 888].forEach(function (x) {
      el('path', { d: 'M ' + (x - 26) + ' 252 L ' + (x + 26) + ' 252 L ' + (x + 14) + ' ' + (cy + 12) + ' L ' + (x - 14) + ' ' + (cy + 12) + ' Z', fill: TAN, stroke: INK, 'stroke-width': 2 }, root);
      el('circle', { cx: x, cy: cy, r: 17, fill: CREAM, stroke: INK, 'stroke-width': 2.2 }, root);
    });

    // modules, centered as a group
    const MW = 130;
    const start = 550 - (n * MW) / 2 + MW / 2;
    for (let i = 0; i < n; i++) {
      const mx = start + i * MW;
      // rotor | stator | rotor
      [[-44, 14, 118, GREY], [0, 34, 104, TAN], [44, 14, 118, GREY]].forEach(function (s) {
        el('rect', { x: mx + s[0] - s[1] / 2, y: cy - s[2], width: s[1], height: s[2] * 2, rx: 4, fill: s[3], stroke: INK, 'stroke-width': 2.2 }, root);
      });
      // copper winding cross-sections on the stator
      [[-1, -86], [-1, 86]].forEach(function (q) {
        el('circle', { cx: mx - 9, cy: cy + q[1], r: 6, fill: BRICK, stroke: INK, 'stroke-width': 1.4 }, root);
        el('circle', { cx: mx + 9, cy: cy + q[1], r: 6, fill: BRICK, stroke: INK, 'stroke-width': 1.4 }, root);
      });
      txt(root, mx, cy + 140, 'pancake ' + (i + 1), 'lbl', { 'text-anchor': 'middle', 'font-size': 14 });
    }

    // the equivalent team, harnessed in file
    const teamY = 292;
    for (let i = 0; i < n; i++) {
      el('use', { href: '#mammoth', transform: 'translate(' + (560 - i * 128) + ',' + teamY + ') scale(0.42)' }, root);
    }
    // tow rope to the load
    el('path', { d: 'M ' + (560 + 96) + ' ' + (teamY + 50) + ' C 760 ' + (teamY + 58) + ' 800 ' + (teamY + 50) + ' 850 ' + (teamY + 56), fill: 'none', stroke: INK, 'stroke-width': 2 }, root);
    el('rect', { x: 850, y: teamY + 18, width: 110, height: 62, fill: 'url(#crosshatch)', stroke: INK, 'stroke-width': 2.2 }, root);
    el('rect', { x: 850, y: teamY + 18, width: 110, height: 62, fill: '#d9c69c', opacity: 0.5, stroke: 'none' }, root);
    txt(root, 905, teamY + 56, 'THE LOAD', 'lbl-sc', { 'text-anchor': 'middle', 'font-size': 12 });
    txt(root, 350, teamY + 112, 'the keeper’s equivalent arrangement (gearing not shown, feed bill not shown)', 'lbl-hand', { 'text-anchor': 'middle' });
  }

  /* ══════════════════════════════════════════════════════════════════════
     HUB WHEELS for Plate VIII — each wheel a tiny pancake motor
     ══════════════════════════════════════════════════════════════════════ */
  function hubWheels(g) {
    const wheels = [[176, 408], [272, 408], [296, 408], [382, 408]];
    wheels.forEach(function (w, wi) {
      if (wi === 2) return; // third wheel hides behind the second board's first
      // truck
      el('rect', { x: w[0] - 4, y: 358, width: 8, height: 30, fill: '#8a6f43', stroke: INK, 'stroke-width': 1.6 }, g);
      el('circle', { cx: w[0], cy: w[1], r: 23, fill: CREAM, stroke: INK, 'stroke-width': 2.4 }, g);
      for (let i = 0; i < 8; i++) {
        const mid = i * TAU / 8, half = TAU / 8 * 0.36;
        el('path', { d: sectorPath(w[0], w[1], 7, 17, mid - half, mid + half), fill: i % 2 ? MAGNET_S : MAGNET_N, stroke: INK, 'stroke-width': 1.2 }, g);
      }
      el('circle', { cx: w[0], cy: w[1], r: 3, fill: INK }, g);
    });
  }

  window.Figures = {
    exploded: exploded,
    faceView: faceView,
    disc: disc,
    graph: graph,
    skew: skew,
    stack: stack,
    hubWheels: hubWheels
  };
})();
