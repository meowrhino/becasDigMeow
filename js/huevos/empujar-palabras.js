// HUEVO — lo que pasea despeina el texto.
// Cuando una pegatina suelta, el gato o el rinoceronte tocan una palabra, la
// apartan y la dejan torcida donde cae: cuanto más rato faltas, más revuelto
// está el texto. En cuanto vuelves, cada palabra corre a su sitio. No sabe de
// los otros huevos más que por lo que dejan en la página (EMPUJAN) y por el
// aviso de un golpe (`huevo:golpe`), que hace saltar las de alrededor. El texto
// sigue siendo el mismo: solo se envuelve cada palabra en un <span> la primera
// vez que te vas, y se queda envuelto. Las barras (el menú y los controles)
// también reciben.

import { alAusentarse, quieto } from "./ausencia.js";

const AQUI = ".celda.about.activa";                                   // en qué páginas pasa (de momento, una)
const TEXTOS = ".celda.activa .scroll-content, .header-topright, .controles summary";   // dónde hay palabras que empujar: el texto y las barras
const EMPUJAN = ".bloque-emoji[data-quieta] i, .huevo-rino span";     // quién las empuja
const ALCANCE = 14;   // px alrededor de lo que pasa en los que toca una palabra
const LEJOS = 46;     // px que una palabra puede acabar lejos de su sitio
const GIRO = 14;      // grados que puede acabar torcida, hacia un lado o hacia el otro
const RITMO = 6;      // px por segundo que la aparta quien la tiene justo debajo: poco, que se note con el rato
const VUELO = 5;      // un golpe lanza la palabra a esta velocidad: su radio × esto, en px por segundo
const FRENO = 150;    // ms que tarda en pararse la que sale volando
const VUELTA = 220;   // ms: lo que tarda cada palabra en recolocarse cuando vuelves

let palabras = [];    // { el, x, y, mitad, lados, dx, dy, vx, vy, giro, seVe }: el centro en reposo, entre qué dos x cabe, lo que está apartada, lo que vuela y hacia dónde se tuerce
let ausente = false, andando = false, medidas = false, antes = 0;

/** Cada palabra de `raiz`, en su <span class="empujable">; los espacios se quedan fuera. */
function envolver(raiz) {
  const paseo = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  const textos = [];
  while (paseo.nextNode()) {
    const t = paseo.currentNode;
    if (/\S/.test(t.nodeValue) && !t.parentElement.classList.contains("empujable")) textos.push(t);
  }
  textos.forEach(t => t.replaceWith(...t.nodeValue.split(/(\s+)/).filter(Boolean).map(trozo => {
    if (!/\S/.test(trozo)) return trozo;
    const palabra = document.createElement("span");
    palabra.className = "empujable";
    palabra.textContent = trozo;
    return palabra;
  })));
}

/** Dónde está cada palabra en reposo, y cuáles se ven (a las demás no llega nadie). */
function medir() {
  const cajas = new Map();   // fuera de su caja con scroll una palabra se cortaría; las de las barras, hasta el borde de la pantalla
  palabras.forEach(p => {
    const caja = p.el.closest(".scroll-content");
    if (!cajas.has(caja)) { const c = caja?.getBoundingClientRect(); cajas.set(caja, c ? [c.left, c.right] : [0, innerWidth]); }
    p.lados = cajas.get(caja);
    const r = p.el.getBoundingClientRect();   // girada sobre su centro: el centro no cambia
    p.x = r.left + r.width / 2 - p.dx;
    p.y = r.top + r.height / 2 - p.dy;
    p.mitad = p.el.offsetWidth / 2;
    p.seVe = r.bottom > 0 && r.top < innerHeight;
  });
  medidas = true;
}
const desmedir = () => { medidas = false; };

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
    p.el.style.transform = p.dx || p.dy
      ? `translate(${p.dx.toFixed(1)}px, ${p.dy.toFixed(1)}px) rotate(${(Math.hypot(p.dx, p.dy) / LEJOS * p.giro).toFixed(1)}deg)`
      : "";
  });

  if (moviendose || empujan.length) requestAnimationFrame(cuadro);
  else if (ausente) setTimeout(() => requestAnimationFrame(cuadro), 400);   // nadie pasea todavía: se mira de vez en cuando
  else {
    andando = false;
    removeEventListener("scroll", desmedir, true);
    removeEventListener("resize", desmedir);
  }
}

function irse() {
  if (quieto.matches || !document.querySelector(AQUI)) return;
  const raices = [...document.querySelectorAll(TEXTOS)];
  raices.forEach(envolver);
  palabras.forEach(p => { p.el.style.transform = ""; });   // las de otra página o de antes de cambiar de idioma
  palabras = raices.flatMap(raiz => [...raiz.querySelectorAll(".empujable")]).map(el => ({ el, x: 0, y: 0, mitad: 0, lados: [0, 0], dx: 0, dy: 0, vx: 0, vy: 0, giro: (Math.random() * 2 - 1) * GIRO, seVe: false }));
  medidas = false;
  ausente = true;
  if (andando) return;
  andando = true;
  antes = performance.now();
  addEventListener("scroll", desmedir, { capture: true, passive: true });   // el scroll de la caja de texto no burbujea
  addEventListener("resize", desmedir);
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
