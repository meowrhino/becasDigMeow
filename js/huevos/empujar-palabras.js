// HUEVO — lo que pasea despeina el texto.
// Cuando una pegatina suelta, el gato o el rinoceronte tocan una palabra, la
// apartan y la dejan torcida donde cae: cuanto más rato faltas, más revuelto
// está el texto. En cuanto vuelves, cada palabra corre a su sitio. No sabe de
// los otros huevos más que por lo que dejan en la página (EMPUJAN) y por el
// aviso de un golpe (`huevo:golpe`), que hace saltar las de alrededor. Las
// barras (el menú y los controles) también reciben.
//
// El texto sigue siendo el mismo: solo mientras dura la pelea (PELEA) cada
// palabra va envuelta en un <span> que es una caja que se puede mover. Si al
// serlo alguna línea se parte por otro sitio, se corrige para que no se note
// (`bx`, `by`). Al acabar se quitan los <span> y la página queda como estaba.

import { alAusentarse, quieto } from "./ausencia.js";

const AQUI = ".celda.activa, .proy-ficha";   // en qué páginas pasa: en todas las del lienzo (donde no hay texto, solo las barras) y en las fichas
const TEXTOS = ".celda.activa .scroll-content, .proy-ficha, .header-topright, .controles summary, body:has(.celda.welcome.activa) > .contacto-portada";   // dónde hay palabras que empujar: el texto (de una página del lienzo o de una ficha) y las barras (y el contacto de la portada)
const PELEA = "huevo-pelea";                                             // la clase de <html> mientras dura (style.css)
const EMPUJAN = ".bloque-emoji[data-quieta] i, .huevo-rino span";     // quién las empuja
const ALCANCE = 14;   // px alrededor de lo que pasa en los que toca una palabra
const LEJOS = 46;     // px que una palabra puede acabar lejos de su sitio
const GIRO = 14;      // grados que puede acabar torcida, hacia un lado o hacia el otro
const RITMO = 6;      // px por segundo que la aparta quien la tiene justo debajo: poco, que se note con el rato
const VUELO = 5;      // un golpe lanza la palabra a esta velocidad: su radio × esto, en px por segundo
const FRENO = 150;    // ms que tarda en pararse la que sale volando
const VUELTA = 220;   // ms: lo que tarda cada palabra en recolocarse cuando vuelves

let palabras = [];    // { el, estaba, x, y, mitad, lados, bx, by, dx, dy, vx, vy, giro, seVe }: el centro en reposo, entre qué dos x cabe, la corrección por ser caja, lo que está apartada, lo que vuela y hacia dónde se tuerce
let ausente = false, andando = false, medidas = false, antes = 0;

/** Dónde está pintado un trozo de texto: lo mismo suelto en su línea que dentro de una caja. */
function tinta(nodo, desde = 0, hasta = nodo.length) {
  const trozo = document.createRange();
  trozo.setStart(nodo, desde);
  trozo.setEnd(nodo, hasta);
  return trozo.getBoundingClientRect();
}

/**
 * Envuelve cada palabra de `raices` en un <span class="empujable"> (los
 * espacios se quedan fuera) y devuelve los <span> con dónde estaba cada
 * palabra antes de tocar nada. Primero se mide todo y luego se cambia: así el
 * navegador no recoloca la página a cada palabra.
 */
function envolver(raices) {
  const textos = [];
  raices.forEach(raiz => {
    const paseo = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
    while (paseo.nextNode()) if (/\S/.test(paseo.currentNode.nodeValue)) textos.push(paseo.currentNode);
  });
  const estaban = textos.flatMap(t => [...t.nodeValue.matchAll(/\S+/g)].map(m => tinta(t, m.index, m.index + m[0].length)));
  const cajas = [];
  textos.forEach(t => t.replaceWith(...t.nodeValue.split(/(\s+)/).filter(Boolean).map(trozo => {
    if (!/\S/.test(trozo)) return trozo;
    const palabra = document.createElement("span");
    palabra.className = "empujable";
    palabra.textContent = trozo;
    cajas.push(palabra);
    return palabra;
  })));
  return cajas.map((el, n) => ({ el, estaba: estaban[n] }));
}

/** Pone una palabra donde le toca: la corrección más lo que está apartada, y torcida según lo lejos que esté. */
function pintar(p) {
  const x = p.bx + p.dx, y = p.by + p.dy, ida = Math.hypot(p.dx, p.dy);
  p.el.style.transform = !x && !y ? ""
    : `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)` + (ida ? ` rotate(${(ida / LEJOS * p.giro).toFixed(1)}deg)` : "");
}

/** Se acabó la pelea: fuera los <span>, y el texto queda tal como estaba antes de empezar. */
function recoger() {
  const padres = new Set();
  palabras.forEach(({ el }) => {
    if (!el.parentNode) return;   // la página se ha repintado (otro idioma) y ya no está
    padres.add(el.parentNode);
    // Si el modo buscaminas la partió en letras a media pelea (js/modos/buscaminas.js), vuelve su texto: sus letras sueltas se quedarían.
    el.replaceWith(...(el.dataset.letras !== undefined ? [el.dataset.letras] : el.childNodes));
  });
  padres.forEach(padre => padre.normalize());   // los trozos, otra vez un solo texto
  palabras = [];
  document.documentElement.classList.remove(PELEA);
}

/**
 * Las palabras de `raices`, hechas cajas sin que nada cambie de sitio. Entre
 * dos cajas el navegador puede partir la línea donde antes no podía («(»
 * pegado a un enlace, una línea que cabía por un pelo): cada palabra se deja
 * donde estaba.
 */
function encajar(raices) {
  const nuevas = envolver(raices)
    .map(caja => ({ ...caja, x: 0, y: 0, mitad: 0, lados: [0, 0], bx: 0, by: 0, dx: 0, dy: 0, vx: 0, vy: 0, giro: (Math.random() * 2 - 1) * GIRO, seVe: false }));
  const estan = nuevas.map(p => tinta(p.el.firstChild));
  nuevas.forEach((p, n) => {
    const bx = p.estaba.left - estan[n].left, by = p.estaba.top - estan[n].top;
    if (Math.hypot(bx, by) < 0.5) return;   // lo que no se ve no se corrige
    p.bx = bx;
    p.by = by;
    pintar(p);
  });
  medidas = false;
  return nuevas;
}

/**
 * Empieza la pelea: las palabras de la página, hechas cajas. Si ya había una
 * (cambia el modo o la ventana), cada palabra que sigue ahí se queda apartada
 * donde estaba: sin esto el texto se recolocaba solo, de golpe, sin que nadie volviera.
 */
function montar() {
  const antes = new Map();   // cada palabra que sigue ahí, por su texto y en orden (las de las barras repintadas ya no están)
  palabras.forEach(p => {
    if (!p.el.isConnected) return;
    const t = p.el.textContent;
    antes.set(t, [...(antes.get(t) ?? []), p]);
  });
  recoger();
  document.documentElement.classList.add(PELEA);
  palabras = encajar([...document.querySelectorAll(TEXTOS)]);
  palabras.forEach(p => {
    const v = antes.get(p.el.textContent)?.shift();
    if (!v) return;
    Object.assign(p, { dx: v.dx, dy: v.dy, vx: v.vx, vy: v.vy, giro: v.giro });
    pintar(p);
  });
}

// Si a media pelea cambia el modo (modos-solos.js), la barra se vuelve a pintar
// (js/navigation.js, que escucha antes) y la letra puede ser otra (ebook, html):
// cada palabra cae en otro sitio, así que la pelea empieza de cero.
document.addEventListener("modos:cambian", () => {
  if (ausente && palabras.length) montar();
});

/** Dónde está cada palabra en reposo, y cuáles se ven (a las demás no llega nadie). */
function medir() {
  const cajas = new Map();   // fuera de su caja con scroll una palabra se cortaría; las de las barras, hasta el borde de la pantalla
  palabras.forEach(p => {
    const caja = p.el.closest(".scroll-content");
    if (!cajas.has(caja)) { const c = caja?.getBoundingClientRect(); cajas.set(caja, c ? [c.left, c.right] : [0, innerWidth]); }
    p.lados = cajas.get(caja);
    const r = p.el.getBoundingClientRect();   // girada sobre su centro: el centro no cambia. La corrección va dentro: es donde se ve en reposo
    p.x = r.left + r.width / 2 - p.dx;
    p.y = r.top + r.height / 2 - p.dy;
    p.mitad = p.el.offsetWidth / 2;
    p.seVe = r.bottom > 0 && r.top < innerHeight;
  });
  medidas = true;
}
// La fila de capturas avanza sola cuadro a cuadro: su scroll no mueve ninguna palabra.
const desmedir = (e) => { if (!e.target.closest?.(".welcome-proyectos")) medidas = false; };

function cuadro(ahora) {
  const dt = Math.min(ahora - antes, 100);
  const vuelta = 1 - Math.exp(-dt / VUELTA);
  antes = ahora;
  // Primero se lee todo y luego se escribe: así el navegador no recoloca nada a medias.
  // Quien ya ha vuelto no ve empujar a nadie: las palabras solo vuelven.
  const empujan = !ausente ? [] : [...document.querySelectorAll(EMPUJAN)].map(el => {
    const r = el.getBoundingClientRect();
    const tam = Math.max(r.width, r.height);
    const peso = Math.min(1, Math.max(0.5, tam / 60));   // una pegatina pequeña (las de móvil) empuja menos y de más cerca
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, radio: tam / 2 + ALCANCE * peso, ritmo: RITMO * peso * dt / 1000, tope: LEJOS * peso };
  });
  if (!medidas) medir();

  let moviendose = false;
  palabras.forEach(p => {
    const dx = p.dx, dy = p.dy, estaba = Math.hypot(dx, dy);
    if (!ausente) {
      if (!estaba) return;
      p.vx = p.vy = 0;
      p.dx -= dx * vuelta;
      p.dy -= dy * vuelta;
      if (Math.hypot(p.dx, p.dy) < 0.1) p.dx = p.dy = 0;
    } else if (p.seVe) {
      if (p.vx || p.vy) {   // la que salió volando de un golpe: llega el doble de lejos que las apartadas
        p.dx += p.vx * dt / 1000;
        p.dy += p.vy * dt / 1000;
        p.vx *= Math.exp(-dt / FRENO);
        p.vy *= Math.exp(-dt / FRENO);
        if (Math.hypot(p.vx, p.vy) < 3) p.vx = p.vy = 0;
        const ida = Math.hypot(p.dx, p.dy);
        if (ida > 2 * LEJOS) { p.dx *= 2 * LEJOS / ida; p.dy *= 2 * LEJOS / ida; }
      }
      empujan.forEach(e => {
        // Desde donde está ahora, no desde su sitio: la que ya apartaron se puede volver a apartar.
        const hx = p.x + p.dx - e.x, hy = p.y + p.dy - e.y, lejos = Math.hypot(hx, hy);
        if (lejos >= e.radio || !lejos) return;
        const golpe = e.ritmo * (1 - lejos / e.radio) / lejos;
        p.dx += hx * golpe;
        p.dy += hy * golpe;
        // Hasta un tope: llegada ahí, quien pasa le pasa por encima.
        const tope = Math.max(e.tope, estaba), ida = Math.hypot(p.dx, p.dy);
        if (ida > tope) { p.dx *= tope / ida; p.dy *= tope / ida; }
      });
      p.dx = Math.max(Math.min(0, p.lados[0] + p.mitad - p.x), Math.min(Math.max(0, p.lados[1] - p.mitad - p.x), p.dx));   // sin salirse por los lados
      p.dy = Math.max(Math.min(0, 10 - p.y), Math.min(Math.max(0, innerHeight - 10 - p.y), p.dy));                             // ni por arriba o por abajo (las de las barras, que están en el borde)
    }
    if (p.dx === dx && p.dy === dy) return;   // nadie la ha tocado: ni se escribe
    moviendose = true;
    pintar(p);
  });

  if (moviendose || empujan.length) requestAnimationFrame(cuadro);
  else if (ausente) setTimeout(() => requestAnimationFrame(cuadro), 400);   // nadie pasea todavía: se mira de vez en cuando
  else {
    andando = false;
    removeEventListener("scroll", desmedir, true);
    removeEventListener("resize", alCambiar);
    recoger();
  }
}

/** Si cambia el tamaño de la ventana el texto se parte de otra manera: se recoloca y la pelea empieza de cero. */
function alCambiar() {
  if (ausente) montar(); else recoger();
}

function irse() {
  if (quieto.matches || !document.querySelector(AQUI)) return;
  montar();
  ausente = true;
  if (andando) return;
  andando = true;
  antes = performance.now();
  addEventListener("scroll", desmedir, { capture: true, passive: true });   // el scroll de la caja de texto no burbujea
  addEventListener("resize", alCambiar);
  requestAnimationFrame(cuadro);
}

// Un golpe (golpe.js): las palabras de alrededor salen despedidas, y se le dice a cuántas ha dado.
document.addEventListener("huevo:golpe", ({ detail: g }) => {
  if (!ausente) return;
  palabras.forEach(p => {
    if (!p.seVe) return;
    const hx = p.x + p.dx - g.x, hy = p.y + p.dy - g.y, lejos = Math.hypot(hx, hy) || 1;
    if (lejos >= g.radio) return;
    g.tocadas++;
    const v = g.radio * VUELO * g.fuerza * (1 - lejos / g.radio) / lejos;
    p.vx += hx * v;
    p.vy += hy * v;
  });
});

alAusentarse(1, irse, () => { ausente = false; });
