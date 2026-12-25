/* Simulacro de la pantalla «¿Estás bien?». No suena ni avisa a nadie. */
(function () {
  var sim = document.getElementById('sim'), n = document.getElementById('cuenta'), got = document.getElementById('recibe'), timer = 0, asked = false;
  var tells = {
    ruta: ['Todo tranquilo'],
    pregunta: ['Posible caída de Ana, comprobando'],
    ayuda: ['Ana pide ayuda', 'a 1,2 km · Ver en el mapa', 1],
    nada: ['Ana no responde', 'a 1,2 km · Ver en el mapa', 1],
    bien: ['Ana se ha caído y dice que está bien', 'a 1,2 km · Ver en el mapa']
  };
  function go(to, focus) {
    clearInterval(timer);
    sim.querySelectorAll('.scr').forEach(function (e) { e.hidden = e.dataset.v !== to; });
    var t = tells[to];
    if (to === 'bien' && asked) t = ['Falsa alarma: Ana está bien.'];
    asked = to === 'ayuda' || to === 'nada';
    got.lastElementChild.textContent = '';
    while (got.children.length > 1) got.lastElementChild.remove();
    var b = document.createElement('b'); b.textContent = t[0]; got.append(b);
    if (t[1]) { var p = document.createElement('span'); p.textContent = t[1]; got.append(p); }
    got.classList.toggle('red', !!t[2]);
    if (focus) { var f = sim.querySelector('.scr:not([hidden]) button'); if (f) f.focus({ preventScroll: true }); }
    if (to !== 'pregunta') return;
    var left = 45; n.textContent = left;
    timer = setInterval(function () { n.textContent = --left; if (left <= 0) go('nada'); }, 330);
  }
  sim.addEventListener('click', function (e) { var b = e.target.closest('[data-go]'); if (b) go(b.dataset.go, true); });
})();
