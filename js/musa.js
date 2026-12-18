
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement;
const conIntro = html.classList.contains('con-intro');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------- estado abierto / cerrado (L a S, 8:00 a 20:00 hs, hora de Buenos Aires) ---------- */
(function estado() {
  const ahora = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Argentina/Buenos_Aires' }));
  const d = ahora.getDay(), m = ahora.getHours() * 60 + ahora.getMinutes();
  const abierto = d >= 1 && d <= 6 && m >= 480 && m < 1200;
  const dias = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  let txt;
  if (abierto) txt = 'Abierto ahora · hasta las 20:00 hs';
  else {
    const hoy = m < 480 && d >= 1 && d <= 6;
    let prox = (d + 1) % 7; if (prox === 0) prox = 1;
    txt = hoy ? 'Cerrado · abre hoy a las 8:00 hs' : `Cerrado · abre el ${dias[prox]} a las 8:00 hs`;
  }
  $$('[data-estado]').forEach(e => { e.textContent = txt; e.classList.toggle('cerrado', !abierto); });
})();

/* ---------- hilos de los cuadros ---------- */
$$('.hilos').forEach(h => {
  const c = h.closest('.brunch') ? '#EFEAE2' : '#1F1B2E';
  h.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M50 0 L6 100 M50 0 L94 100" stroke="${c}" stroke-opacity=".6" stroke-width="1.2" vector-effect="non-scaling-stroke" fill="none"/><circle cx="50" cy="0" r="2.4" fill="${c}"/></svg>`;
});

/* ---------- intro: la luna y el sol caen, se entinta müsa y crece hasta la portada ---------- */
const heroEl = $('#entrada');
function abrir() {
  setTimeout(() => cargarKit(), 120);
  heroEl.classList.add('vivo');
  $('#sala').classList.add('ve');
  html.classList.remove('con-intro');
}
if (conIntro) {
  const intro = $('#intro'), marca = $('#introMarca');
  const celu = innerWidth < 700;
  const fuentes = document.fonts ? document.fonts.ready : Promise.resolve();
  const foto = new Promise(r => { const i = heroEl.querySelector('img'); if (!i || i.complete) r(); else { i.onload = i.onerror = r; setTimeout(r, 900); } });
  const minimo = new Promise(r => setTimeout(r, celu ? 950 : 1350));
  const tope = new Promise(r => setTimeout(r, 2400));
  Promise.race([Promise.all([fuentes, foto, minimo]), tope]).then(() => {
    const destino = $('#hbMarca');
    const a = marca.getBoundingClientRect(), b = destino.getBoundingClientRect();
    const sx = b.width / a.width;
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    intro.classList.add('listo', 'fuera');
    marca.querySelectorAll('path').forEach(p => { p.style.transition = 'fill .5s'; p.setAttribute('fill', '#EFEAE2'); });
    marca.animate([{ transform: 'none' }, { transform: `translate(${dx}px,${dy}px) scale(${sx})` }], { duration: 650, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' });
    destino.style.opacity = 0;
    setTimeout(abrir, 260);
    setTimeout(() => { destino.style.opacity = ''; intro.remove(); }, 660);
  });
} else abrir();

/* ---------- la placa dice en qué sala estás ---------- */
const placa = $('#salaPlaca');
const salas = [[heroEl, '01', 'Entrada'], ...$$('[data-sala]').map(s => [s, s.dataset.sala, s.dataset.nom])];
let salaAct = '01';
const ioSala = new IntersectionObserver(es => {
  es.forEach(e => {
    if (!e.isIntersecting) return;
    const s = salas.find(x => x[0] === e.target); if (!s || s[1] === salaAct) return;
    salaAct = s[1]; $('#salaN').textContent = 'Sala ' + s[1]; $('#salaNom').textContent = s[2];
    placa.classList.remove('vaiven'); void placa.offsetWidth; placa.classList.add('vaiven');
  });
}, { rootMargin: '-45% 0px -50% 0px' });
salas.forEach(s => ioSala.observe(s[0]));

/* ---------- menú: plano de la muestra ---------- */
const menu = $('#menu'), armar = $('#armar');
let scrollGuardado = 0, bloqueado = false;
function bloquear(on) {
  if (on === bloqueado) return; bloqueado = on;
  if (on) { scrollGuardado = scrollY; document.body.style.cssText = `position:fixed;top:-${scrollGuardado}px;left:0;right:0`; }
  else { document.body.style.cssText = ''; html.style.scrollBehavior = 'auto'; scrollTo(0, scrollGuardado); html.style.scrollBehavior = ''; }
}
function menuAbrir() {
  menu.hidden = false; $$('.menu__lista li', menu).forEach((li, i) => li.style.setProperty('--i', i));
  requestAnimationFrame(() => menu.classList.add('abierto')); placa.setAttribute('aria-expanded', 'true'); bloquear(true); $('#menuX').focus();
}
function menuCerrar(destino) {
  menu.classList.remove('abierto'); menu.hidden = true; placa.setAttribute('aria-expanded', 'false'); bloquear(false);
  if (destino) { const el = $(destino); if (el) el.scrollIntoView({ behavior: 'smooth' }); } else placa.focus();
}
placa.addEventListener('click', menuAbrir);
$('#menuX').addEventListener('click', () => menuCerrar());
menu.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); menuCerrar(a.getAttribute('href')); } });
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!menu.hidden) menuCerrar(); else if (!armar.hidden) armarCerrar(); });

/* ---------- toast ---------- */
let tt;
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('ve'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('ve'), 2600); }

/* ---------- entradas ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { threshold: .18 });
$$('.rv, .rv-c, .obra__pared, #musa').forEach(el => io.observe(el));

/* ---------- productos (los del panel: se actualizan con kit:carta) ---------- */
const PROD = new Map();
let kit = null;
const money = (n) => (kit && n != null ? kit.money(n) : null) ?? '';
const precioDe = (p) => (kit?.precio ? kit.precio(p) : p?.precio) ?? null;
function precioCon(p, opc = {}) {
  let t = precioDe(p) || 0;
  (p.opciones || []).forEach(g => { const v = g.valores.find(x => x.id === opc[g.id]); if (v?.precio) t += v.precio; });
  return t;
}
function pintarPreciosPromos() {
  $$('[data-precio]').forEach(el => { const p = PROD.get(el.dataset.precio); el.textContent = p ? (precioDe(p) != null ? money(precioDe(p)) : 'Consultar') : ''; });
}

/* ---------- WOW: dale algo a la musa ---------- */
const ICO = {
  pluma: `<path class="ico-f" d="M30 95 C33 86 38 76 44 67 C38 42 56 16 90 5 C88 33 72 58 44 67 Z"/><path class="ico-cs" stroke-width="3" stroke-linecap="round" d="M47 62 C58 46 70 30 84 12"/><path class="ico-s" stroke-width="6" stroke-linecap="round" d="M44 67 L28 96"/>`,
  pincel: `<path class="ico-s" stroke-width="10" stroke-linecap="round" d="M34 94 L58 46"/><path class="ico-f" d="M54 44 L64 49 L60 57 L50 52 Z"/><path class="ico-f" d="M58 46 C56 30 66 14 86 6 C88 22 80 38 64 50 Z"/>`,
  libro: `<path class="ico-f" d="M8 34 C24 26 40 28 50 37 C60 28 76 26 92 34 L92 82 C76 74 60 76 50 85 C40 76 24 74 8 82 Z"/><path class="ico-cs" stroke-width="3" d="M50 38 L50 84 M18 44 C26 41 34 41 42 45 M18 54 C26 51 34 51 42 55 M58 45 C66 41 74 41 82 44 M58 55 C66 51 74 51 82 54"/>`,
  compu: `<path class="ico-f" d="M16 20 H84 V64 H16 Z"/><path class="ico-c" d="M23 27 H77 V57 H23 Z"/><path class="ico-f" d="M6 70 H94 L87 82 H13 Z"/><path class="ico-s" stroke-width="4" stroke-linecap="round" d="M32 38 H60 M32 47 H52"/>`,
  tazas: `<path class="ico-f" d="M8 50 H44 V68 C44 80 36 88 26 88 C16 88 8 80 8 68 Z"/><path class="ico-f" d="M54 42 H90 V60 C90 72 82 80 72 80 C62 80 54 72 54 60 Z"/><path class="ico-s" stroke-width="4" stroke-linecap="round" d="M20 40 C16 34 24 30 20 22 M32 40 C28 34 36 30 32 22 M66 32 C62 26 70 22 66 14 M78 32 C74 26 82 22 78 14"/>`,
  auris: `<path class="ico-s" stroke-width="9" stroke-linecap="round" d="M18 62 C18 22 82 22 82 62"/><path class="ico-f" d="M8 56 Q8 50 14 50 H28 V88 H14 Q8 88 8 82 Z M92 56 Q92 50 86 50 H72 V88 H86 Q92 88 92 82 Z"/>`,
};
const PARES = [
  { id: 'escribir', ico: 'pluma', verbo: 'Escribir', sub: 'V60 + cookie', t: 'Filtrado V60 + cookie de avellana y choco amargo', f: 'Para llenar la página: largo, limpio y sin apuro.', img: 'img/filtrado-640.webp',
    items: [['filtrado', { metodo: 'v60' }], ['cookie', { sabor: 'avellana' }]] },
  { id: 'dibujar', ico: 'pincel', verbo: 'Dibujar', sub: 'Flat white + roll', t: 'Flat white + cinnamon roll clásico', f: 'Para el trazo: cremoso, y algo dulce al lado del cuaderno.', img: 'img/flatwhite-640.webp',
    items: [['flatwhite', {}], ['roll', { sabor: 'clasico' }]] },
  { id: 'leer', ico: 'libro', verbo: 'Leer', sub: 'Té + budín', t: 'Té en hebras + budín de limón', f: 'Para un capítulo más: tetera para varias tazas.', img: 'img/te-640.webp',
    items: [['te', {}], ['budin', { sabor: 'limon' }]] },
  { id: 'trabajar', ico: 'compu', verbo: 'Trabajar', sub: 'Espresso tonic + chipá', t: 'Espresso tonic + chipá', f: 'Para la compu: fresco, con burbuja y algo salado.', img: 'img/tonic-640.webp',
    items: [['espresso-tonic', {}], ['chipa', {}]] },
  { id: 'charlar', ico: 'tazas', verbo: 'Charlar', sub: 'Petit brunch para 2', t: 'Petit brunch para 2', f: '1 salado, 1 dulce y 2 bebidas: que la charla tenga mesa.', img: 'img/brunch-640.webp',
    items: [['petit-brunch', null]] },
  { id: 'componer', ico: 'auris', verbo: 'Componer', sub: 'Matcha + cookie sin TACC', t: 'Matcha latte + cookie sin TACC de pistacho', f: 'Para la música: verde, suave y un dulce sin gluten.', img: 'img/matcha-640.webp',
    items: [['matcha', { temp: 'frio' }], ['cookie-sg', { sabor: 'pistacho-oreo' }]] },
];

let wowListo = false, actual = null;
async function armarWow() {
  const { MUSA } = await import('./trazos.js?v=2');
  $('#musaSvg').innerHTML = `<path d="${MUSA.cuerpo}" fill-rule="evenodd"/><path d="${MUSA.luna}"/><g class="m-sol"><path d="${MUSA.sol}"/></g><g id="attr"><g class="m-attr"><path d="${MUSA.rama}"/></g></g>`;
  const ofr = $('#ofrendas');
  ofr.innerHTML = PARES.map((p, i) => `<button class="ofrenda" type="button" style="--i:${i}" aria-pressed="false" data-id="${p.id}">
    <span class="ofrenda__disco"><svg viewBox="0 0 100 100" aria-hidden="true">${ICO[p.ico]}</svg></span>
    <span><b>${p.verbo}</b><small>${p.sub}</small></span></button>`).join('');
  ofr.classList.add('late');
  invita();
  ofr.addEventListener('click', e => { const b = e.target.closest('.ofrenda'); if (b) elegir(b.dataset.id); });
  PARES.forEach(p => { const i = new Image(); i.src = p.img; });
}
function invita() {
  $('#cedula').classList.add('cedula--invita');
  $('#cedulaIn').innerHTML = `<span class="ls ls--grande" aria-hidden="true"><i class="l"></i><i class="b"></i><i class="s"></i></span>
    <p class="cedula__t">La musa espera.</p><p>Tocá lo que venís a hacer y te sirve el pedido justo.</p>`;
}
function totalPar(p) {
  let t = 0, ok = true;
  p.items.forEach(([id, opc]) => { const pr = PROD.get(id); if (!pr || precioDe(pr) == null) ok = false; else t += precioCon(pr, opc || {}); });
  return ok ? money(t) : 'Consultar';
}
function elegir(id) {
  const p = PARES.find(x => x.id === id), n = PARES.indexOf(p) + 1;
  actual = p;
  $$('.ofrenda').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
  $('#ofrendas').classList.remove('late');
  $('#attr').innerHTML = `<g class="m-attr entra"><g transform="translate(250 66) scale(.95)">${ICO[p.ico].replace(/class="ico-c"/g, 'class="ico-c" style="fill:#E2DCD2"').replace(/class="ico-cs"/g, 'class="ico-cs" style="stroke:#E2DCD2"')}</g></g>`;
  const halo = $('#haloImg');
  halo.classList.remove('ok');
  halo.onload = () => halo.classList.add('ok');
  halo.src = p.img; halo.alt = p.t;
  if (halo.complete && halo.naturalWidth > 1) halo.classList.add('ok');
  $('#figura').classList.add('con');
  const ced = $('#cedula');
  ced.classList.remove('cedula--invita');
  const brunch = p.items[0][1] === null;
  $('#cedulaIn').innerHTML = `<span class="cedula__n">N.º 0${n} · Para ${p.verbo.toLowerCase()}</span>
    <p class="cedula__t">${esc(p.t)}</p><p class="cedula__f">${esc(p.f)}</p>
    <div class="cedula__pie"><span class="cedula__p"><b>${totalPar(p)}</b>${brunch ? 'Elegís cada cosa' : 'Las dos cosas'}</span>
    <button class="btn-sumar" type="button" data-sumar><i aria-hidden="true">+</i>${brunch ? 'Armarlo' : 'Sumar'}</button></div>`;
  ced.classList.remove('cuelga'); void ced.offsetWidth; ced.classList.add('cuelga');
}
$('#cedula').addEventListener('click', e => {
  const b = e.target.closest('[data-sumar]'); if (!b || !actual || !kit) return;
  if (actual.items[0][1] === null) { armarAbrir(actual.items[0][0], b); return; }
  actual.items.forEach(([id, opc]) => kit.carrito.agregar(id, 1, { opc, origen: b }));
  toast(`A tu bandeja: ${actual.t}`);
});
new IntersectionObserver((es, o) => { if (es[0].isIntersecting && !wowListo) { wowListo = true; armarWow(); o.disconnect(); } }, { rootMargin: '300px' }).observe($('#musa'));

/* ---------- elegir opciones / armá el brunch (paso a paso con fichas) ---------- */
const AR = { p: null, paso: 0, opc: {}, origen: null };
function armarAbrir(id, origen = null) {
  const p = PROD.get(id); if (!p || !kit) return;
  AR.p = p; AR.paso = 0; AR.opc = {}; AR.origen = origen;
  const promo = p.categoria === 'promos';
  $('#armarSub').textContent = promo ? p.descripcion : 'Elegí cómo lo querés';
  $('#armarT').textContent = promo ? `Armá tu ${p.nombre.toLowerCase()}` : p.nombre;
  armar.hidden = false; bloquear(true);
  pintarArmar(); setTimeout(() => $('.armar__x').focus(), 50);
}
function armarCerrar() { armar.hidden = true; bloquear(false); }
function pintarArmar() {
  const g = AR.p.opciones, paso = Math.min(AR.paso, g.length - 1), gr = g[paso];
  $('#armarPasos').innerHTML = g.map((x, i) => `<li class="${i === paso ? 'act' : AR.opc[x.id] ? 'ok' : ''}"><button type="button" data-paso="${i}">${esc(x.nombre)}</button></li>`).join('');
  $('#armarPregunta').textContent = `${gr.nombre}: elegí una`;
  $('#armarFichas').innerHTML = gr.valores.map(v => `<button class="ficha" type="button" data-v="${esc(v.id)}" aria-pressed="${AR.opc[gr.id] === v.id}">${AR.opc[gr.id] === v.id ? '<b aria-hidden="true">✓</b>' : ''}${esc(v.nombre)}${v.precio ? ` <small>+${money(v.precio)}</small>` : ''}</button>`).join('');
  const elegidas = g.filter(x => AR.opc[x.id]).map(x => `<span>${esc(x.valores.find(v => v.id === AR.opc[x.id])?.nombre)}</span>`);
  $('#armarMesa').innerHTML = elegidas.length ? elegidas.join('') : '<em>Lo que elijas aparece acá.</em>';
  $('#armarTotal').textContent = precioDe(AR.p) != null ? money(precioCon(AR.p, AR.opc)) : 'Consultar';
  $('#armarOk').disabled = !g.every(x => AR.opc[x.id]);
  $('#armarAtras').style.visibility = paso > 0 ? 'visible' : 'hidden';
}
armar.addEventListener('click', e => {
  if (e.target.closest('[data-cerrar]')) { armarCerrar(); return; }
  const ps = e.target.closest('[data-paso]'); if (ps) { AR.paso = +ps.dataset.paso; pintarArmar(); return; }
  const f = e.target.closest('.ficha');
  if (f) {
    const g = AR.p.opciones, gr = g[AR.paso]; AR.opc[gr.id] = f.dataset.v; pintarArmar();
    const sig = g.findIndex((x, i) => i > AR.paso && !AR.opc[x.id]);
    if (sig > -1) setTimeout(() => { AR.paso = sig; pintarArmar(); }, 480);
  }
});
$('#armarAtras').addEventListener('click', () => { AR.paso = Math.max(0, AR.paso - 1); pintarArmar(); });
$('#armarOk').addEventListener('click', () => {
  kit.carrito.agregar(AR.p.id, 1, { opc: { ...AR.opc }, origen: AR.origen || $('#armarOk') });
  const n = AR.p.nombre; armarCerrar(); toast(`A tu bandeja: ${n}`);
});
document.addEventListener('click', e => { const b = e.target.closest('[data-armar]'); if (b) armarAbrir(b.dataset.armar, b); });
// el "+" de un producto con opciones abre las fichas en vez de sumar directo
document.addEventListener('click', e => {
  const b = e.target.closest('.carta [data-kit-add]'); if (!b) return;
  const p = PROD.get(b.dataset.kitAdd); if (!p?.opciones?.length) return;
  e.preventDefault(); e.stopImmediatePropagation(); armarAbrir(p.id, b);
}, true);

/* ---------- carta: una sección por vez en el celu ---------- */
const tabs = $$('#cartaTabs [role="tab"]'), cols = $$('#cartaCols .col');
let colAct = 0;
function irCol(i, subir) {
  colAct = (i + cols.length) % cols.length;
  tabs.forEach((t, k) => t.setAttribute('aria-selected', k === colAct));
  cols.forEach((c, k) => c.classList.toggle('activa', k === colAct));
  const fila = $('#cartaTabs'); fila.scrollTo({ left: tabs[colAct].offsetLeft - 20, behavior: 'smooth' });
  if (subir) { const top = $('#cartaCols').getBoundingClientRect().top; if (top < 0) scrollBy({ top: top - 140, behavior: 'smooth' }); }
}
tabs.forEach((t, i) => t.addEventListener('click', () => irCol(i)));
$('#cartaPrev').addEventListener('click', () => irCol(colAct - 1, true));
$('#cartaNext').addEventListener('click', () => irCol(colAct + 1, true));

/* ---------- la pared de obra se arrastra (celu y compu angosta) ---------- */
(function arrastre() {
  const el = $('#obraPared'); let x0 = 0, s0 = 0, on = false;
  el.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' || el.scrollWidth <= el.clientWidth + 2) return; on = true; x0 = e.clientX; s0 = el.scrollLeft; el.setPointerCapture(e.pointerId); el.classList.add('arrastra'); });
  el.addEventListener('pointermove', e => { if (on) el.scrollLeft = s0 - (e.clientX - x0); });
  const fin = () => { if (!on) return; on = false; el.classList.remove('arrastra'); };
  el.addEventListener('pointerup', fin); el.addEventListener('pointercancel', fin);
  el.addEventListener('dragstart', e => e.preventDefault());
  const ajustar = () => el.style.setProperty('--rielw', el.scrollWidth + 'px'); ajustar(); addEventListener('resize', ajustar);
})();

/* ---------- el kit ---------- */
document.addEventListener('kit:carta', e => { (e.detail.productos || []).forEach(p => PROD.set(p.id, p)); pintarPreciosPromos(); if (actual) { const c = $('.cedula__p b'); if (c) c.textContent = totalPar(actual); } });
const cuenta = () => { const n = (kit?.carrito?.lineas || []).reduce((a, l) => a + (l.cant || 1), 0); $('#cuenta').textContent = n; };
document.addEventListener('kit:carrito', () => setTimeout(cuenta));

const template = (p, ctx) => {
  const v = ctx.precio ? ctx.precio(p) : p.precio;
  const pr = v != null ? ctx.money(v) : null;
  const brunch = p.categoria === 'promos' && p.opciones?.length;
  const accion = brunch ? `<button class="btn-armar" type="button" data-armar="${esc(p.id)}">Armar</button>` : (ctx.pedible(p) ? `<div class="kit-qty" data-kit-qty="${esc(p.id)}"></div>` : '');
  const desc = p.descripcion || (p.opciones?.length && !brunch ? p.opciones[0].valores.map(x => x.nombre).join(' · ') : '');
  return `<p class="it__n">${esc(p.nombre)} ${(p.etiquetas || []).map(ctx.etiquetaHTML).join('')}</p>
    ${desc ? `<p class="it__d">${esc(desc)}</p>` : ''}
    <div class="it__lado"><span class="it__p">${pr ?? 'Consultar'}</span>${accion}</div>`;
};

let kitPedido = null;
function cargarKit() { if (kitPedido) return kitPedido; kitPedido = import('../kit/kit.js?v=124').then(({ initKit }) => initKit({
  config: 'cliente.json',
  carta: { template, itemClass: 'it', etiquetas: { casa: { label: 'De la casa' }, veggie: { label: 'Sin carne' } } },
  carrito: { label: 'Tu bandeja', fab: false },
  badge: true,
})).then(k => { kit = k; cuenta(); pintarPreciosPromos(); return k; }).catch(err => console.error('[musa] kit', err)); return kitPedido; }
setTimeout(cargarKit, 3000);

/* la píldora del panel no tapa la portada */
new IntersectionObserver(es => html.classList.toggle('en-portada', es[0].isIntersecting), { threshold: .25 }).observe(heroEl);
