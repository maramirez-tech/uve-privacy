/* La página avanza por la N-502: el mapa sigue al grupo hasta pasar el puerto. */
(function () {
  var D = window.UVE_MAP, cv = document.getElementById('mapa'), g = cv.getContext('2d');
  var steps = [].slice.call(document.querySelectorAll('.steps article'));
  var box = document.querySelector('.steps'), clock = document.getElementById('reloj'), vel = document.getElementById('vel');
  var says = document.getElementById('habla'), tiles = {};
  document.querySelectorAll('#fichas li').forEach(function (li) { tiles[li.dataset.r] = li; });
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  var P = {}; ['green', 'water', 'minor', 'major', 'main'].forEach(function (k) { P[k] = new Path2D(D[k]); });

  // Ruta con la distancia acumulada, en unidades del mapa.
  var R = [], L = 0;
  for (var i = 0; i < D.route.length; i += 2) {
    var x = D.route[i], y = D.route[i + 1];
    if (i) L += Math.hypot(x - R[R.length - 1][0], y - R[R.length - 1][1]);
    R.push([x, y, L]);
  }
  function at(d) {
    d = Math.max(0, Math.min(L, d));
    var a = 0, b = R.length - 1;
    while (b - a > 1) { var m = (a + b) >> 1; if (R[m][2] <= d) a = m; else b = m; }
    var k = (d - R[a][2]) / (R[b][2] - R[a][2] || 1);
    return [R[a][0] + (R[b][0] - R[a][0]) * k, R[a][1] + (R[b][1] - R[a][1]) * k, a];
  }
  function whenY(y) { for (var j = 0; j < R.length; j++) if (R[j][1] <= y) return R[j][2]; return L; }
  var U = 1 / D.mpp;
  // Dónde va el grupo en cada paso: salida, Cuevas del Valle, las curvas, el puerto y la bajada.
  var stops = [whenY(1990), whenY(1690), whenY(1400), whenY(1185), whenY(640)];
  var speeds = [0, 58, 41, 47, 82];
  var riders = [
    { id: 'jo', ini: 'JO', col: '#FF7A2F', off: [60, 420, 520, 640, 480], lead: true },
    { id: 'lu', ini: 'LU', col: '#2F6BFF', off: [-50, -210, -300, -260, -240] },
    { id: 'an', ini: 'AN', col: '#2BB673', off: [-100, -420, -640, -600, -460] },
    { id: 'ra', ini: 'RA', col: '#FFB020', off: [-150, -640, -1900, -1250, -700] }
  ];
  var w = 0, h = 0, dpr = 1, s = 0, goal = 0, active = -1;

  function size() {
    var r = cv.getBoundingClientRect(); w = r.width; h = r.height; dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = w * dpr; cv.height = h * dpr;
  }
  function mix(a, v) { var i = Math.min(a.length - 2, Math.floor(v)), k = v - i; k = k * k * (3 - 2 * k); return a[i] + (a[i + 1] - a[i]) * k; }
  function read() {
    var r = box.getBoundingClientRect(), ah = r.height / steps.length;
    // Cada tarjeta se queda quieta el último tramo de su paso.
    goal = Math.max(0, Math.min(steps.length - 1, (h - r.top) / ah - .75));
    if (h - r.top <= 0) goal = 0;
  }
  function dist(m) {
    var a = Math.abs(m); if (a < 20) return 'a tu lado';
    var t = a >= 1000 ? (a / 1000).toFixed(1).replace('.', ',') + ' km' : Math.round(a / 10) * 10 + ' m';
    return t + (m > 0 ? ' delante' : ' detrás');
  }
  function ui(now) {
    var n = Math.round(s);
    var v = Math.round(mix(speeds, s)); vel.textContent = v;
    var min = 4 + Math.round(s * 7); clock.textContent = '10:' + (min < 10 ? '0' : '') + min;
    riders.forEach(function (r) {
      var li = tiles[r.id], lost = r.id === 'ra' && n === 2, sos = r.id === 'an' && n === 3;
      li.className = lost ? 'bad' : sos ? 'sos' : '';
      li.lastElementChild.textContent = lost ? 'Sin señal' : sos ? 'Ha avisado' : r.lead ? dist(mix(r.off, s)).replace(' delante', '') + ', líder' : dist(mix(r.off, s));
    });
    if (n !== active) { active = n; says.classList.toggle('off', n !== 1); }
  }
  function pill(x, y, text, col) {
    g.font = '700 14px Cabin, sans-serif'; var tw = g.measureText(text).width;
    g.fillStyle = 'rgba(11,18,32,.18)'; g.beginPath(); g.roundRect(x, y - 11, tw + 20, 28, 11); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x, y - 14, tw + 20, 28, 11); g.fill();
    g.fillStyle = col; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(text, x + 10, y + 1);
  }
  function mark(r, x, y, t, n) {
    var talk = r.id === 'jo' && n === 1, lost = r.id === 'ra' && n === 2, sos = r.id === 'an' && n === 3;
    var rad = r.lead ? 21 : r.me ? 21 : 18, col = sos ? '#D81E3A' : r.col, beat = still.matches ? .5 : t;
    if (talk || sos) for (var k = 0; k < 2; k++) {
      var u = (beat * (sos ? 1.1 : .8) + k * .5) % 1;
      g.globalAlpha = (1 - u) * .5; g.fillStyle = col; g.beginPath(); g.arc(x, y, rad + u * 34, 0, 7); g.fill(); g.globalAlpha = 1;
    }
    g.fillStyle = r.me ? 'rgba(11,18,32,.13)' : 'rgba(255,122,47,.28)';
    if (r.me || r.lead) { g.beginPath(); g.arc(x, y, rad + 9, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(11,18,32,.25)'; g.beginPath(); g.arc(x, y + 4, rad, 0, 7); g.fill();
    g.fillStyle = col; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 3.5; g.lineCap = 'butt';
    if (lost) g.setLineDash([6, 5]);
    g.beginPath(); g.arc(x, y, rad - 1, 0, 7); g.stroke(); g.setLineDash([]);
    if (r.me) {
      g.save(); g.translate(x, y); g.rotate(r.head); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -10); g.lineTo(8, 8); g.lineTo(0, 3.5); g.lineTo(-8, 8); g.fill(); g.restore();
    } else {
      g.fillStyle = r.id === 'ra' ? '#0B1220' : '#fff'; g.font = '700 14px Cabin, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(r.ini, x, y + 1);
    }
    if (talk) pill(x + rad + 12, y, 'José está hablando', '#0B1220');
    if (lost) pill(x + rad + 12, y, 'Sin señal · 2 min', '#955400');
    if (sos) pill(x + rad + 12, y, 'Ana ha avisado', '#A81028');
  }
  function draw(t) {
    var me = mix(stops, s), c = at(me), n = Math.round(s);
    var wide = w > 1040, small = w <= 760;
    var z = Math.max(h / 960, w / 1640) * mix([1.5, 1.6, 1.3, 1.4, 1.05], s);
    if (small) z = Math.max(z, .82);
    // El grupo queda en el hueco libre entre los paneles.
    var ox = wide ? w * .5 : small ? w * .46 : w * .66, oy = h * (small ? .4 : .47);
    var mid = at(me - (small ? 20 : 45));
    var X = function (p) { return (p[0] - mid[0]) * z + ox; }, Y = function (p) { return (p[1] - mid[1]) * z + oy; };
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#EFEAE3'; g.fillRect(0, 0, w, h);
    g.setTransform(dpr * z, 0, 0, dpr * z, dpr * (ox - mid[0] * z), dpr * (oy - mid[1] * z));
    g.lineJoin = g.lineCap = 'round';
    g.fillStyle = '#D7E6CC'; g.fill(P.green);
    function line(p, col, px) { g.strokeStyle = col; g.lineWidth = px / z; g.stroke(p); }
    line(P.water, '#BBD9EE', 2.5); line(P.minor, '#fff', 2.6); line(P.major, '#fff', 5); line(P.main, '#fff', 13);
    // Lo que queda por rodar, claro; lo rodado, naranja.
    g.strokeStyle = '#FFC9A6'; g.lineWidth = 6 / z; g.beginPath(); R.forEach(function (p, i) { i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.stroke();
    g.strokeStyle = '#FF7A2F'; g.lineWidth = 7 / z; g.beginPath(); g.moveTo(R[0][0], R[0][1]);
    for (var i = 1; i <= c[2]; i++) g.lineTo(R[i][0], R[i][1]); g.lineTo(c[0], c[1]); g.stroke();

    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    D.places.forEach(function (p) {
      var x = X([p[1], p[2]]), y = Y([p[1], p[2]]); if (x < -90 || x > w + 90 || y < -20 || y > h + 20) return;
      var pass = p[3] === 'pass', px = pass ? 15 : 17;
      if (pass) { g.fillStyle = '#6B5B4B'; g.beginPath(); g.moveTo(x, y - 7); g.lineTo(x + 8, y + 6); g.lineTo(x - 8, y + 6); g.fill(); y += 19; }
      g.font = '700 ' + px + 'px Cabin, sans-serif'; g.strokeStyle = '#EFEAE3'; g.lineWidth = 5; g.strokeText(p[0], x, y); g.fillStyle = '#3E4350'; g.fillText(p[0], x, y);
    });
    var a = at(me - 6), b = at(me + 6), ps = riders.map(function (r) { return [r, at(me + mix(r.off, s) * U)]; });
    ps.sort(function (q, r) { return (q[0].id === (n === 1 ? 'jo' : n === 2 ? 'ra' : 'an')) - (r[0].id === (n === 1 ? 'jo' : n === 2 ? 'ra' : 'an')); });
    mark({ me: true, col: '#0B1220', head: Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2 }, X(c), Y(c), t, n);
    ps.forEach(function (q) { mark(q[0], X(q[1]), Y(q[1]), t, n); });
  }
  var on = false, raf = 0, last = 0;
  function loop(now) {
    raf = 0; read(); s = still.matches || Math.abs(goal - s) < .001 ? goal : s + (goal - s) * (1 - Math.exp((last - now) / 130)); last = now;
    draw(now / 1000); ui(); if (on) raf = requestAnimationFrame(loop);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(loop); }
  size(); kick();
  addEventListener('resize', function () { size(); kick(); });
  if (document.fonts) document.fonts.ready.then(kick);
  new IntersectionObserver(function (e) { on = e[0].isIntersecting; if (on) { size(); read(); s = goal; kick(); } }).observe(document.querySelector('.ride'));
})();
