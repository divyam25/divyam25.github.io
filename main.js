/* Theme toggle, nav state, scroll reveal, and an animated isobar field in the hero. */
(function () {
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Theme ---------- */
  var themeBtn = document.querySelector('.theme');
  themeBtn.addEventListener('click', function () {
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    localStorage.setItem('theme', next);
    document.dispatchEvent(new Event('themechange'));
  });

  /* ---------- Last updated (from the server's Last-Modified time) ---------- */
  (function () {
    var el = document.querySelector('.updated');
    if (!el || !window.fetch) return;
    fetch(location.pathname, { method: 'HEAD', cache: 'no-cache' }).then(function (res) {
      var header = res.headers.get('Last-Modified');
      if (header) show(new Date(header));
    }).catch(function () {});

    function show(when) {
    if (isNaN(when)) return;
    var date = when.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    var time = when.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' });
    el.querySelector('.updated__text').innerHTML =
      '<span class="updated__long">Updated ' + date + ', ' + time + '</span>' +
      '<span class="updated__short">' + date + '</span>';
    el.title = 'Last updated ' + when.toString();
    el.hidden = false;
    }
  })();

  /* ---------- Toast ---------- */
  var toast = (function () {
    var el = document.querySelector('.toast'), timer;
    return function (html, ms) {
      if (!el) return;
      el.innerHTML = html;
      el.classList.remove('is-on'); void el.offsetWidth; el.classList.add('is-on');
      clearTimeout(timer);
      timer = setTimeout(function () { el.classList.remove('is-on'); }, ms || 3000);
    };
  })();

  /* ---------- Live weather (Open-Meteo, no key). London, unless you know where else to look. ---------- */
  (function () {
    var box = document.querySelector('.wx');
    if (!box || !window.fetch) return;
    var CITIES = [
      { name: 'London', lat: 51.5072, lon: -0.1276, tz: 'Europe/London' },
      { name: 'Vice City', lat: 25.7617, lon: -80.1918, tz: 'America/New_York' }
    ];
    var idx = 0, cache = {};
    var place = box.querySelector('.wx__place'), clock = box.querySelector('.wx__clock');

    function url(c) {
      return 'https://api.open-meteo.com/v1/forecast?latitude=' + c.lat + '&longitude=' + c.lon +
        '&current=temperature_2m,pressure_msl,wind_speed_10m,wind_direction_10m,weather_code' +
        '&hourly=temperature_2m&forecast_hours=24&timezone=' + encodeURIComponent(c.tz);
    }
    function condition(c) {
      if (c === 0) return 'Clear';
      if (c <= 2) return 'Partly cloudy';
      if (c === 3) return 'Overcast';
      if (c === 45 || c === 48) return 'Fog';
      if (c >= 51 && c <= 57) return 'Drizzle';
      if (c >= 61 && c <= 67) return 'Rain';
      if (c >= 71 && c <= 77) return 'Snow';
      if (c >= 80 && c <= 82) return 'Showers';
      if (c === 85 || c === 86) return 'Snow showers';
      if (c >= 95) return 'Thunderstorm';
      return '';
    }
    function compass(deg) { return ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(deg / 45) % 8]; }

    function spark(temps) {
      var W = 280, H = 44, pad = 5;
      var lo = Math.min.apply(null, temps), hi = Math.max.apply(null, temps), span = (hi - lo) || 1;
      var pts = temps.map(function (t, i) {
        return [(i / (temps.length - 1)) * W, pad + (1 - (t - lo) / span) * (H - 2 * pad)];
      });
      var line = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('');
      var area = line + 'L' + W + ' ' + H + 'L0 ' + H + 'Z';
      var c = 'rgb(var(--contour))';
      return '<defs><linearGradient id="wx-fill" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0" style="stop-color:' + c + ';stop-opacity:.22"/><stop offset="1" style="stop-color:' + c + ';stop-opacity:0"/></linearGradient></defs>' +
        '<path d="' + area + '" fill="url(#wx-fill)"/>' +
        '<path d="' + line + '" fill="none" style="stroke:' + c + '" stroke-width="1.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>' +
        '<circle cx="' + pts[0][0] + '" cy="' + pts[0][1].toFixed(1) + '" r="3" style="fill:' + c + '"/>';
    }

    function tick() {
      clock.textContent = new Date().toLocaleTimeString('en-US', {
        hour: '2-digit', minute: '2-digit', hour12: false, timeZone: CITIES[idx].tz, timeZoneName: 'short'
      });
    }

    function render(d) {
      var now = d.current, temps = d.hourly.temperature_2m;
      if (!now || !temps || temps.length < 2) return;
      place.textContent = CITIES[idx].name;
      tick();
      box.querySelector('.wx__temp').textContent = now.temperature_2m.toFixed(1) + '°';
      box.querySelector('.wx__pres').textContent = now.pressure_msl.toFixed(1) + ' hPa';
      box.querySelector('.wx__wind').textContent = compass(now.wind_direction_10m) + ' ' + Math.round(now.wind_speed_10m) + ' km/h';
      box.querySelector('.wx__cond').textContent = condition(now.weather_code);
      box.querySelector('.wx__range').textContent =
        Math.min.apply(null, temps).toFixed(1) + '° – ' + Math.max.apply(null, temps).toFixed(1) + '°';
      box.querySelector('.wx__spark').innerHTML = spark(temps);
      box.setAttribute('aria-label', 'Current weather in ' + CITIES[idx].name);
      box.hidden = false;
      box.classList.remove('is-swapping');
    }

    function load(i) {
      if (cache[i]) { idx = i; render(cache[i]); return; }
      fetch(url(CITIES[i])).then(function (r) { return r.ok ? r.json() : Promise.reject(); })
        .then(function (d) { cache[i] = d; idx = i; render(d); })
        .catch(function () { box.classList.remove('is-swapping'); });
    }

    box.querySelector('.wx__where').addEventListener('click', function () {
      box.classList.add('is-swapping');
      var next = idx ? 0 : 1;
      setTimeout(function () { load(next); }, 250);
    });
    setInterval(tick, 30000);
    load(0);
  })();

  /* ---------- Old habits ---------- */
  (function () {
    var typed = '';
    document.addEventListener('keydown', function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey || !e.key || e.key.length !== 1) return;
      typed = (typed + e.key.toUpperCase()).slice(-16);
      if (typed.slice(-7) === 'HESOYAM') {
        typed = '';
        toast('<strong>Cheat activated</strong>', 2600);
        document.dispatchEvent(new Event('sunset'));
      }
    });
    try {
      console.log('%cWelcome to Leonida.', 'font: 600 20px Geist, system-ui, sans-serif; color: #ff4f9a; text-shadow: 0 0 14px rgba(255,79,154,.45); padding: 4px 0');
      console.log('%cFellow fan? Old habits still work here. Try the one that fixed everything in San Andreas.', 'font: 12px "Geist Mono", ui-monospace, monospace; color: #8b9099');
    } catch (err) {}
  })();

  /* ---------- Load-in ---------- */
  if (!reduceMotion.matches) {
    var items = document.querySelectorAll('.intro > *, .traj li');
    items.forEach(function (el, i) { el.classList.add('reveal'); el.style.transitionDelay = (80 + i * 60) + 'ms'; });
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { items.forEach(function (el) { el.classList.add('is-in'); }); });
    });
  }

  /* ---------- Timeline cards ---------- */
  var MONO = 'font-family="Geist Mono, ui-monospace, monospace"';

  function svg(inner, defs) {
    return '<svg viewBox="0 0 330 132" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">' +
      (defs ? '<defs>' + defs + '</defs>' : '') + inner + '</svg>';
  }

  // Thermogram: warm blobs, a colour scale and viewfinder corners.
  function artThermal() {
    var defs =
      '<radialGradient id="th-g"><stop offset="0" stop-color="#fff6c2"/><stop offset=".22" stop-color="#ffc04d"/><stop offset=".48" stop-color="#ff6a3d"/><stop offset=".74" stop-color="#b3246b"/><stop offset="1" stop-color="#3a0d3f" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="th-bar" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3a0d3f"/><stop offset=".35" stop-color="#b3246b"/><stop offset=".65" stop-color="#ff6a3d"/><stop offset=".85" stop-color="#ffc04d"/><stop offset="1" stop-color="#fff6c2"/></linearGradient>' +
      '<filter id="th-blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>';
    var c = 'stroke="#7a4d62" stroke-width="1.5" fill="none"';
    return svg(
      '<g filter="url(#th-blur)">' +
        '<ellipse cx="128" cy="70" rx="74" ry="50" fill="url(#th-g)"><animate attributeName="rx" values="74;80;74" dur="5s" repeatCount="indefinite"/></ellipse>' +
        '<ellipse cx="206" cy="60" rx="56" ry="44" fill="url(#th-g)" opacity=".9"><animate attributeName="ry" values="44;38;44" dur="6.5s" repeatCount="indefinite"/></ellipse>' +
        '<ellipse cx="168" cy="100" rx="40" ry="20" fill="url(#th-g)" opacity=".55"/>' +
      '</g>' +
      '<path d="M16 26V16h10M314 26V16h-10M16 106v10h10M314 106v10h-10" ' + c + '/>' +
      '<rect x="292" y="30" width="5" height="72" rx="2.5" fill="url(#th-bar)"/>' +
      '<g ' + MONO + ' font-size="8" fill="#b88a9f"><text x="286" y="35" text-anchor="end">37°</text><text x="286" y="103" text-anchor="end">29°</text></g>',
      defs
    );
  }

  // Code editor: numbered lines of "code" and a blinking cursor.
  function artCode() {
    var lines = [
      [0, [[40, '#ff6b6b'], [70, '#6e7681']]],
      [1, [[28, '#c9d1d9'], [54, '#79c0ff']]],
      [1, [[36, '#ff6b6b'], [22, '#c9d1d9'], [64, '#6e7681']]],
      [2, [[50, '#79c0ff'], [30, '#c9d1d9']]],
      [2, [[24, '#c9d1d9'], [80, '#a5d6a7']]],
      [1, [[18, '#ff6b6b']]],
      [0, [[30, '#6e7681']]]
    ];
    var out = '', y = 20;
    lines.forEach(function (ln, i) {
      out += '<text x="22" y="' + (y + 5) + '" ' + MONO + ' font-size="8" fill="#3d444d" text-anchor="end">' + (i + 1) + '</text>';
      var x = 34 + ln[0] * 16;
      ln[1].forEach(function (tok) {
        out += '<rect x="' + x + '" y="' + y + '" width="' + tok[0] + '" height="6" rx="3" fill="' + tok[1] + '" opacity=".85"/>';
        x += tok[0] + 6;
      });
      if (i === 5) {
        out += '<rect x="' + (x + 2) + '" y="' + (y - 2) + '" width="2" height="10" fill="#ff6b6b"><animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.5;.5;1" dur="1.1s" repeatCount="indefinite"/></rect>';
      }
      y += 14;
    });
    out += '<g transform="translate(262 34)" fill="none" stroke="#3d444d" stroke-width="1.5">' +
      '<ellipse cx="20" cy="8" rx="20" ry="7"/><path d="M0 8v40c0 4 9 7 20 7s20-3 20-7V8"/><path d="M0 22c0 4 9 7 20 7s20-3 20-7M0 35c0 4 9 7 20 7s20-3 20-7"/></g>';
    return svg(out);
  }

  // Wireframe sphere that rotates.
  function artSphere() {
    var cx = 165, cy = 62, r = 44, out = '', i, k;
    var defs = '<radialGradient id="sp-g" cx=".35" cy=".3"><stop offset="0" stop-color="#4fcf9f" stop-opacity=".35"/><stop offset="1" stop-color="#4fcf9f" stop-opacity="0"/></radialGradient>';
    out += '<ellipse cx="' + cx + '" cy="118" rx="46" ry="5" fill="#4fcf9f" opacity=".12"/>';
    out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="url(#sp-g)" stroke="#4fcf9f" stroke-opacity=".9" stroke-width="1.2"/>';
    [-60, -30, 0, 30, 60].forEach(function (d) {
      var p = d * Math.PI / 180, rx = r * Math.cos(p);
      out += '<ellipse cx="' + cx + '" cy="' + (cy + r * Math.sin(p)).toFixed(1) + '" rx="' + rx.toFixed(1) + '" ry="' + (rx * 0.22).toFixed(1) + '" fill="none" stroke="#4fcf9f" stroke-opacity=".45"/>';
    });
    var samples = [];
    for (k = 0; k <= 24; k++) samples.push((r * Math.abs(Math.cos(k / 24 * Math.PI))).toFixed(1));
    var vals = samples.join(';'), n = 6, dur = 9;
    for (i = 0; i < n; i++) {
      out += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + r + '" ry="' + r + '" fill="none" stroke="#4fcf9f" stroke-opacity=".55">' +
        '<animate attributeName="rx" values="' + vals + '" dur="' + dur + 's" begin="-' + (i * dur / n).toFixed(2) + 's" repeatCount="indefinite"/></ellipse>';
    }
    out += '<g fill="#4fcf9f" opacity=".5"><circle cx="40" cy="28" r="1.5"/><circle cx="64" cy="96" r="1.5"/><circle cx="270" cy="34" r="1.5"/><circle cx="292" cy="90" r="1.5"/></g>';
    return svg(out, defs);
  }

  // Film strip denoising from static into a scene.
  function artFilm() {
    var defs = '<filter id="nz" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="7"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 1"/></feComponentTransfer></filter>';
    var out = '', w = 52, gap = 8, x0 = 17, y0 = 26, h = 80, i;
    out += '<rect x="8" y="12" width="314" height="108" rx="6" fill="#1d1729"/>';
    for (i = 0; i < 26; i++) {
      out += '<rect x="' + (14 + i * 12) + '" y="16" width="6" height="4" rx="1" fill="#0f0c16"/><rect x="' + (14 + i * 12) + '" y="112" width="6" height="4" rx="1" fill="#0f0c16"/>';
    }
    for (i = 0; i < 5; i++) {
      var x = x0 + i * (w + gap), s = i / 4;
      defs += '<clipPath id="fc' + i + '"><rect x="' + x + '" y="' + y0 + '" width="' + w + '" height="' + h + '" rx="3"/></clipPath>';
      out += '<g clip-path="url(#fc' + i + ')">' +
        '<rect x="' + x + '" y="' + y0 + '" width="' + w + '" height="' + h + '" fill="#2a1f3d"/>' +
        '<g opacity="' + (0.15 + 0.85 * s).toFixed(2) + '">' +
          '<circle cx="' + (x + 34) + '" cy="' + (y0 + 26) + '" r="9" fill="#ffcf8a"/>' +
          '<path d="M' + x + ' ' + (y0 + h) + 'L' + (x + 16) + ' ' + (y0 + 46) + 'L' + (x + 28) + ' ' + (y0 + 58) + 'L' + (x + 40) + ' ' + (y0 + 40) + 'L' + (x + w) + ' ' + (y0 + 62) + 'V' + (y0 + h) + 'Z" fill="#a98bff"/>' +
          '<path d="M' + x + ' ' + (y0 + h) + 'L' + (x + 22) + ' ' + (y0 + 62) + 'L' + (x + w) + ' ' + (y0 + 70) + 'V' + (y0 + h) + 'Z" fill="#6d55c9"/>' +
        '</g>' +
        '<rect x="' + x + '" y="' + y0 + '" width="' + w + '" height="' + h + '" filter="url(#nz)" opacity="' + (0.95 * (1 - s)).toFixed(2) + '"/>' +
      '</g>';
    }
    out += '<rect x="' + x0 + '" y="' + (y0 - 1) + '" width="' + w + '" height="' + (h + 2) + '" rx="3" fill="none" stroke="#a98bff" stroke-width="1.5">' +
      '<animate attributeName="x" values="' + [0, 1, 2, 3, 4, 4].map(function (k) { return x0 + k * (w + gap); }).join(';') + '" dur="4s" calcMode="discrete" repeatCount="indefinite"/></rect>';
    return svg(out, defs);
  }

  // Onion-skinned walk cycle with motion-capture keypoints.
  function artMotion() {
    var out = '<line x1="14" y1="112" x2="316" y2="112" stroke="#5cc8dc" stroke-opacity=".25" stroke-dasharray="2 4"/>';
    function P(x, y, a, l) { return [x + l * Math.sin(a), y + l * Math.cos(a)]; }
    for (var i = 0; i < 6; i++) {
      var x = 44 + i * 48, ph = i * 0.17 * Math.PI * 2, sw = 0.5 * Math.sin(ph);
      var hip = [x, 74], sh = [x + 3, 48], neck = [x + 3, 44], head = [x + 4, 35];
      var parts = [], joints = [hip, sh, head];
      [sw, -sw].forEach(function (a) {
        var knee = P(hip[0], hip[1], a, 19);
        var foot = P(knee[0], knee[1], a - 0.2 - 0.6 * Math.max(0, -a), 19);
        parts.push([hip, knee], [knee, foot]); joints.push(knee, foot);
      });
      [-0.7 * sw, 0.7 * sw].forEach(function (b) {
        var el = P(sh[0], sh[1], b, 13);
        var hand = P(el[0], el[1], b + 0.6, 12);
        parts.push([sh, el], [el, hand]); joints.push(el, hand);
      });
      parts.push([hip, neck]);
      var op = (0.14 + i * 0.17).toFixed(2), last = i === 5;
      out += '<g stroke="#5cc8dc" stroke-width="' + (last ? 2.2 : 1.6) + '" stroke-linecap="round" fill="none" opacity="' + op + '">';
      parts.forEach(function (s) { out += '<line x1="' + s[0][0].toFixed(1) + '" y1="' + s[0][1].toFixed(1) + '" x2="' + s[1][0].toFixed(1) + '" y2="' + s[1][1].toFixed(1) + '"/>'; });
      out += '<circle cx="' + head[0] + '" cy="' + head[1] + '" r="6"/></g>';
      if (last) {
        joints.forEach(function (j) { out += '<circle cx="' + j[0].toFixed(1) + '" cy="' + j[1].toFixed(1) + '" r="2.4" fill="#0d1619" stroke="#e8fbff" stroke-width="1.2"/>'; });
      }
    }
    return svg(out);
  }

  // Synoptic chart: isobars around a high and a low.
  function artWeather() {
    var out = '<g><animateTransform attributeName="transform" type="translate" values="0 0;8 -3;0 0" dur="12s" repeatCount="indefinite"/>';
    [16, 32, 48, 66, 86].forEach(function (r, i) {
      out += '<ellipse cx="96" cy="66" rx="' + r + '" ry="' + (r * 0.72) + '" transform="rotate(-12 96 66)" fill="none" stroke="#82a6ff" stroke-opacity="' + (0.75 - i * 0.12) + '"/>';
    });
    [12, 26, 42, 58].forEach(function (r, i) {
      out += '<ellipse cx="244" cy="70" rx="' + r + '" ry="' + (r * 0.8) + '" transform="rotate(18 244 70)" fill="none" stroke="#82a6ff" stroke-opacity="' + (0.75 - i * 0.14) + '"/>';
    });
    out += '<text x="96" y="71" ' + MONO + ' font-size="13" font-weight="500" fill="#e6edff" text-anchor="middle">H</text>';
    out += '<text x="244" y="75" ' + MONO + ' font-size="13" font-weight="500" fill="#82a6ff" text-anchor="middle">L</text></g>';
    var tri = '';
    for (var k = 0; k < 5; k++) {
      var y = 14 + k * 24, x = 172 + Math.sin(k * 0.9) * 8;
      tri += '<path d="M' + x.toFixed(1) + ' ' + y + 'l7 5l-7 5z" fill="#82a6ff"/>';
    }
    out += '<path d="M172 8C182 40 162 70 176 124" fill="none" stroke="#82a6ff" stroke-width="1.5" opacity=".7"/>' + tri;
    out += '<g ' + MONO + ' font-size="8" fill="#5f74a8"><text x="14" y="122">1024</text><text x="290" y="122">996</text></g>';
    return svg(out);
  }

  // Oscilloscope: a travelling sine over a square wave.
  function artSignal() {
    var out = '', x, d = '';
    for (x = 22; x < 330; x += 22) out += '<line x1="' + x + '" y1="0" x2="' + x + '" y2="132" stroke="#f2c14e" stroke-opacity=".08"/>';
    for (x = 22; x < 132; x += 22) out += '<line x1="0" y1="' + x + '" x2="330" y2="' + x + '" stroke="#f2c14e" stroke-opacity=".08"/>';
    for (x = 0; x <= 460; x += 3) d += (x ? 'L' : 'M') + x + ' ' + (48 + 22 * Math.sin(x / 18)).toFixed(1);
    out += '<g><animateTransform attributeName="transform" type="translate" values="0 0;-113.1 0" dur="3s" repeatCount="indefinite"/>' +
      '<path d="' + d + '" fill="none" stroke="#f2c14e" stroke-width="1.8"/></g>';
    var sq = 'M0 100';
    for (x = 0; x < 330; x += 48) sq += 'H' + (x + 24) + 'V84H' + (x + 48) + 'V100';
    out += '<path d="' + sq + '" fill="none" stroke="#f2c14e" stroke-opacity=".45" stroke-width="1.4"/>';
    out += '<g ' + MONO + ' font-size="8" fill="#8a7a4a"><text x="10" y="14">CH1 1V/div</text><text x="10" y="122">CH2</text><text x="320" y="14" text-anchor="end">10ms</text></g>';
    return svg(out);
  }

  var STEPS = {
    svnit:    { meta: '2017 — 2021 · Surat', title: 'SVNIT Surat', line: 'BTech in Electronics & Communication Engineering.', color: '#e0a92e', bg: '#14120b', art: artSignal },
    niramai:  { meta: '2019 — 2020 · Bengaluru', title: 'Niramai Health Analytix', line: 'Medical imaging ML, with a granted patent and a SABCS 2019 paper.', color: '#ff7a45', bg: '#170b12', art: artThermal },
    hsbc:     { meta: '2021 — 2022 · Hyderabad', title: 'HSBC Technology India', line: 'Automation and self-service APIs for SQL Server infrastructure.', color: '#ff6b6b', bg: '#0f1216', art: artCode },
    saarland: { meta: '2022 — 2026 · Saarbrücken', title: 'Saarland University', line: 'MSc in Visual Computing, Saarland Informatics Campus.', color: '#3fbf8f', bg: '#0c1714', art: artSphere },
    nii:      { meta: '2023 — 2024 · Tokyo', title: 'National Institute of Informatics', line: 'Text-to-video generation, extending DYffusion with a VQGAN-style latent space.', color: '#9a7cff', bg: '#120f1a', art: artFilm },
    mpi:      { meta: '2025 — 2026 · Saarbrücken', title: 'Max Planck Institute for Informatics', line: 'Thesis on human-motion priors with diffusion and flow-matching Transformers.', color: '#3fb6cc', bg: '#0d1619', art: artMotion },
    mercuria: { meta: '2026 — now · London', title: 'Mercuria Energy Trading', line: 'Evaluating machine-learning weather forecasts for power and gas markets.', color: '#6f95ff', bg: '#0b1120', art: artWeather }
  };

  var card = document.getElementById('step-card');
  var timeline = document.querySelector('.timeline');
  var traj = document.querySelector('.traj');
  var buttons = Array.prototype.slice.call(document.querySelectorAll('.traj button'));
  var openBtn = null;
  var seen = {}, missionDone = false;

  buttons.forEach(function (b) {
    b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-controls', 'step-card');
    b.style.setProperty('--step', STEPS[b.dataset.step].color);
  });

  // Cards always open above the timeline, anchored to the clicked logo.
  function place() {
    if (!openBtn) return;
    var tl = timeline.getBoundingClientRect(), nr = openBtn.querySelector('.traj__node').getBoundingClientRect();
    var cw = card.offsetWidth;
    var nodeX = nr.left - tl.left + nr.width / 2;
    var left = Math.max(0, Math.min(nodeX - 30, tl.width - cw));
    card.style.left = left + 'px';
    card.style.setProperty('--caret', (nodeX - left) + 'px');
  }

  function close() {
    if (!openBtn) return;
    openBtn.setAttribute('aria-expanded', 'false');
    openBtn = null;
    card.hidden = true;
  }

  function open(btn) {
    if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
    var s = STEPS[btn.dataset.step];
    openBtn = btn;
    btn.setAttribute('aria-expanded', 'true');
    card.style.setProperty('--step', s.color);
    card.style.setProperty('--art-bg', s.bg);
    card.querySelector('.card__art').innerHTML = s.art();
    card.querySelector('.card__meta').textContent = s.meta;
    card.querySelector('.card__title').textContent = s.title;
    card.querySelector('.card__line').textContent = s.line;
    seen[btn.dataset.step] = true;
    if (!missionDone && Object.keys(seen).length === buttons.length) {
      missionDone = true;
      setTimeout(function () { toast('<strong>Mission passed</strong><em>Respect +</em>', 4200); }, 500);
    }
    card.hidden = false;
    card.style.animation = 'none'; void card.offsetWidth; card.style.animation = '';
    place();
  }

  buttons.forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      if (openBtn === b) close(); else open(b);
    });
  });
  card.addEventListener('click', function (e) { e.stopPropagation(); });
  document.addEventListener('click', close);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && openBtn) { var b = openBtn; close(); b.focus(); }
  });
  traj.addEventListener('scroll', function () { place(false); }, { passive: true });
  window.addEventListener('resize', function () { place(false); });

  /* ---------- Isobar field ---------- */
  var canvas = document.querySelector('.hero__field');
  var hero = document.querySelector('.hero');
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var W = 0, H = 0, S = 1, dpr = 1, cell = 12, cols = 0, rows = 0, grid = null;
  var rgb = '36, 86, 212';
  var running = false, inView = true, last = 0;
  var start = performance.now();
  var mouse = { x: -1, y: -1, tx: -1, ty: -1, amp: 0, tamp: 0 };

  // Pressure systems: highs (+) and lows (-) that drift slowly.
  var systems = [
    { x: 0.78, y: 0.30, r: 0.26, a:  1.00, fx: 0.031, fy: 0.023, ph: 0.0 },
    { x: 0.55, y: 0.72, r: 0.30, a: -0.95, fx: 0.022, fy: 0.035, ph: 1.7 },
    { x: 1.02, y: 0.78, r: 0.22, a:  0.70, fx: 0.027, fy: 0.019, ph: 3.1 },
    { x: 0.30, y: 0.25, r: 0.24, a: -0.55, fx: 0.018, fy: 0.029, ph: 4.4 },
    { x: 0.92, y: 0.05, r: 0.18, a: -0.60, fx: 0.035, fy: 0.026, ph: 5.2 }
  ];

  function readColor() {
    rgb = getComputedStyle(root).getPropertyValue('--contour').trim() || rgb;
  }

  function resize() {
    var rect = hero.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = rect.width; H = rect.height;
    S = Math.max(W, H * 1.4);
    cell = W < 600 ? 10 : 12;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    cols = Math.ceil(W / cell) + 1;
    rows = Math.ceil(H / cell) + 1;
    grid = new Float32Array(cols * rows);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(performance.now());
  }

  function field(t) {
    var cx = [], cy = [], r2 = [], amp = [];
    var n = systems.length, i, k;
    for (k = 0; k < n; k++) {
      var s = systems[k];
      cx.push((s.x + 0.07 * Math.sin(t * s.fx + s.ph)) * W / S);
      cy.push((s.y + 0.09 * Math.cos(t * s.fy + s.ph * 0.7)) * H / S);
      r2.push(s.r * s.r);
      amp.push(s.a);
    }
    var mx = mouse.x / S, my = mouse.y / S, mamp = mouse.amp, mr2 = 0.012;
    for (var j = 0; j < rows; j++) {
      var v = (j * cell) / S;
      for (i = 0; i < cols; i++) {
        var u = (i * cell) / S;
        var val = 0.14 * Math.sin(u * 4.1 + t * 0.06) * Math.cos(v * 3.3 - t * 0.045);
        for (k = 0; k < n; k++) {
          var dx = u - cx[k], dy = v - cy[k];
          val += amp[k] * Math.exp(-(dx * dx + dy * dy) / r2[k]);
        }
        if (mamp > 0.001) {
          var ddx = u - mx, ddy = v - my;
          val -= mamp * Math.exp(-(ddx * ddx + ddy * ddy) / mr2);
        }
        grid[j * cols + i] = val;
      }
    }
  }

  var STEP = 0.085, LMIN = -1.4, LMAX = 1.4;

  function lerp(a, b, L) { var d = b - a; return d === 0 ? 0.5 : (L - a) / d; }

  function draw(now) {
    var t = (now - start) / 1000;
    if (mouse.tamp > 0 || mouse.amp > 0) {
      mouse.x += (mouse.tx - mouse.x) * 0.08;
      mouse.y += (mouse.ty - mouse.y) * 0.08;
      mouse.amp += (mouse.tamp - mouse.amp) * 0.05;
    }
    field(t);
    ctx.clearRect(0, 0, W, H);

    var minor = new Path2D(), major = new Path2D();
    for (var j = 0; j < rows - 1; j++) {
      var y0 = j * cell, y1 = y0 + cell;
      for (var i = 0; i < cols - 1; i++) {
        var x0 = i * cell, x1 = x0 + cell;
        var tl = grid[j * cols + i], tr = grid[j * cols + i + 1];
        var bl = grid[(j + 1) * cols + i], br = grid[(j + 1) * cols + i + 1];
        var lo = Math.min(tl, tr, bl, br), hi = Math.max(tl, tr, bl, br);
        var kStart = Math.ceil((lo - LMIN) / STEP), kEnd = Math.floor((hi - LMIN) / STEP);
        for (var k = kStart; k <= kEnd; k++) {
          var L = LMIN + k * STEP;
          if (L > LMAX) break;
          var code = (tl > L ? 8 : 0) | (tr > L ? 4 : 0) | (br > L ? 2 : 0) | (bl > L ? 1 : 0);
          if (code === 0 || code === 15) continue;
          var p = (k % 4 === 0) ? major : minor;
          // Edge crossing points
          var top = [x0 + lerp(tl, tr, L) * cell, y0];
          var right = [x1, y0 + lerp(tr, br, L) * cell];
          var bottom = [x0 + lerp(bl, br, L) * cell, y1];
          var left = [x0, y0 + lerp(tl, bl, L) * cell];
          switch (code) {
            case 1: case 14: seg(p, left, bottom); break;
            case 2: case 13: seg(p, bottom, right); break;
            case 3: case 12: seg(p, left, right); break;
            case 4: case 11: seg(p, top, right); break;
            case 6: case 9:  seg(p, top, bottom); break;
            case 7: case 8:  seg(p, top, left); break;
            case 5: seg(p, top, right); seg(p, left, bottom); break;
            case 10: seg(p, top, left); seg(p, right, bottom); break;
          }
        }
      }
    }
    var k = sunsetLevel(now);
    if (k < 1) {
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(' + rgb + ', ' + (0.20 * (1 - k)).toFixed(3) + ')';
      ctx.stroke(minor);
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = 'rgba(' + rgb + ', ' + (0.48 * (1 - k)).toFixed(3) + ')';
      ctx.stroke(major);
    }
    if (k > 0) {
      var glow = ctx.createRadialGradient(W * 0.72, H * 0.1, 0, W * 0.72, H * 0.1, Math.max(W, H) * 0.8);
      glow.addColorStop(0, 'rgba(255,128,96,' + (0.16 * k).toFixed(3) + ')');
      glow.addColorStop(0.5, 'rgba(255,79,154,' + (0.07 * k).toFixed(3) + ')');
      glow.addColorStop(1, 'rgba(255,79,154,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);
      ctx.lineWidth = 1;
      ctx.strokeStyle = sunsetGradient(0.32 * k);
      ctx.stroke(minor);
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = sunsetGradient(0.8 * k);
      ctx.stroke(major);
    }
  }

  // A Leonida sunset: violet into pink, orange and sea-green, then back to normal.
  var sunsetAt = -1e9, SUNSET_MS = 9000, FADE_MS = 900;
  function sunsetLevel(now) {
    var t = now - sunsetAt;
    if (t < 0 || t > SUNSET_MS) return 0;
    return Math.min(1, t / FADE_MS, (SUNSET_MS - t) / FADE_MS);
  }
  function sunsetGradient(a) {
    var g = ctx.createLinearGradient(0, H, W, 0);
    [[0, '123,92,255'], [0.35, '255,79,154'], [0.65, '255,159,90'], [1, '47,213,199']].forEach(function (st) {
      g.addColorStop(st[0], 'rgba(' + st[1] + ',' + a.toFixed(3) + ')');
    });
    return g;
  }
  document.addEventListener('sunset', function () {
    sunsetAt = performance.now();
    if (!running) {
      draw(sunsetAt + FADE_MS);
      setTimeout(function () { draw(performance.now()); }, SUNSET_MS);
    }
  });

  function seg(p, a, b) { p.moveTo(a[0], a[1]); p.lineTo(b[0], b[1]); }

  function loop(now) {
    if (!running) return;
    if (now - last > 33) { draw(now); last = now; }
    requestAnimationFrame(loop);
  }

  function updateRunning() {
    var should = inView && !document.hidden && !reduceMotion.matches;
    if (should && !running) { running = true; requestAnimationFrame(loop); }
    else if (!should) running = false;
  }

  readColor();
  resize();

  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(hero);
  else window.addEventListener('resize', resize);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { inView = e[0].isIntersecting; updateRunning(); }).observe(hero);
  }
  document.addEventListener('visibilitychange', updateRunning);
  reduceMotion.addEventListener && reduceMotion.addEventListener('change', updateRunning);
  document.addEventListener('themechange', function () { readColor(); draw(performance.now()); });

  // A gentle low-pressure dip follows the pointer.
  hero.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    var r = hero.getBoundingClientRect();
    mouse.tx = e.clientX - r.left; mouse.ty = e.clientY - r.top;
    if (mouse.x < 0) { mouse.x = mouse.tx; mouse.y = mouse.ty; }
    mouse.tamp = 0.45;
  });
  hero.addEventListener('pointerleave', function () { mouse.tamp = 0; });

  updateRunning();
})();
