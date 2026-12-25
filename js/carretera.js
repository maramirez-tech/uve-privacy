/* La carretera al atardecer del arranque de la app, con el grupo delante. */
(function () {
  var cv = document.getElementById('carretera'), g = cv.getContext('2d');
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  var w = 0, h = 0, cx = 0, hy = 0, near = 0, stars = [];
  // Distancia, carril, fase, maletas.
  var group = [
    { z: 3.9, lane: .6, ph: 2.1, bags: false },
    { z: 2.5, lane: .17, ph: 1.3, bags: true },
    { z: 1.58, lane: .62, ph: 0, bags: true }
  ];
  var lines = [
    [2, 'Ojo, gravilla en la curva'],
    [1, 'Paramos arriba, en el puerto'],
    [2, 'Me quedo sin gasolina'],
    [1, 'Hay una a diez kilómetros']
  ];

  function size() {
    var r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    cv.width = w * d; cv.height = h * d; g.setTransform(d, 0, 0, d, 0, 0);
    var wide = w > 760;
    cx = wide ? w * .62 : w * .42;
    hy = h * (wide ? .56 : .63);
    near = wide ? h * 1.05 : w * 1.05;
    stars = [];
    for (var i = 0; i < 70; i++) stars.push([(i * 397 % 1000) / 1000 * w, Math.pow((i * 613 % 1000) / 1000, 1.6) * hy * .6, .5 + (i % 3) * .4]);
  }

  function hills(col, base, amp, f, s) {
    g.fillStyle = col; g.beginPath(); g.moveTo(0, hy + 1);
    for (var i = 0; i <= 80; i++) {
      var u = i / 80;
      var y = Math.sin(u * f + s) * .5 + Math.sin(u * f * 2.3 + s * 2) * .24 + .74;
      var gap = 1 - .75 * Math.exp(-Math.pow((u * w - cx) / (w * .13 + 40), 2));
      g.lineTo(u * w, hy - base * gap - y * amp * gap);
    }
    g.lineTo(w, hy + 1); g.fill();
  }

  function rr(x, y, a, b, r) { g.beginPath(); g.roundRect(x, y, a, b, r); g.fill(); }

  function rider(x, y, s, m, lean, t) {
    g.save(); g.translate(x, y); g.scale(s, s); g.rotate(lean);
    // Reflejo de la luz en el asfalto.
    g.save(); g.scale(1, .16);
    var f = g.createRadialGradient(0, .3, 0, 0, .3, .62);
    f.addColorStop(0, 'rgba(255,47,90,.5)'); f.addColorStop(1, 'rgba(255,47,90,0)');
    g.fillStyle = f; g.fillRect(-.8, -.6, 1.6, 1.8); g.restore();

    var body = '#0B0812', edge = g.createLinearGradient(0, -1.3, 0, -.5);
    edge.addColorStop(0, 'rgba(255,160,90,.95)'); edge.addColorStop(1, 'rgba(255,47,109,0)');
    g.fillStyle = body; g.strokeStyle = edge; g.lineWidth = .018; g.lineJoin = 'round';
    rr(-.065, -.3, .13, .3, .06);
    rr(-.11, -.46, .22, .2, .03);
    // Piernas y botas.
    g.beginPath(); g.moveTo(-.13, -.62); g.quadraticCurveTo(-.31, -.55, -.27, -.32); g.lineTo(-.25, -.17); g.lineTo(-.14, -.17); g.lineTo(-.12, -.4);
    g.lineTo(.12, -.4); g.lineTo(.14, -.17); g.lineTo(.25, -.17); g.lineTo(.27, -.32); g.quadraticCurveTo(.31, -.55, .13, -.62); g.closePath(); g.fill();
    if (m.bags) { rr(-.4, -.54, .2, .28, .045); rr(.2, -.54, .2, .28, .045); }
    // Manillar y retrovisores.
    g.save(); g.strokeStyle = body; g.lineWidth = .032; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-.4, -.76); g.lineTo(-.45, -.93); g.moveTo(.4, -.76); g.lineTo(.45, -.93); g.stroke(); g.restore();
    rr(-.53, -1, .14, .085, .035); rr(.39, -1, .14, .085, .035);
    // Espalda y brazos.
    g.beginPath(); g.moveTo(-.15, -.5);
    g.quadraticCurveTo(-.2, -.7, -.21, -.82); g.lineTo(-.36, -.68); g.quadraticCurveTo(-.45, -.7, -.42, -.79);
    g.lineTo(-.3, -1); g.quadraticCurveTo(-.24, -1.09, -.1, -1.1); g.lineTo(.1, -1.1);
    g.quadraticCurveTo(.24, -1.09, .3, -1); g.lineTo(.42, -.79); g.quadraticCurveTo(.45, -.7, .36, -.68); g.lineTo(.21, -.82);
    g.quadraticCurveTo(.2, -.7, .15, -.5); g.closePath(); g.fill(); g.stroke();
    // La V, en reflectante.
    g.save(); g.strokeStyle = 'rgba(255,226,214,.8)'; g.lineWidth = .03; g.lineCap = 'round'; g.beginPath(); g.moveTo(-.085, -.98); g.lineTo(0, -.78); g.lineTo(.085, -.98); g.stroke(); g.restore();
    // Casco e intercom.
    g.beginPath(); g.ellipse(0, -1.24, .148, .168, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#4FE3FF'; g.beginPath(); g.arc(-.142, -1.2, .02, 0, 7); g.fill();
    // Piloto trasero.
    var l = g.createRadialGradient(0, -.52, 0, 0, -.52, .5);
    l.addColorStop(0, 'rgba(255,74,94,.95)'); l.addColorStop(.22, 'rgba(255,47,109,.45)'); l.addColorStop(1, 'rgba(255,47,109,0)');
    g.fillStyle = l; g.fillRect(-.55, -1.05, 1.1, 1.1);
    g.fillStyle = '#FFD9DD'; rr(-.095, -.55, .19, .055, .025);
    g.restore();
  }

  function bubble(x, y, text, a) {
    g.save(); g.globalAlpha = a; g.font = '700 ' + (w > 760 ? 19 : 16) + 'px Cabin, sans-serif';
    var tw = g.measureText(text).width, bw = tw + 32, bh = w > 760 ? 44 : 38;
    var bx = Math.max(12, Math.min(w - bw - 12, x - bw * .5)), by = y - bh - 14;
    g.fillStyle = 'rgba(11,6,26,.3)'; rr(bx, by + 5, bw, bh, bh / 2.4);
    g.fillStyle = '#fff'; rr(bx, by, bw, bh, bh / 2.4);
    g.beginPath(); g.moveTo(x - 8, by + bh - 1); g.lineTo(x, by + bh + 9); g.lineTo(x + 8, by + bh - 1); g.fill();
    g.fillStyle = '#0B1220'; g.textBaseline = 'middle'; g.fillText(text, bx + 16, by + bh / 2 + 1);
    g.restore();
  }

  function draw(t) {
    var s = g.createLinearGradient(0, 0, 0, hy);
    s.addColorStop(0, '#2A1D68'); s.addColorStop(.52, '#6A4DE0'); s.addColorStop(.84, '#F0306F'); s.addColorStop(1, '#FF7A2F');
    g.fillStyle = s; g.fillRect(0, 0, w, hy + 1);
    g.fillStyle = '#fff';
    stars.forEach(function (p) { g.globalAlpha = .5 * (1 - p[1] / (hy * .6)); g.fillRect(p[0], p[1], p[2], p[2]); });
    g.globalAlpha = 1;
    var sun = g.createRadialGradient(cx, hy, 0, cx, hy, h * .36);
    sun.addColorStop(0, 'rgba(255,214,140,.95)'); sun.addColorStop(.22, 'rgba(255,150,70,.55)'); sun.addColorStop(1, 'rgba(255,90,70,0)');
    g.fillStyle = sun; g.fillRect(0, 0, w, hy + 1);
    hills('#5A2A6E', h * .035, h * .075, 11, .4);
    hills('#2B1840', h * .006, h * .05, 7, 2.2);

    var gr = g.createLinearGradient(0, hy, 0, h);
    gr.addColorStop(0, '#2E1A3E'); gr.addColorStop(.6, '#141026');
    g.fillStyle = gr; g.fillRect(0, hy, w, h - hy);
    var gh = h - hy;
    g.fillStyle = '#1D1530'; g.beginPath(); g.moveTo(cx - 1, hy); g.lineTo(cx + 1, hy); g.lineTo(cx + near, h); g.lineTo(cx - near, h); g.fill();
    // Brillo del sol en el asfalto.
    var gl = g.createLinearGradient(0, hy, 0, hy + gh * .5);
    gl.addColorStop(0, 'rgba(255,140,80,.5)'); gl.addColorStop(1, 'rgba(255,80,100,0)');
    g.fillStyle = gl; g.beginPath(); g.moveTo(cx - 1, hy); g.lineTo(cx + 1, hy); g.lineTo(cx + near * .5, hy + gh * .5); g.lineTo(cx - near * .5, hy + gh * .5); g.fill();
    // Líneas blancas en perspectiva.
    g.fillStyle = 'rgba(255,255,255,.85)';
    [-1, 1].forEach(function (k) {
      g.beginPath(); g.moveTo(cx, hy); g.lineTo(cx + k * near * .93, h); g.lineTo(cx + k * near * .905, h); g.fill();
    });
    var go = t * 7;
    for (var i = 0; i < 16; i++) {
      var z = 1 + (((i * 1.1 - go) % 17.6) + 17.6) % 17.6 - .5, a = 1 / Math.max(z, .7), b = 1 / (z + .5);
      g.beginPath();
      g.moveTo(cx - near * .011 * a, hy + gh * a); g.lineTo(cx + near * .011 * a, hy + gh * a);
      g.lineTo(cx + near * .011 * b, hy + gh * b); g.lineTo(cx - near * .011 * b, hy + gh * b); g.fill();
    }

    var turn = Math.floor(t / 3.6), q = lines[turn % lines.length], u = (t % 3.6) / 3.6;
    var say = Math.min(1, u * 8, (1 - u) * 8);
    group.forEach(function (m, n) {
      var p = 1 / (m.z + Math.sin(t * .8 + m.ph) * .05 * m.z);
      var x = cx + (m.lane + Math.sin(t * .55 + m.ph) * .035) * near * .9 * p, y = hy + gh * p;
      var s = near * (w > 760 ? .47 : .58) * p;
      if (q[0] === n) {
        g.lineWidth = 2;
        for (var k = 0; k < 2; k++) {
          var r = (t * .9 + k * .5) % 1;
          g.strokeStyle = 'rgba(79,227,255,' + (1 - r) * .8 * say + ')';
          g.beginPath(); g.arc(x, y - s * 1.24, s * (.2 + r * .55), 0, 7); g.stroke();
        }
      }
      rider(x, y, s, m, Math.cos(t * .55 + m.ph) * .05, t);
      m.at = [x, y - s * 1.44];
    });
    var who = group[q[0]].at; bubble(who[0], who[1], q[1], say);
  }

  var on = true, base = null, raf = 0;
  function loop(now) {
    raf = 0;
    if (base === null) base = now;
    draw(still.matches ? 1.6 : 1.2 + (now - base) / 1000);
    if (on && !still.matches) raf = requestAnimationFrame(loop);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(loop); }
  size(); kick();
  addEventListener('resize', function () { size(); kick(); });
  if (document.fonts) document.fonts.ready.then(kick);
  new IntersectionObserver(function (e) { on = e[0].isIntersecting; if (on) kick(); }).observe(cv);
})();
