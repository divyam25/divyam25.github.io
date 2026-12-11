/* Easter egg: someone is hiding behind "Leonida".
   Click them when they peek: they jetpack up, kick the weather card off-screen,
   and you shoot down incoming police astronauts until your wanted level is gone. */
(function () {
  var place = document.querySelector('.signoff__place');
  if (!place) return;

  /* ---------- Sprites (original artwork) ---------- */
  var HERO_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
    '<defs><linearGradient id="v" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#262a63"/><stop offset=".55" stop-color="#7b5cff"/><stop offset="1" stop-color="#ff4f9a"/></linearGradient></defs>' +
    '<rect x="10" y="27" width="12" height="20" rx="3" fill="#8b93a3"/>' +
    '<rect x="12" y="45" width="8" height="4" rx="1.5" fill="#5b6270"/>' +
    '<rect x="21" y="46" width="8" height="12" rx="3.5" fill="#e9ebef" stroke="#b9bfc9" stroke-width="1.5"/>' +
    '<rect x="31" y="46" width="8" height="12" rx="3.5" fill="#e9ebef" stroke="#b9bfc9" stroke-width="1.5"/>' +
    '<rect x="18" y="27" width="25" height="22" rx="7" fill="#f3f4f6" stroke="#b9bfc9" stroke-width="1.5"/>' +
    '<rect x="25" y="33" width="9" height="6" rx="1.5" fill="#ff4f9a"/>' +
    '<rect x="37" y="33" width="11" height="6" rx="3" fill="#e9ebef" stroke="#b9bfc9" stroke-width="1.5"/>' +
    '<rect x="46" y="31.5" width="13" height="5" rx="2" fill="#2a2f3a"/>' +
    '<rect x="57" y="32.5" width="4" height="3" rx="1" fill="#2fd5c7"/>' +
    '<line x1="23" y1="6" x2="21" y2="1.5" stroke="#b9bfc9" stroke-width="1.5"/><circle cx="21" cy="2" r="1.8" fill="#ff4f9a"/>' +
    '<circle cx="30" cy="17" r="13" fill="#f3f4f6" stroke="#b9bfc9" stroke-width="1.5"/>' +
    '<rect x="27" y="10" width="16" height="12" rx="6" fill="url(#v)"/>' +
    '<rect x="30" y="12" width="5" height="2.5" rx="1.2" fill="#fff" opacity=".75"/>' +
    '</svg>';

  // Police astronaut, facing left: navy suit, gold badge, siren bar on the helmet.
  var COP_SVG =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
    '<defs><linearGradient id="v" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#071020"/><stop offset="1" stop-color="#2f8cff"/></linearGradient></defs>' +
    '<g transform="translate(64 0) scale(-1 1)">' +
    '<rect x="10" y="27" width="12" height="20" rx="3" fill="#39445c"/>' +
    '<rect x="12" y="45" width="8" height="4" rx="1.5" fill="#262e3f"/>' +
    '<rect x="21" y="46" width="8" height="12" rx="3.5" fill="#1d2840" stroke="#0e1628" stroke-width="1.5"/>' +
    '<rect x="31" y="46" width="8" height="12" rx="3.5" fill="#1d2840" stroke="#0e1628" stroke-width="1.5"/>' +
    '<rect x="18" y="27" width="25" height="22" rx="7" fill="#24324f" stroke="#0e1628" stroke-width="1.5"/>' +
    '<path d="M29.5 31.5l1.4 2.9 3.1.4-2.3 2.1.6 3.1-2.8-1.5-2.8 1.5.6-3.1-2.3-2.1 3.1-.4z" fill="#f4c542"/>' +
    '<rect x="37" y="33" width="11" height="6" rx="3" fill="#1d2840" stroke="#0e1628" stroke-width="1.5"/>' +
    '<rect x="46" y="31.5" width="13" height="5" rx="2" fill="#0b0d12"/>' +
    '<rect x="57" y="32.5" width="4" height="3" rx="1" fill="#ff3b3b"/>' +
    '<circle cx="30" cy="17" r="13" fill="#2b3a5c" stroke="#0e1628" stroke-width="1.5"/>' +
    '<rect x="27" y="10" width="16" height="12" rx="6" fill="url(#v)"/>' +
    '<rect x="30" y="12" width="5" height="2.5" rx="1.2" fill="#fff" opacity=".6"/>' +
    '<rect x="24" y="1.5" width="12" height="4" rx="2" fill="#0e1628"/>' +
    '</g></svg>';

  // Just the helmet and two gloves, for peeking over the word.
  var PEEK_SVG =
    '<svg viewBox="0 0 30 30" aria-hidden="true">' +
    '<defs><linearGradient id="pv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#262a63"/><stop offset=".55" stop-color="#7b5cff"/><stop offset="1" stop-color="#ff4f9a"/></linearGradient></defs>' +
    '<line x1="10" y1="4.5" x2="8.5" y2="1.5" stroke="#b9bfc9" stroke-width="1.3"/><circle cx="8.5" cy="1.8" r="1.5" fill="#ff4f9a"/>' +
    '<circle cx="15" cy="14" r="10.5" fill="#f3f4f6" stroke="#b9bfc9" stroke-width="1.3"/>' +
    '<rect x="9" y="9" width="13" height="9" rx="4.5" fill="url(#pv)"/>' +
    '<rect x="11" y="10.5" width="4" height="2" rx="1" fill="#fff" opacity=".8"/>' +
    '<circle cx="5.5" cy="26.5" r="3" fill="#f3f4f6" stroke="#b9bfc9" stroke-width="1.2"/>' +
    '<circle cx="24.5" cy="26.5" r="3" fill="#f3f4f6" stroke="#b9bfc9" stroke-width="1.2"/>' +
    '</svg>';

  function sprite(svg) {
    var i = new Image();
    i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    return i;
  }
  var heroImg = sprite(HERO_SVG), copImg = sprite(COP_SVG);

  /* ---------- Peeking ---------- */
  var peek = document.createElement('button');
  peek.type = 'button';
  peek.className = 'peek';
  peek.setAttribute('aria-label', 'Someone is hiding here');
  peek.innerHTML = PEEK_SVG;
  place.appendChild(peek);

  var peekTimer = null, busy = false;
  function schedulePeek() {
    clearTimeout(peekTimer);
    peekTimer = setTimeout(function () {
      if (busy) return;
      peek.classList.add('is-peeking');
      setTimeout(function () { peek.classList.remove('is-peeking'); schedulePeek(); }, 1600 + Math.random() * 900);
    }, 2600 + Math.random() * 3600);
  }
  schedulePeek();

  /* ---------- Stage: overlay canvas and HUD ---------- */
  var layer = document.createElement('canvas');
  layer.className = 'game-layer';
  layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);
  var ctx = layer.getContext('2d');

  var STAR = '<svg viewBox="0 0 24 24"><path d="M12 2.6l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.9l-5.8 3.2 1.4-6.4-4.9-4.4 6.5-.7z"/></svg>';
  var wanted = document.createElement('div');
  wanted.className = 'wanted';
  wanted.setAttribute('aria-hidden', 'true');
  for (var s = 0; s < 6; s++) wanted.insertAdjacentHTML('beforeend', '<span class="star">' + STAR + '</span>');
  document.body.appendChild(wanted);
  var starEls = wanted.querySelectorAll('.star');

  var hint = document.createElement('div');
  hint.className = 'game-hint';
  hint.setAttribute('role', 'status');
  document.body.appendChild(hint);

  var passed = document.createElement('div');
  passed.className = 'passed';
  passed.setAttribute('role', 'status');
  passed.innerHTML = '<p class="passed__title">Mission passed</p><p class="passed__sub">Respect +</p>';
  document.body.appendChild(passed);

  // Cutscene-style subtitle.
  var subtitle = document.createElement('p');
  subtitle.className = 'subtitle';
  subtitle.setAttribute('role', 'status');
  document.body.appendChild(subtitle);
  var subTimer = null, speaking = false;
  function say(line, ms) {
    subtitle.textContent = line;
    speaking = true;
    placeSubtitle();
    subtitle.classList.add('is-on');
    clearTimeout(subTimer);
    subTimer = setTimeout(hush, ms);
  }
  function hush() {
    clearTimeout(subTimer);
    speaking = false;
    subtitle.classList.remove('is-on');
  }
  // Keep the line just in front of the astronaut's visor as it bobs.
  function placeSubtitle() {
    var x = player.x + player.s * 0.62, y = player.y - player.s * 0.22;
    subtitle.style.left = Math.round(x) + 'px';
    subtitle.style.top = Math.round(y) + 'px';
    subtitle.style.maxWidth = Math.max(140, W - x - 16) + 'px';
  }

  var W = 0, H = 0, dpr = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; H = window.innerHeight;
    layer.width = Math.round(W * dpr); layer.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', function () { if (state !== 'idle') resize(); });

  /* ---------- Game state ---------- */
  var state = 'idle', stateT = 0, clock = 0, last = 0, raf = 0;
  var player = { x: 0, y: 0, s: 56, rot: 0, ty: 0 };
  var from = null, to = null, home = null;
  var enemies = [], bullets = [], sparks = [];
  var stars = 6, kills = 0, spawnT = 0, fireT = 0, firing = false, flash = 0;
  var keys = {};
  var KILLS_PER_STAR = 3;
  var weather = document.querySelector('.wx');
  var kicked = null;

  function setState(s) { state = s; stateT = 0; }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function bez(a, c, b, t) { var u = 1 - t; return u * u * a + 2 * u * t * c + t * t * b; }
  function playTop() { return 96; }
  function playBottom() { return H - 46; }

  function renderStars(changed, kind) {
    starEls.forEach(function (el, i) {
      el.classList.toggle('is-off', i >= stars);
      el.classList.remove('is-lost', 'is-gained');
    });
    if (changed != null && starEls[changed]) {
      void starEls[changed].offsetWidth;
      starEls[changed].classList.add(kind === 'gain' ? 'is-gained' : 'is-lost');
    }
  }

  function start() {
    if (state !== 'idle') return;
    busy = true;
    clearTimeout(peekTimer);
    peek.classList.remove('is-peeking');
    resize();
    var r = peek.getBoundingClientRect();
    home = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    var wr = weather && !weather.hidden && weather.offsetParent ? weather.getBoundingClientRect() : null;
    to = wr ? { x: wr.left + Math.min(110, wr.width / 3), y: wr.top + wr.height / 2 } : { x: Math.max(90, W * 0.16), y: H * 0.5 };
    from = home;
    player.x = from.x; player.y = from.y; player.s = 26; player.rot = 0; player.ty = to.y;
    enemies = []; bullets = []; sparks = [];
    stars = 6; kills = 0; spawnT = 1.0; fireT = 0; flash = 0;
    peek.classList.add('is-gone');
    layer.classList.add('is-on');
    setState('launch');
    last = performance.now();
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(loop);
  }

  function kickWeather() {
    if (!weather || weather.hidden || !weather.offsetParent) return;
    kicked = weather.animate([
      { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
      { transform: 'translate(-8vw,-6vh) rotate(-8deg)', opacity: 1, offset: 0.25 },
      { transform: 'translate(-130vw,-42vh) rotate(-38deg)', opacity: 1 }
    ], { duration: 750, easing: 'cubic-bezier(.4,0,.9,.6)', fill: 'forwards' });
  }

  function returnWeather() {
    if (!kicked) return;
    var back = weather.animate([
      { transform: 'translate(-40vw,-60vh) rotate(-14deg)', opacity: 0 },
      { transform: 'translate(0,6px) rotate(1deg)', opacity: 1, offset: 0.8 },
      { transform: 'translate(0,0) rotate(0deg)', opacity: 1 }
    ], { duration: 800, easing: 'cubic-bezier(.2,.8,.2,1)' });
    kicked.cancel();
    kicked = null;
    back.onfinish = function () { back.cancel(); };
  }

  function beginPlay() {
    document.body.classList.add('is-gaming');
    wanted.classList.add('is-on');
    renderStars();
    var touch = window.matchMedia('(pointer: coarse)').matches;
    hint.innerHTML = '<span>' + (touch ? 'Tap to move and fire' : 'Move to aim · hold to fire') + '</span>' +
      '<button type="button" class="game-hint__leave">Leave</button>';
    hint.classList.add('is-on');
    layer.classList.add('is-live');
    setState('play');
  }

  function goHome(won) {
    layer.classList.remove('is-live');
    hint.classList.remove('is-on');
    firing = false;
    if (won) {
      passed.classList.remove('is-on'); void passed.offsetWidth; passed.classList.add('is-on');
      setState('passed');
    } else {
      startReturn();
    }
  }

  function startReturn() {
    hush();
    wanted.classList.remove('is-on');
    document.body.classList.remove('is-gaming');
    from = { x: player.x, y: player.y };
    var r = peek.getBoundingClientRect();
    home = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    returnWeather();
    setState('return');
  }

  function finish() {
    setState('idle');
    cancelAnimationFrame(raf);
    ctx.clearRect(0, 0, W, H);
    layer.classList.remove('is-on');
    passed.classList.remove('is-on');
    peek.classList.remove('is-gone');
    busy = false;
    schedulePeek();
  }

  /* ---------- Input ---------- */
  hint.addEventListener('click', function (e) {
    if (e.target.closest('.game-hint__leave') && state === 'play') goHome(false);
  });
  peek.addEventListener('click', function (e) { e.stopPropagation(); start(); });

  function pointerY(e) { player.ty = Math.max(playTop(), Math.min(playBottom(), e.clientY)); }
  layer.addEventListener('pointermove', function (e) { if (state === 'play') pointerY(e); });
  layer.addEventListener('pointerdown', function (e) {
    if (state !== 'play') return;
    e.preventDefault();
    pointerY(e);
    firing = true;
    fire();
  });
  window.addEventListener('pointerup', function () { firing = false; });
  layer.addEventListener('pointerleave', function () { firing = false; });

  document.addEventListener('keydown', function (e) {
    if (state === 'idle') return;
    if (e.key === 'Escape' && state === 'play') { goHome(false); return; }
    if (state !== 'play') return;
    if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'ArrowDown') e.preventDefault();
    keys[e.key.toLowerCase()] = true;
    if (e.key === ' ' && !e.repeat) fire();
  });
  document.addEventListener('keyup', function (e) { keys[e.key.toLowerCase()] = false; });

  function fire() {
    if (fireT > 0) return;
    fireT = 0.16;
    bullets.push({ x: player.x + player.s * 0.45, y: player.y + player.s * 0.03, vx: 980 });
  }

  function burst(x, y, n, palette) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, v = 80 + Math.random() * 220;
      sparks.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.5 + Math.random() * 0.4, max: 0.9,
        r: 1.5 + Math.random() * 2.5, c: palette[i % palette.length] });
    }
  }

  /* ---------- Update ---------- */
  function update(dt) {
    stateT += dt; clock += dt;
    fireT = Math.max(0, fireT - dt);
    flash = Math.max(0, flash - dt);

    if (state === 'launch') {
      var t = Math.min(1, stateT / 1.1), e = ease(t);
      var cx = (from.x + to.x) / 2 + 60, cy = Math.min(from.y, to.y) - 220;
      var px = player.x, py = player.y;
      player.x = bez(from.x, cx, to.x, e);
      player.y = bez(from.y, cy, to.y, e);
      player.s = 26 + (66 - 26) * Math.min(1, t * 2);
      player.rot = Math.max(-0.6, Math.min(0.6, (player.x - px) * 0.02 + (player.y - py) * 0.01));
      if (t >= 1) { kickWeather(); say('Ah shit, here we go again.', 3200); setState('kick'); }
    } else if (state === 'kick') {
      player.rot = Math.sin(Math.min(1, stateT / 0.45) * Math.PI) * -0.7;
      if (stateT > 0.7) beginPlay();
    } else if (state === 'play') {
      if (keys['arrowup'] || keys['w']) player.ty -= 420 * dt;
      if (keys['arrowdown'] || keys['s']) player.ty += 420 * dt;
      player.ty = Math.max(playTop(), Math.min(playBottom(), player.ty));
      player.y += (player.ty - player.y) * Math.min(1, dt * 9);
      player.rot = (player.ty - player.y) * 0.004;
      if (firing || keys[' ']) fire();

      spawnT -= dt;
      var maxCops = stars + 2;
      if (spawnT <= 0 && enemies.length < maxCops) {
        spawnT = Math.max(0.55, 2.2 - stars * 0.27) * (0.7 + Math.random() * 0.6);
        var y = playTop() + 20 + Math.random() * (playBottom() - playTop() - 40);
        enemies.push({ x: W + 40, y: y, by: y, ph: Math.random() * 6, sp: 110 + stars * 18 + Math.random() * 50, s: 56 });
      }
      step(dt);
      if (speaking && enemies.some(function (en) { return en.x < W - 30; })) hush();
      if (stars <= 0) {
        enemies.forEach(function (en) { en.flee = true; });
        goHome(true);
      }
    } else if (state === 'passed') {
      player.y += Math.sin(clock * 3) * 0.3;
      player.rot *= 0.9;
      step(dt);
      if (stateT > 3.8) startReturn();
    } else if (state === 'return') {
      var t2 = Math.min(1, stateT / 1.1), e2 = ease(t2);
      var cx2 = (from.x + home.x) / 2 + 80, cy2 = Math.min(from.y, home.y) - 160;
      player.x = bez(from.x, cx2, home.x, e2);
      player.y = bez(from.y, cy2, home.y, e2);
      player.s = 66 - (66 - 22) * Math.max(0, (t2 - 0.5) * 2);
      player.rot = 0.3 * Math.sin(t2 * Math.PI);
      step(dt);
      if (t2 >= 1) finish();
    }
  }

  // Bullets, cops, collisions and sparks.
  function step(dt) {
    var i, j;
    for (i = bullets.length - 1; i >= 0; i--) {
      bullets[i].x += bullets[i].vx * dt;
      if (bullets[i].x > W + 30) bullets.splice(i, 1);
    }
    for (i = enemies.length - 1; i >= 0; i--) {
      var en = enemies[i];
      if (en.flee) { en.x += 520 * dt; en.y -= 60 * dt; if (en.x > W + 80) enemies.splice(i, 1); continue; }
      en.x -= en.sp * dt;
      en.y = en.by + Math.sin(clock * 2.2 + en.ph) * 18;
      if (en.x < -60) { enemies.splice(i, 1); continue; }
      var hit = false;
      for (j = bullets.length - 1; j >= 0; j--) {
        if (Math.abs(bullets[j].x - en.x) < 24 && Math.abs(bullets[j].y - en.y) < 27) {
          bullets.splice(j, 1); hit = true; break;
        }
      }
      if (hit) {
        burst(en.x, en.y, 16, ['#ff4f9a', '#2fd5c7', '#f4c542', '#7b5cff', '#ffffff']);
        enemies.splice(i, 1);
        kills++;
        if (kills >= KILLS_PER_STAR && stars > 0) { kills = 0; stars--; renderStars(stars, 'lose'); }
        continue;
      }
      if (state === 'play' && Math.hypot(en.x - player.x, en.y - player.y) < 42) {
        burst(en.x, en.y, 12, ['#ff3b3b', '#2f8cff', '#ffffff']);
        enemies.splice(i, 1);
        flash = 0.35;
        kills = 0;
        if (stars < 6) { stars++; renderStars(stars - 1, 'gain'); }
      }
    }
    for (i = sparks.length - 1; i >= 0; i--) {
      var p = sparks[i];
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96; p.vy = p.vy * 0.96 + 60 * dt;
      if (p.life <= 0) sparks.splice(i, 1);
    }
  }

  /* ---------- Draw ---------- */
  function flame(x, y, s, dir) {
    var len = s * (0.22 + Math.random() * 0.12);
    var g = ctx.createLinearGradient(x, y, x - dir * len * 0.35, y + len);
    g.addColorStop(0, 'rgba(255,240,180,.95)');
    g.addColorStop(0.4, 'rgba(255,150,70,.85)');
    g.addColorStop(1, 'rgba(255,79,154,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.07, y);
    ctx.quadraticCurveTo(x - dir * len * 0.2, y + len * 0.6, x - dir * len * 0.35, y + len);
    ctx.quadraticCurveTo(x + dir * len * 0.05, y + len * 0.5, x + s * 0.07, y);
    ctx.closePath();
    ctx.fill();
  }

  function drawSprite(img, x, y, s, rot, dir) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    // Jetpack nozzle sits at (16, 49) in the 64px sprite; mirrored for cops.
    flame(dir * (16 - 32) / 64 * s, (49 - 32) / 64 * s, s, dir);
    if (img.complete) ctx.drawImage(img, -s / 2, -s / 2, s, s);
    ctx.restore();
  }

  function siren(x, y, s) {
    var on = Math.floor(clock * 7) % 2 === 0;
    var bx = x, by = y - s * 0.455;
    ctx.save();
    ctx.shadowBlur = 10;
    ctx.fillStyle = on ? '#ff2e3c' : 'rgba(255,46,60,.25)';
    ctx.shadowColor = '#ff2e3c';
    ctx.beginPath(); ctx.arc(bx + s * 0.06, by, s * 0.045, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = on ? 'rgba(47,140,255,.25)' : '#2f8cff';
    ctx.shadowColor = '#2f8cff';
    ctx.beginPath(); ctx.arc(bx - s * 0.06, by, s * 0.045, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Police lights wash the screen edges while you're wanted.
    if ((state === 'play' || state === 'kick') && stars > 0) {
      var red = Math.floor(clock * 3) % 2 === 0, a = 0.05 + 0.025 * stars;
      var gL = ctx.createLinearGradient(0, 0, W * 0.25, 0);
      gL.addColorStop(0, red ? 'rgba(255,46,60,' + a + ')' : 'rgba(47,140,255,' + a + ')');
      gL.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gL; ctx.fillRect(0, 0, W * 0.25, H);
      var gR = ctx.createLinearGradient(W, 0, W * 0.75, 0);
      gR.addColorStop(0, red ? 'rgba(47,140,255,' + a + ')' : 'rgba(255,46,60,' + a + ')');
      gR.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gR; ctx.fillRect(W * 0.75, 0, W * 0.25, H);
    }
    if (flash > 0) {
      ctx.fillStyle = 'rgba(255,46,60,' + (flash * 0.5).toFixed(3) + ')';
      ctx.fillRect(0, 0, W, H);
    }

    ctx.save();
    ctx.shadowBlur = 12; ctx.shadowColor = '#2fd5c7';
    ctx.strokeStyle = '#7ff3e8'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    bullets.forEach(function (b) { ctx.beginPath(); ctx.moveTo(b.x - 16, b.y); ctx.lineTo(b.x, b.y); ctx.stroke(); });
    ctx.restore();

    enemies.forEach(function (en) {
      drawSprite(copImg, en.x, en.y, en.s, Math.sin(clock * 2.2 + en.ph) * 0.08, -1);
      siren(en.x, en.y, en.s);
    });

    if (state !== 'idle') {
      var bob = state === 'play' || state === 'passed' || state === 'kick' ? Math.sin(clock * 3.2) * 3 : 0;
      drawSprite(heroImg, player.x, player.y + bob, player.s, player.rot, 1);
    }

    sparks.forEach(function (p) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  function followSubtitle() { if (speaking) placeSubtitle(); }

  function loop(now) {
    if (state === 'idle') return;
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!document.hidden) { update(dt); draw(); followSubtitle(); }
    raf = requestAnimationFrame(loop);
  }
})();
