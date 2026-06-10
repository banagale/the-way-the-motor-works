/* ────────────────────────────────────────────────────────────────────────────
   main.js — wiring and the single animation loop.
   Sliders, levers, readouts; everything degrades to a sensible static
   drawing if JavaScript halts or the reader prefers reduced motion.
   ──────────────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';

  const TAU = Math.PI * 2;
  const MUSTARD = '#c9a04e';
  const IRON = '#a7b0a2';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const $ = (id) => document.getElementById(id);

  /* ── hero ─────────────────────────────────────────────────────────────── */
  Figures.exploded($('hero-motor'), 0.16, {
    cx: 430, cy: 245, R: 160, labels: false, noFilter: true
  });

  /* ── Plate III: exploded view ─────────────────────────────────────────── */
  const explodedSvg = $('fig-exploded');
  const explodeSlider = $('explode-slider');
  function renderExploded() {
    const t = parseFloat(explodeSlider.value);
    Figures.exploded(explodedSvg, t, { labels: true });
    $('ro-explode').textContent = Math.round(t * 100) + '%';
  }
  explodeSlider.addEventListener('input', renderExploded);
  renderExploded();

  /* ── Plate IV: the running motor ──────────────────────────────────────── */
  const face = Figures.faceView($('fig-face'));
  let theta = 0;
  let running = !reducedMotion;
  let speed = 1;

  const runLever = $('run-lever');
  runLever.setAttribute('aria-pressed', String(running));
  runLever.addEventListener('click', function () {
    running = !running;
    runLever.setAttribute('aria-pressed', String(running));
  });
  $('speed-slider').addEventListener('input', function (e) {
    speed = parseFloat(e.target.value);
    $('ro-speed').textContent = speed.toFixed(1) + '×';
  });

  function tickMotor(dt) {
    if (running) theta += dt * 0.85 * speed;
    const deg = theta * 180 / Math.PI;
    face.rotorG.setAttribute('transform', 'rotate(' + deg.toFixed(2) + ' ' + face.cx + ' ' + face.cy + ')');
    // keep the N/S lettering upright as the ring turns
    face.magTexts.forEach(function (m) {
      m.el.setAttribute('transform', 'rotate(' + (-deg).toFixed(2) + ' ' + m.x + ' ' + m.y + ')');
    });
    // commutation: with 5 pole pairs and 3 phases, 15 hand-offs per turn
    const phase = ((Math.floor(theta / (TAU / 15)) % 3) + 3) % 3;
    face.teeth.forEach(function (t) {
      const on = t.phase === phase && running && speed > 0;
      t.tooth.setAttribute('fill', on ? MUSTARD : IRON);
      t.arrow.setAttribute('opacity', on ? 1 : 0);
    });
    // the dynamo mammoth cranks four times per rotor turn
    const a = theta * 4;
    const pinX = face.wheel.x + face.wheel.r * Math.cos(a);
    const pinY = face.wheel.y + face.wheel.r * Math.sin(a);
    face.pin.setAttribute('cx', pinX); face.pin.setAttribute('cy', pinY);
    face.rod.setAttribute('x2', pinX); face.rod.setAttribute('y2', pinY);
  }
  tickMotor(0);

  /* ── Plate V: the law of the cube ─────────────────────────────────────── */
  const updateGraph = Figures.graph($('fig-graph'));
  const diaSlider = $('dia-slider');
  const mammothRow = $('mammoth-row');

  function renderCube() {
    const d = parseFloat(diaSlider.value);
    const t3 = d * d * d, t2 = d * d;
    Figures.disc($('fig-disc'), d);
    updateGraph(d);
    $('ro-d').textContent = '×' + d.toFixed(2);
    $('ro-axial').textContent = '×' + t3.toFixed(2);
    $('ro-radial').textContent = '×' + t2.toFixed(2);
    $('ro-adv').textContent = '×' + (t3 / t2).toFixed(2);
    $('disc-caption').innerHTML = '<span class="figno">FIG. 5a</span>The disc, at diameter ×' + d.toFixed(2);

    // the same torque, in mammoth-pulls at the rim (baseline: two beasts)
    const pulls = 2 * t3;
    const whole = Math.floor(pulls + 1e-9);
    const frac = pulls - whole;
    let html = '';
    for (let i = 0; i < whole; i++) {
      html += '<svg viewBox="0 0 230 175"><use href="#mammoth"/></svg>';
    }
    if (frac > 0.18) html += '<svg class="half" viewBox="0 0 230 175"><use href="#mammoth"/></svg>';
    mammothRow.innerHTML = html;
    mammothRow.setAttribute('aria-label', pulls.toFixed(1) + ' mammoth-pulls');
  }
  diaSlider.addEventListener('input', renderCube);
  renderCube();

  /* ── Plate VI: skewed teeth ───────────────────────────────────────────── */
  const rig = Figures.skew($('fig-skew'));
  let skewOn = false;
  let s = reducedMotion ? 27 : 0;   // belt position, px

  const skewLever = $('skew-lever');
  skewLever.addEventListener('click', function () {
    skewOn = !skewOn;
    skewLever.setAttribute('aria-pressed', String(skewOn));
    rig.setSkew(skewOn);
    $('ro-skew').textContent = skewOn ? 'SKEWED' : 'STRAIGHT';
  });

  function tickSkew(dt) {
    if (!reducedMotion) s += dt * 55;
    rig.magRow.setAttribute('transform', 'translate(' + (-(s % rig.pitch)).toFixed(2) + ' 0)');
    // cogging: each tooth-edge crossing tugs the needle; skew flattens it
    const amp = skewOn ? 0.05 : 0.34;
    const val = amp * Math.sin(TAU * s / rig.pitch);
    const ang = val * 2.4;            // radians of needle swing
    const L = rig.dr - 12;
    rig.needle.setAttribute('x2', rig.dcx + L * Math.sin(ang));
    rig.needle.setAttribute('y2', rig.dcy - L * Math.cos(ang));
  }
  tickSkew(0);

  /* ── Plate VII: stacking ──────────────────────────────────────────────── */
  const stackSlider = $('stack-slider');
  function renderStack() {
    const n = parseInt(stackSlider.value, 10);
    Figures.stack($('fig-stack'), n);
    $('ro-stack').textContent = String(n);
    $('ro-stack-power').textContent = n + '×';
    $('ro-stack-len').textContent = (98 * n) + ' mm';
    $('stack-caption').innerHTML = '<span class="figno">FIG. 7</span>' +
      (n === 1 ? 'One module on the shaft.' : n + ' modules on one shaft — ' + n + '× the power, still shorter than a breadbox.');
  }
  stackSlider.addEventListener('input', renderStack);
  renderStack();

  /* ── Plate VIII: hub wheels ───────────────────────────────────────────── */
  Figures.hubWheels($('hub-wheels'));

  /* ── plates ease in; animations pause when out of sight ──────────────── */
  const visible = new Set();
  const io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        en.target.classList.add('inview');
        visible.add(en.target.id);
      } else {
        visible.delete(en.target.id);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.plate').forEach(function (p) { io.observe(p); });

  /* ── the one animation loop ───────────────────────────────────────────── */
  let last = performance.now();
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (visible.has('plate-4')) tickMotor(dt);
    if (visible.has('plate-6')) tickSkew(dt);
    requestAnimationFrame(frame);
  }
  if (!reducedMotion) requestAnimationFrame(frame);
})();
