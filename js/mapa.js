// ============================================
// MAPA — el de «menú»: la constelación
// ============================================
//
// Cada página es una estrella (un punto y su nombre) y cada conexión una línea.
// Se colocan en porcentajes sobre `.constelacion`, así que redimensionar no
// pide recalcular nada. Con «editar mapa» las estrellas se arrastran y, pulsando
// dos, se unen o se separan; se guarda mientras dure la pestaña.
//
// Las celdas siguen teniendo su casilla (`pos_Y_X`, que es solo un selector),
// pero a dónde se va desde cada una ya no lo decide la rejilla: lo deciden las
// conexiones. De fábrica salen de la rejilla (cada celda con las de al lado), y
// quien visita puede mover las estrellas y unirlas a su gusto en «menú».

import { casillas, getNombrePagina, irACeldaLlamada, actualizarVista, nombreVisible, hrefDe } from "./navigation.js";
import { pintarVecinosHeader } from "./barra.js";

let NOMBRES_CELDAS = {};
let POS = {};        // nombre → [x, y] en unidades de casilla, con decimales
let CONEX = [];      // pares [a, b] de nombres de celda
let FABRICA = null;  // { pos, conex } sin tocar, para «restablecer»
let GUARDADO = null; // clave de sessionStorage; sin ella el mapa no se edita

/** Lo llama configurarNavegacion(): las celdas y, si el mapa se edita, dónde guardarlo. */
export function configurarMapa({ nombres, editable }) {
  NOMBRES_CELDAS = nombres;
  GUARDADO = editable || null;
  FABRICA = deFabrica();
  ({ pos: POS, conex: CONEX } = leerConstelacion() || structuredClone(FABRICA));
}

/** Dónde está la estrella de una celda, [x, y] en casillas. */
export const posDe = (nombre) => POS[nombre];

/**
 * La constelación que sale de la rejilla: cada celda en su casilla, unida a las
 * de al lado.
 *
 * Cada visita sale un poco distinta: cada estrella se aparta de su casilla
 * hasta un 20%. No más, porque las flechas del teclado buscan la conectada que
 * queda en esa dirección y con más desorden dejarían de acertar.
 */
function deFabrica() {
  const pos = {}, conex = [];
  const baile = () => (Math.random() - 0.5) * 0.4;
  for (const [clave, nombre] of Object.entries(NOMBRES_CELDAS)) {
    const [y, x] = clave.split("_").map(Number);
    pos[nombre] = [x + baile(), y + baile()];
    for (const [dy, dx] of [[0, 1], [1, 0]]) {
      const vecina = NOMBRES_CELDAS[`${y + dy}_${x + dx}`];
      if (vecina) conex.push([nombre, vecina]);
    }
  }
  return { pos, conex };
}

/**
 * Lo que dejó esta pestaña al editar el mapa, si sigue valiendo. En
 * sessionStorage y no en localStorage: un mapa desordenado hace meses, en una
 * visita que no tiene nada que ver, se lee como que el sitio está roto.
 */
function leerConstelacion() {
  if (!GUARDADO) return null;
  try {
    const g = JSON.parse(sessionStorage.getItem(GUARDADO));
    const nombres = Object.values(NOMBRES_CELDAS);
    const vale = g && nombres.every(n => Array.isArray(g.pos?.[n])) &&
      g.conex.every(par => par.every(n => nombres.includes(n)));
    return vale ? g : null;
  } catch { return null; }
}

function guardarConstelacion() {
  try { sessionStorage.setItem(GUARDADO, JSON.stringify({ pos: POS, conex: CONEX })); }
  catch { /* modo privado o sin espacio: se pierde al recargar y ya está */ }
}

/**
 * Las celdas unidas a `nombre`, con hacia dónde cae cada una. En el sentido del
 * reloj empezando por arriba (arriba, derecha, abajo, izquierda): es el orden de
 * la barra. El octavo de vuelta de más es para que «arriba» siga siendo la
 * primera aunque caiga un poco a la izquierda.
 */
export function conectadas(nombre = getNombrePagina()) {
  const [x0, y0] = POS[nombre] || [0, 0];
  const giro = ({ dx, dy }) => (Math.atan2(dx, -dy) + Math.PI * 2.25) % (Math.PI * 2);
  return CONEX.filter(par => par.includes(nombre))
    .map(([a, b]) => (a === nombre ? b : a))
    .map(n => ({ nombre: n, dx: POS[n][0] - x0, dy: POS[n][1] - y0 }))
    .sort((p, q) => giro(p) - giro(q));
}

const TEXTOS = {
  es: { menu: "menú", cerrar: "cerrar", editar: "editar mapa", hecho: "hecho", restablecer: "restablecer",
        ayuda: "arrastra una página para moverla · pulsa dos para unirlas o separarlas" },
  en: { menu: "menu", cerrar: "close", editar: "edit map", hecho: "done", restablecer: "reset",
        ayuda: "drag a page to move it · tap two to join or split them" },
  ca: { menu: "menú", cerrar: "tancar", editar: "editar mapa", hecho: "fet", restablecer: "restablir",
        ayuda: "arrossega una pàgina per moure-la · prem-ne dues per unir-les o separar-les" },
};
export const textos = () => TEXTOS[document.documentElement.lang] || TEXTOS.es;

let overlayEl = null;
let cieloEl = null;
let ayudaEl = null;
let editando = false;
let elegida = null;      // en edición: la estrella pulsada, esperando pareja
let saltarClic = false;  // el clic que llega al soltar un arrastre no cuenta

export const mapaAbierto = () => !!overlayEl?.classList.contains("visible");

/**
 * Lo del mapa que va en la fila de los controles con «menú» abierto: editar, o
 * restablecer y hecho. Sin clave donde guardarlo (el archive), nada.
 */
export function controlesDelMapa() {
  if (!GUARDADO) return [];
  const t = textos();
  const cambiar = (hacer) => () => { hacer(); elegida = null; pintarConstelacion(); pintarVecinosHeader(); };
  if (!editando) return [{ texto: t.editar, alPulsar: cambiar(() => { editando = true; }) }];
  return [
    { texto: t.restablecer, alPulsar: cambiar(() => {
      ({ pos: POS, conex: CONEX } = structuredClone(FABRICA));
      try { sessionStorage.removeItem(GUARDADO); } catch { /* sin storage no había nada guardado */ }
    }) },
    { texto: t.hecho, alPulsar: cambiar(() => { editando = false; }) },
  ];
}

/** El rectángulo que de verdad tiene celdas: el marco del mapa de «menú». */
function marcoOcupado() {
  const c = casillas(), ys = c.map(([y]) => y), xs = c.map(([, x]) => x);
  return { y0: Math.min(...ys), y1: Math.max(...ys), x0: Math.min(...xs), x1: Math.max(...xs) };
}

/** El marco del dibujo, en casillas: lo ocupado más media de aire por lado. */
function marcoCielo() {
  const { y0, y1, x0, x1 } = marcoOcupado();
  return { x0: x0 - 0.5, y0: y0 - 0.5, ancho: x1 - x0 + 1, alto: y1 - y0 + 1 };
}

/**
 * En qué esquina del punto va el nombre: abajo a la derecha si puede, y si no
 * la esquina que menos estorbe. Por orden de gravedad: salirse de la pantalla,
 * pisar un nombre ya puesto (`puestas`), tapar otra estrella (`puntos`) y que
 * le pase por detrás una línea propia. Todo en píxeles de pantalla, que es
 * donde se pisan o no; `cw` y `ch` son lo que mide ahí una casilla.
 */
function ladoEtiqueta(nombre, [px, py], [ancho, alto], [cw, ch], puestas, puntos) {
  const lineas = conectadas(nombre);
  const mejor = [["abajo-der", 1, 1], ["abajo-izq", -1, 1], ["arriba-der", 1, -1], ["arriba-izq", -1, -1]]
    .map(([clase, sx, sy]) => {
      const x0 = sx > 0 ? px + 6 : px - 6 - ancho, y0 = sy > 0 ? py + 4 : py - 4 - alto;
      const caja = { x0, y0, x1: x0 + ancho, y1: y0 + alto };
      const pisa = (c) => c.x0 < caja.x1 && c.x1 > caja.x0 && c.y0 < caja.y1 && c.y1 > caja.y0;
      const coste =
        (x0 < 0 || caja.x1 > window.innerWidth ? 10 : 0) +
        5 * puestas.filter(pisa).length +
        3 * puntos.filter(([x, y]) => pisa({ x0: x - 5, x1: x + 5, y0: y - 5, y1: y + 5 })).length +
        lineas.filter(({ dx, dy }) => {
          const x = dx * cw * sx, y = dy * ch * sy;
          return x > 0 && y > -0.18 * x && y < 2.7 * x;
        }).length;
      return { clase, caja, coste };
    })
    .sort((a, b) => a.coste - b.coste)[0];
  puestas.push(mejor.caja);
  return mejor.clase;
}

// Cerrado no se pinta: crearía botones y forzaría el layout en cada cambio de
// página para nada; abrirMinimapExpandido() lo pinta al abrir.
export function pintarConstelacion() {
  if (!cieloEl || !mapaAbierto()) return;
  const m = marcoCielo();
  const pct = ([x, y]) => [(x - m.x0) / m.ancho * 100, (y - m.y0) / m.alto * 100];
  const actual = getNombrePagina();
  const caja = cieloEl.getBoundingClientRect();
  const casilla = [caja.width / m.ancho || 1, caja.height / m.alto || 1];
  const enPantalla = (nombre) => { const [x, y] = pct(POS[nombre]); return [caja.left + x / 100 * caja.width, caja.top + y / 100 * caja.height]; };
  const puntos = Object.values(NOMBRES_CELDAS).map(enPantalla), puestas = [];
  // Lo que ocupa un nombre, a ojo: basta para saber si pisa algo o se sale.
  const letra = window.innerWidth <= 768 ? 11.2 : 12.5;

  cieloEl.classList.toggle("editando", editando);
  cieloEl.classList.remove("con-foco");
  if (ayudaEl) { ayudaEl.textContent = textos().ayuda; ayudaEl.hidden = !editando; }

  cieloEl.innerHTML = `<svg aria-hidden="true">${CONEX.map(([a, b]) => {
    const [x1, y1] = pct(POS[a]), [x2, y2] = pct(POS[b]);
    const mia = a === actual || b === actual ? ' class="mia"' : "";
    return `<line${mia} data-a="${a}" data-b="${b}" x1="${x1}%" y1="${y1}%" x2="${x2}%" y2="${y2}%" pathLength="1"/>`;
  }).join("")}</svg>`;

  for (const nombre of Object.values(NOMBRES_CELDAS)) {
    const [x, y] = pct(POS[nombre]);
    const visible = nombreVisible(nombre);
    // Un enlace a su página (el clic lo lleva crearOverlay: en el lienzo, o
    // elegir y unir al editar); sin arrastre del navegador, que la mueve el nuestro.
    const estrella = document.createElement("a");
    estrella.href = hrefDe(nombre);
    estrella.draggable = false;
    const medida = [visible.length * letra * 0.62 + 8, letra * 1.5];
    estrella.className = `estrella ${ladoEtiqueta(nombre, enPantalla(nombre), medida, casilla, puestas, puntos)}`;
    estrella.classList.toggle("activa", nombre === actual);
    estrella.classList.toggle("elegida", nombre === elegida);
    estrella.dataset.nombre = nombre;
    estrella.style.left = `${x}%`;
    estrella.style.top = `${y}%`;
    estrella.setAttribute("aria-label", `Ir a ${visible}`);
    estrella.innerHTML = `<span class="estrella-punto"></span><span class="estrella-nombre"></span>`;
    estrella.lastChild.textContent = visible;
    cieloEl.appendChild(estrella);
  }
}

/** Al pasar por una estrella: ella, sus líneas y las que tiene unidas; el resto se apaga. */
function enfocar(nombre) {
  const cerca = new Set(nombre ? [nombre, ...conectadas(nombre).map(c => c.nombre)] : []);
  cieloEl.classList.toggle("con-foco", !!nombre);
  cieloEl.querySelectorAll(".estrella").forEach(e => e.classList.toggle("en-foco", cerca.has(e.dataset.nombre)));
  cieloEl.querySelectorAll("line").forEach(l => l.classList.toggle("en-foco", l.dataset.a === nombre || l.dataset.b === nombre));
}

function alPulsarEstrella(nombre) {
  if (!editando) {
    irACeldaLlamada(nombre);
    actualizarVista();
    setTimeout(cerrarMinimapExpandido, 650);
    return;
  }
  // En edición: la primera se queda elegida; la segunda se une a ella, o se
  // separa si ya lo estaban.
  if (elegida && elegida !== nombre) {
    const i = CONEX.findIndex(par => par.includes(elegida) && par.includes(nombre));
    if (i >= 0) CONEX.splice(i, 1); else CONEX.push([elegida, nombre]);
    guardarConstelacion();
    elegida = null;
  } else {
    elegida = elegida ? null : nombre;
  }
  pintarConstelacion();
}

/** En edición, arrastrar una estrella la mueve; las líneas la siguen. */
function empezarArrastre(e) {
  const estrella = e.target.closest(".estrella");
  if (!editando || !estrella) return;
  const nombre = estrella.dataset.nombre;
  const caja = cieloEl.getBoundingClientRect(), m = marcoCielo();
  let movida = false;

  const mover = (ev) => {
    if (!movida && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 5) return;
    movida = true;
    const fx = Math.min(1, Math.max(0, (ev.clientX - caja.left) / caja.width));
    const fy = Math.min(1, Math.max(0, (ev.clientY - caja.top) / caja.height));
    POS[nombre] = [m.x0 + fx * m.ancho, m.y0 + fy * m.alto];
    estrella.style.left = `${fx * 100}%`;
    estrella.style.top = `${fy * 100}%`;
    cieloEl.querySelectorAll("line").forEach(l => {
      if (l.dataset.a === nombre) { l.setAttribute("x1", `${fx * 100}%`); l.setAttribute("y1", `${fy * 100}%`); }
      if (l.dataset.b === nombre) { l.setAttribute("x2", `${fx * 100}%`); l.setAttribute("y2", `${fy * 100}%`); }
    });
  };
  const soltar = () => {
    window.removeEventListener("pointermove", mover);
    window.removeEventListener("pointerup", soltar);
    window.removeEventListener("pointercancel", soltar);
    if (!movida) return;   // fue un toque: lo lleva el `click`
    saltarClic = true;
    setTimeout(() => { saltarClic = false; }, 0);
    guardarConstelacion();
    pintarConstelacion();
  };
  window.addEventListener("pointermove", mover);
  window.addEventListener("pointerup", soltar);
  window.addEventListener("pointercancel", soltar);
}

export function crearOverlay() {
  overlayEl = document.createElement("div");
  overlayEl.classList.add("minimap-overlay");
  // El mapa es navegación: un <nav> con un enlace por página (las líneas, un <svg>).
  cieloEl = document.createElement("nav");
  cieloEl.classList.add("constelacion");
  ayudaEl = document.createElement("p");
  ayudaEl.classList.add("constelacion-ayuda");
  ayudaEl.hidden = true;
  overlayEl.append(ayudaEl, cieloEl);

  overlayEl.addEventListener("click", (e) => {
    if (saltarClic) return;
    const estrella = e.target.closest(".estrella");
    if (estrella && !editando && (e.metaKey || e.ctrlKey || e.shiftKey)) return;   // en otra pestaña, como cualquier enlace
    if (estrella) { e.preventDefault(); alPulsarEstrella(estrella.dataset.nombre); }
    else if (editando) { elegida = null; pintarConstelacion(); }
    else cerrarMinimapExpandido();
  });
  cieloEl.addEventListener("pointerdown", empezarArrastre);
  const foco = (e) => enfocar(e.target.closest?.(".estrella")?.dataset.nombre);
  cieloEl.addEventListener("mouseover", foco);
  cieloEl.addEventListener("focusin", foco);
  cieloEl.addEventListener("mouseleave", () => enfocar(null));
  cieloEl.addEventListener("focusout", () => enfocar(null));

  document.body.appendChild(overlayEl);
}

export function abrirMinimapExpandido() {
  overlayEl.classList.add("visible");
  document.body.classList.add("menu-abierto");
  pintarConstelacion();
  // Al abrir, las líneas se trazan; la clase se quita para que repintar (ir a
  // otra página, editar) no las vuelva a trazar.
  cieloEl.classList.add("abriendo");
  setTimeout(() => cieloEl.classList.remove("abriendo"), 900);
  pintarVecinosHeader();
}

export function cerrarMinimapExpandido() {
  editando = false;
  elegida = null;
  overlayEl.classList.remove("visible");
  document.body.classList.remove("menu-abierto");
  pintarVecinosHeader();
}

// Al cambiar el tamaño de la ventana, los nombres del mapa se recolocan (con un respiro de 120 ms).
let reajuste = null;
const reajustarPronto = () => { clearTimeout(reajuste); reajuste = setTimeout(pintarConstelacion, 120); };
window.addEventListener("resize", reajustarPronto);
window.addEventListener("orientationchange", reajustarPronto);
