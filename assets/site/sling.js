// The game's sling, playable. Units are the game's world units, y down, origin at the plane's rest point.
// As in the game, a flight ends at the top of its arc and the pad under the plane's centre takes it.
// The pads are in the page's SVG (.field), at the coordinates in PADS; this draws what moves over them.
(function () {
  // From the game: Sling.cs, FlightModel.cs, the plane prefabs, level 1. Its MAX_PULL is 25: this stage is shorter.
  var G = 78.48, STEP = 0.01, POWER = 7, FREE = 8, TRAVEL = 30, SMOOTH = 0.08, REACH = 75, MAX_PULL = 22;
  var TOP = 131.5, WIDE = 112.5;
  var PADS = [
    { mark: 'circle', x: 0, y: -44.5, r: 18.5, eye: 5.4 },
    { mark: 'triangle', x: -28, y: -87.5, r: 24, eye: 5.2 },
    { mark: 'square', x: 30, y: -91.5, r: 21.2, eye: 7 }
  ];
  // The words it shows and the ones it says to a screen reader. The Ukrainian ones follow the game's own.
  var WORDS = {
    en: {
      next: { circle: 'Green plane, circle mark. Its pad is straight above.', triangle: 'Purple plane, triangle mark. Its pad is up and to the left.', square: 'Red plane, square mark. Its pad is up and to the right.' },
      aimed: { circle: 'Aimed at the circle pad', triangle: 'Aimed at the triangle pad', square: 'Aimed at the square pad' }, sky: 'Aimed at open sky',
      perfect: 'Perfect', landed: 'Landed', centre: 'Perfect, dead centre. ', wrong: 'Wrong pad', near: 'Short', far: 'Too far', wide: 'Wide', again: '. Same plane again. ',
      low: 'Pull it down, away from the pads', keys: 'Arrow keys aim, Space lets go'
    },
    uk: {
      next: { circle: 'Зелений літак, значок — коло. Його майданчик прямо над ним.', triangle: 'Фіолетовий літак, значок — трикутник. Його майданчик угорі ліворуч.', square: 'Червоний літак, значок — квадрат. Його майданчик угорі праворуч.' },
      aimed: { circle: 'Приціл на майданчику з колом', triangle: 'Приціл на майданчику з трикутником', square: 'Приціл на майданчику з квадратом' }, sky: 'Приціл повз майданчики',
      perfect: 'Ідеально', landed: 'Посадка', centre: 'Ідеально, точно в центр. ', wrong: 'Не той колір', near: 'Недоліт', far: 'Переліт', wide: 'Повз', again: '. Той самий літак ще раз. ',
      low: 'Відтягни літак униз', keys: 'Стрілки — приціл, пробіл — запуск'
    }
  };
  WORDS = WORDS[document.documentElement.lang] || WORDS.en;
  var stage = document.querySelector('[data-sling]');
  if (!stage || !window.ResizeObserver || !window.IntersectionObserver || !window.Path2D) { return; }
  function part(name) { return stage.querySelector('.' + name); }
  var field = part('field'), canvas = part('sky'), ctx = canvas.getContext('2d'), plane = part('plane'), hint = part('hint'), live = part('say');
  var shapes = ['wing', 'body', 'canopy'].map(function (name) { return new Path2D(field.querySelector('.' + name).getAttribute('d')); });
  var css = getComputedStyle(stage);
  var LIGHT, DEEP, QUIET, GOLD, FONT;            // from tokens.css, once it has loaded: see fit()
  var calm = matchMedia('(prefers-reduced-motion: reduce)');

  var k = 0, ox = 0, oy = 0, dpr = 1;            // world to CSS pixels
  var queued = [];                               // where the next planes wait
  var queue = PADS.slice(), parked = [], effects = [];
  var mode = 'ready';                            // ready, aim, back, fly
  var pos = { x: 0, y: 0 }, aim = { x: 0, y: 0 }, angle = 0;
  var ship = null, bank = 0, back = null, demo = null, shown = false;
  var grab = null, keys = null, misses = 0, spot = null, fresh = false, won = false, heard = '';
  var clock = 0, last = 0, frame = 0, seen = false, entered = -1;

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function out(t) { return 1 - (1 - t) * (1 - t); }
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

  /* ---------- the model ---------- */
  function pull(x, y) {                          // finger offset to plane offset: 1:1, then stiffer
    var d = Math.hypot(x, y);
    if (d <= FREE) { return { x: x, y: y }; }
    var t = clamp((d - FREE) / (TRAVEL - FREE), 0, 1);
    var m = Math.sqrt(FREE * FREE + (MAX_PULL * MAX_PULL - FREE * FREE) * t) / d;
    return { x: x * m, y: y * m };
  }
  function shot(from, a) { return { x: from.x, y: from.y, vx: a.x * POWER, vy: a.y * POWER }; }
  function step(s) { s.vy += G * STEP; s.x += s.vx * STEP; s.y += s.vy * STEP; return s.vy <= 0; }
  function under(s) {
    return PADS.filter(function (p) {
      var x = s.x - p.x, y = s.y - p.y;
      if (p.mark === 'circle') { return Math.hypot(x, y) <= p.r; }
      if (p.mark === 'square') { return Math.max(Math.abs(x), Math.abs(y)) <= p.r; }
      return y <= p.r * 0.577 && Math.abs(x) <= (y + p.r * 1.155) * 0.577;
    })[0];
  }
  function foot(p) { return p.mark === 'triangle' ? p.r * 0.577 : p.r; }
  function armed() { return pos.y > FREE; }

  /* ---------- turns ---------- */
  function say(text) { live.textContent = text; }
  function nextUp() { return WORDS.next[queue[0].mark]; }
  function ready() {
    mode = 'ready'; pos = { x: 0, y: 0 }; aim = { x: 0, y: 0 }; angle = 0; keys = null; heard = ''; entered = clock;
  }
  function putBack() { back = { x: pos.x, y: pos.y, a: angle, t: clock }; mode = 'back'; wake(); }
  function letGo() {
    demo = null;
    if (!armed()) { hint.textContent = WORDS.low; putBack(); return; }
    // The game always launches on the smoothed aim. A quick flick would then plop, so past a small lag the pull counts.
    if (Math.hypot(aim.x + pos.x, aim.y + pos.y) > 2.5) { aim = { x: -pos.x, y: -pos.y }; }
    ship = shot(pos, aim); ship.px = ship.x; ship.py = ship.y; bank = 0; mode = 'fly'; spot = null;
    shake(0.4, 0.12);
  }
  function effect(kind, life, e, delay) { e.kind = kind; e.life = life; e.t = clock + (delay || 0); effects.push(e); }
  function shake(size, life) { if (!calm.matches) { effect('shake', life, { size: size }); } }
  function land() {
    var mine = queue[0], pad = under(ship), hit = pad === mine, perfect = hit && dist(ship, pad) <= pad.eye, why;
    if (hit) {
      parked.push({ pad: pad, x: ship.x, y: ship.y, a: angle, t: clock });
      effect('ping', 0.7, { pad: pad });
      effect('word', 1.1, { text: (perfect ? WORDS.perfect : WORDS.landed).toUpperCase(), x: pad.x, y: pad.y - (pad.mark === 'triangle' ? 1.155 : 1) * pad.r - 1, color: perfect ? GOLD : LIGHT });
      effect('burst', 0.6, { x: ship.x, y: ship.y, color: perfect ? GOLD : pad.color, n: perfect ? 18 : 9 });
      shake(0.8, 0.25);
      queue.shift(); misses = 0; won = true;
      if (!queue.length) {                       // a round is done: the pads clear and it starts over
        queue = PADS.slice().sort(function () { return Math.random() - 0.5; });
        parked.forEach(function (p) { p.leave = clock + 1.1; });
      }
    } else {
      misses++;
      why = pad ? WORDS.wrong : ship.y > mine.y + foot(mine) ? WORDS.near : ship.y < mine.y - mine.r ? WORDS.far : WORDS.wide;
      spot = { x: ship.x, y: ship.y, color: mine.color };
      effect('sink', 0.55, { who: mine, x: ship.x, y: ship.y, a: angle });
      effect('word', 1.1, { text: why.toUpperCase(), x: clamp(ship.x, -30, 30), y: Math.max(ship.y - 8, -122), color: QUIET }, 0.2);
      if (pad) { effect('mark', 0.8, { pad: mine }, 0.4); }
    }
    say((why ? why + WORDS.again : perfect ? WORDS.centre : WORDS.landed + '. ') + nextUp());
    ready(); fresh = hit; entered = clock + (hit ? 0.6 : 0.4);
  }

  /* ---------- time ---------- */
  function advance(dt) {
    clock += dt;
    if (mode === 'aim') {
      var f = 1 - Math.exp(-dt / SMOOTH);
      aim.x -= (pos.x + aim.x) * f; aim.y -= (pos.y + aim.y) * f;
      if (Math.hypot(aim.x, aim.y) > 1) { angle = Math.atan2(aim.x, -aim.y); }
    } else if (mode === 'back') {
      var t = clamp((clock - back.t) / 0.2, 0, 1), left = 1 - out(t);
      pos = { x: back.x * left, y: back.y * left }; angle = back.a * left;
      if (t === 1) { ready(); entered = -1; }
    } else if (mode === 'fly') {
      for (bank += dt; bank >= STEP; bank -= STEP) {
        ship.px = ship.x; ship.py = ship.y;
        var up = step(ship);
        angle = Math.atan2(ship.vx, 18 - ship.vy); // the game's turns flat at the top; this one settles
        if (!up) { land(); break; }
      }
    }
    effects = effects.filter(function (e) { return clock < e.t + e.life; });
    parked = parked.filter(function (p) { return !p.leave || clock < p.leave + 0.4; });
    if (demo) { runDemo(dt); }
  }
  // Before anyone has touched it, and on the button: a pale plane is pulled back and let go, onto the first pad.
  function runDemo(dt) {
    var d = demo; d.t += dt;
    if (d.t < 0) { return; }
    var p = 13.65 * (1 - Math.pow(1 - clamp(d.t - 0.3, 0, 1), 3));
    if (d.t < 1.8) { d.y = p; return; }
    if (!d.ship) { d.ship = shot({ x: 0, y: p }, { x: 0, y: -p }); d.bank = 0; }
    for (d.bank += dt; d.bank >= STEP && !d.done; d.bank -= STEP) {
      if (!step(d.ship)) { d.done = d.t; effect('ping', 0.7, { pad: PADS[0] }); }
    }
    d.y = d.ship.y;
    if (d.done && d.t > d.done + 0.5) { demo = null; }
  }
  // Nothing moves on its own, so the loop stops whenever nothing is happening.
  function busy() {
    return mode !== 'ready' || demo || effects.length || clock < entered + 0.3 ||
      parked.some(function (p) { return p.leave || clock < p.t + 0.8; });
  }
  function tick(now) {
    frame = 0;
    advance(clamp((now - last) / 1000, 0, 0.05)); last = now;
    draw();
    if (busy()) { wake(); }
  }
  function wake() {
    if (frame || !seen || !k || document.hidden) { return; }
    if (performance.now() - last > 100) { last = performance.now(); }
    frame = requestAnimationFrame(tick);
  }

  /* ---------- drawing ---------- */
  function outline(p, r) {
    ctx.beginPath();
    if (p.mark === 'circle') { ctx.arc(0, 0, r, 0, 7); }
    if (p.mark === 'square') { (ctx.roundRect || ctx.rect).call(ctx, -r, -r, 2 * r, 2 * r, r * 0.26); }
    if (p.mark === 'triangle') { ctx.moveTo(0, -r * 1.155); ctx.lineTo(r, r * 0.577); ctx.lineTo(-r, r * 0.577); ctx.closePath(); }
  }
  function badge(p, x, y, r) {
    ctx.save(); ctx.translate(x, y); dot(0, 0, r, DEEP, ctx.globalAlpha); ctx.fillStyle = LIGHT;
    outline(p, r * { circle: 0.45, square: 0.42, triangle: 0.55 }[p.mark]); ctx.fill(); ctx.restore();
  }
  function jet(p, x, y, a, size, alpha, sx, sy) {
    if (size <= 0 || alpha <= 0) { return; }
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = alpha;
    ctx.save(); ctx.rotate(a); ctx.scale(0.3 * size * (sx || 1), 0.3 * size * (sy || 1));
    ctx.fillStyle = DEEP; ctx.fill(shapes[0]);
    ctx.globalAlpha = alpha * 0.6; ctx.fillStyle = p.color; ctx.fill(shapes[0]);
    ctx.globalAlpha = alpha; ctx.fill(shapes[1]);
    ctx.fillStyle = DEEP; ctx.fill(shapes[2]); ctx.restore();
    badge(p, 0, 0, 2.7 * size); ctx.restore();
  }
  function dot(x, y, r, color, alpha) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.restore();
  }
  function ring(s, color, alpha) {
    ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.arc(s.x, s.y, 2.5, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
  }
  // The same stepper the flight uses, so the line cannot disagree with it. After a miss it shows the whole arc.
  function line(p, from, a, alpha) {
    var s = shot(from, a), marks = [], was = { x: s.x, y: s.y }, cut = false, up;
    do {
      up = step(s);
      if (!misses && dist(s, from) > REACH) { cut = true; break; }
      var gap = Math.max(3, Math.hypot(s.vx, s.vy) * 0.05); // one mark each 0.05 s, never closer than they can be read
      if (dist(s, from) > 11 && dist(s, was) >= gap) {
        marks.push({ x: s.x, y: s.y, a: Math.atan2(s.vx, -s.vy), w: clamp(gap / 3.23, 0.65, 1) });
        was = { x: s.x, y: s.y };
      }
    } while (up);
    if (!cut) { marks = marks.filter(function (m) { return dist(m, s) > 4; }); }
    var lit = calm.matches ? -1 : Math.floor(clock / 0.06) % (marks.length + 6);
    ctx.lineCap = 'round';
    marks.forEach(function (m, i) {
      var end = cut ? Math.min(1, (marks.length - i) / 6) : 1, w = m.w * (0.6 + 0.4 * end); // cut short: it fades out
      ctx.save(); ctx.globalAlpha = alpha * end; ctx.translate(m.x, m.y); ctx.rotate(m.a); ctx.scale(w, w);
      ctx.beginPath(); ctx.moveTo(-1.5, 0.9); ctx.lineTo(0, -0.7); ctx.lineTo(1.5, 0.9);
      ctx.strokeStyle = DEEP; ctx.lineWidth = 1.7; ctx.stroke();
      ctx.strokeStyle = i === lit ? LIGHT : p.color; ctx.lineWidth = 0.8; ctx.stroke(); ctx.restore();
    });
    if (!cut) { ring(s, p.color, alpha); dot(s.x, s.y, 0.9, LIGHT, alpha); }
  }
  function paintEffect(e) {
    var t = (clock - e.t) / e.life;
    if (t < 0) { return; }
    ctx.save();
    if (e.kind === 'ping') {
      ctx.translate(e.pad.x, e.pad.y);
      ctx.globalAlpha = 1 - t; ctx.strokeStyle = e.pad.color; ctx.lineWidth = 1.2;
      outline(e.pad, e.pad.r * (1 + (calm.matches ? 0.08 : 0.25 * out(t)))); ctx.stroke();
    } else if (e.kind === 'sink') {
      jet(e.who, e.x, e.y, e.a, 1 - 0.6 * t, 0.7 * (1 - t));
    } else if (e.kind === 'mark') {
      badge(e.pad, e.pad.x, e.pad.y + foot(e.pad), 2.5 + 3 * Math.sin(t * Math.PI));
    } else if (e.kind === 'word') {
      ctx.globalAlpha = clamp((1 - t) * e.life / 0.25, 0, 1);
      ctx.font = FONT; ctx.textAlign = 'center';
      ctx.strokeStyle = DEEP; ctx.lineWidth = 1.6; ctx.fillStyle = e.color;
      var y = e.y - 2 * out(clamp(t * e.life / 0.6, 0, 1));
      ctx.strokeText(e.text, e.x, y); ctx.fillText(e.text, e.x, y);
    } else if (e.kind === 'burst' && !calm.matches) {
      for (var i = 0; i < e.n; i++) {
        var a = i * 2.4, r = (5 + i % 4 * 3) * out(t) + 3;
        dot(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r, 0.7 * (1 - t), e.color, 1);
      }
    }
    ctx.restore();
  }
  function draw() {
    var sx = 0, sy = 0;
    effects.forEach(function (e) {
      if (e.kind === 'shake') { var f = e.size * k * (1 - (clock - e.t) / e.life); sx += Math.sin(clock * 90) * f; sy += Math.cos(clock * 70) * f; }
    });
    field.style.transform = sx || sy ? 'translate(' + sx + 'px,' + sy + 'px)' : '';
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(k * dpr, 0, 0, k * dpr, (ox + sx) * dpr, (oy + sy) * dpr); ctx.lineJoin = 'round';
    parked.forEach(function (p) {
      var t = clock - p.t, w = t < 0.25 && !calm.matches ? Math.sin(t / 0.25 * 9.4) * 0.2 * (1 - t / 0.25) : 0;
      var s = clamp((t - 0.1) / 0.65, 0, 1); s = s * s * (3 - 2 * s);
      jet(p.pad, p.x, p.y, p.a, 1 - 0.5 * s, p.leave ? 1 - clamp((clock - p.leave) / 0.4, 0, 1) : 1, 1 + w, 1 - w);
    });
    if (spot) { ring(spot, spot.color, 0.7); }
    queue.slice(fresh && clock < entered ? 0 : 1).forEach(function (p, i) { jet(p, queued[i], 6, 0, 0.5, 0.8); });

    var me = queue[0], dim = 1;
    if (demo && demo.t > 0) {
      var fade = demo.done ? 1 - (demo.t - demo.done) / 0.5 : clamp(demo.t / 0.3, 0, 1);
      if (!demo.ship && demo.y > FREE) { line(PADS[0], demo, { x: 0, y: -demo.y }, 0.7 * fade); }
      jet(PADS[0], 0, demo.y, 0, demo.done ? 0.5 + 0.5 * fade : 1, 0.8 * fade);
      dim = 1 - 0.65 * fade;
      if (!demo.ship) { dot(0, demo.y + 5, 4, LIGHT, 0.35 * fade); }
    }
    if (mode === 'fly') {
      var f = bank / STEP;
      jet(me, ship.px + (ship.x - ship.px) * f, ship.py + (ship.y - ship.py) * f, angle, 1, 1);
    } else if (clock >= entered) {
      if (mode === 'aim' && armed()) { dot(0, 0, 1.2, LIGHT, 0.6); line(me, pos, aim, 1); }
      var e = out(entered < 0 || calm.matches ? 1 : clamp((clock - entered) / 0.2, 0, 1));
      jet(me, pos.x, pos.y + 8 * (1 - e), angle, (mode === 'aim' ? 1.1 : 1) * (0.5 + 0.5 * e), e * dim);
    }
    effects.forEach(paintEffect);

    var still = mode === 'fly' ? { x: 0, y: 0 } : pos;
    plane.style.transform = 'translate(' + (ox + still.x * k) + 'px,' + (oy + still.y * k) + 'px)';
    hint.classList.toggle('off', won || mode !== 'ready' || !!demo && demo.t > 0 && !demo.ship);
  }
  function token(name) { return css.getPropertyValue('--' + name).trim(); }
  function fit() {                               // the stylesheet decides where the field is; read it once per resize
    LIGHT = token('color-text-primary'); DEEP = token('color-surface-deep'); QUIET = token('color-text-secondary'); GOLD = token('color-pad-perfect');
    FONT = token('font-weight-heavy') + ' 6px ' + token('font-family-display');
    PADS.forEach(function (p) { p.color = token('color-pad-' + p.mark); });
    k = field.offsetWidth / WIDE; ox = field.offsetLeft + field.offsetWidth / 2; oy = TOP * k;
    // On wide screens they wait on the roofs of G and S, which scale with the page and not with the field.
    var unit = Math.min(stage.clientWidth, parseFloat(token('size-scene-max'))) / 100 / k;
    queued = matchMedia('(min-width: 700px)').matches ? [5.2 * unit, 12.4 * unit, 16.4 * unit] : [24, 35, 46];
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(stage.clientWidth * dpr); canvas.height = Math.round(stage.clientHeight * dpr);
    stage.classList.add('live'); draw(); wake();
  }

  /* ---------- pointer ---------- */
  function hurry() { entered = Math.min(entered, clock); demo = null; } // no waiting for the next plane to roll in
  plane.addEventListener('pointerdown', function (e) {
    if (grab || e.button || mode === 'fly' || mode === 'back') { return; }
    hurry(); plane.setPointerCapture(e.pointerId);
    grab = { id: e.pointerId, x: e.clientX - pos.x * k, y: e.clientY - pos.y * k };
    keys = null; mode = 'aim'; wake();
  });
  plane.addEventListener('pointermove', function (e) {
    if (grab && e.pointerId === grab.id) { pos = pull((e.clientX - grab.x) / k, (e.clientY - grab.y) / k); }
  });
  plane.addEventListener('pointerup', function (e) {
    if (grab && e.pointerId === grab.id) { grab = null; letGo(); wake(); }
  });
  plane.addEventListener('pointercancel', function () { if (grab) { grab = null; putBack(); } });
  // A mouse or finger must not leave the focus here, or the arrow keys would stop scrolling the page.
  plane.addEventListener('mousedown', function (e) { e.preventDefault(); });

  /* ---------- keyboard ---------- */
  var words = hint.textContent;
  plane.addEventListener('focus', function () {
    say(nextUp());
    if (plane.matches(':focus-visible')) { hint.textContent = WORDS.keys; }
  });
  plane.addEventListener('blur', function () { hint.textContent = words; if (keys && mode === 'aim') { putBack(); } });
  plane.addEventListener('keydown', function (e) {
    var turn = { ArrowLeft: -1, ArrowRight: 1 }[e.key], more = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    var go = e.key === ' ' || e.key === 'Enter';
    if (!turn && !more && !go && e.key !== 'Escape') { return; }
    if (e.key !== 'Escape') { e.preventDefault(); }
    if (grab || mode === 'fly' || mode === 'back') { return; }
    hurry();
    if (e.key === 'Escape') { if (keys) { putBack(); } return; }
    if (!keys) { keys = { a: 0, p: 11 }; mode = 'aim'; } else if (go) { if (!e.repeat) { letGo(); wake(); } return; }
    keys.a = clamp(keys.a + (turn || 0) * 0.02, -0.7, 0.7);
    keys.p = clamp(keys.p + (more || 0) * 0.25, 11, MAX_PULL);
    // Keys move in steps, so there is no hand tremor to smooth.
    pos = { x: -Math.sin(keys.a) * keys.p, y: Math.cos(keys.a) * keys.p };
    aim = { x: -pos.x, y: -pos.y }; angle = keys.a;
    var s = shot(pos, aim), pad;
    while (step(s)) { }
    pad = under(s);
    var word = pad ? WORDS.aimed[pad.mark] : WORDS.sky;
    if (word !== heard) { say(word); heard = word; }
    wake();
  });

  /* ---------- nothing is drawn until the stage is near, nothing moves unless it can be seen ---------- */
  function show() { if (!calm.matches && mode === 'ready') { demo = { t: -0.6, y: 0 }; wake(); } }
  document.querySelectorAll('[data-try]').forEach(function (button) {
    button.addEventListener('click', function (e) {
      e.preventDefault();
      plane.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
      plane.focus({ preventScroll: true }); show();
    });
  });
  new IntersectionObserver(function (entries, near) {
    if (entries[entries.length - 1].isIntersecting) { near.disconnect(); new ResizeObserver(fit).observe(stage); }
  }, { rootMargin: '200px' }).observe(stage);
  new IntersectionObserver(function (entries) {
    seen = entries[entries.length - 1].isIntersecting;
    if (!seen) { cancelAnimationFrame(frame); frame = 0; return; }
    if (!shown) { shown = true; show(); }
    wake();
  }, { threshold: 0.3 }).observe(stage);
  document.addEventListener('visibilitychange', wake);
})();
