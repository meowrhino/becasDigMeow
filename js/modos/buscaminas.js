// ============================================
// BUSCAMINAS — títulos, enlaces y controles, letra a letra
// ============================================
//
// En el modo secreto (buscaminas; antes «1990», clave `noventa`; style.css,
// MODOS DE COLOR) cada letra de los títulos
// grandes, los enlaces y los controles lleva uno de los colores del 1, el 2 y
// el 3 del buscaminas, al azar con el reparto de un tablero fácil (8×8, 8
// minas: 68 % de unos, 27 % de doses, 6 % de treses), y al pasar el ratón se
// barajan otra vez. El texto corrido no: ahí el verde y el rojo no se leen
// sobre el gris (manu, 2 dic 2026; antes solo los títulos grandes).
//
// El CSS no sabe colorear por letra: aquí se parte el texto en un <span> por
// letra. Se arranca solo al importarlo (index.js) y deshace lo hecho
// al salir del modo.

import { vigilar } from "./vigilar.js";
import { dentroDe } from "../utils.js";

const raiz = document.documentElement;
// Los titulares de los pasos de la metodología son <p>: van aparte (manu, 2 dic 2026: «en los títulos no está»).
const SITIOS = "a, button:not(.bm-casilla), summary, h1, h2, h3, .about-pregunta, .metodologia-titular, body > .welcome-content .marquee-pista > span";
const MARQUEE = ".marquee-pista";
const color = () => { const r = Math.random(); return r < 0.68 ? "#0000ff" : r < 0.94 ? "#008000" : "#ff0000"; };

// Al barajarse, cada letra pasa unos colores al azar antes de quedarse, como si
// lo estuviera calculando; cada una para en su vuelta (manu, 3 dic 2026; a 45 ms
// era «un poco epiléptico»: a 120, ocho cambios por segundo como mucho).
const PASO = 120, VUELTAS = 3, SOBRA = 4;   // ms por vuelta; vueltas mínimas y de más al azar
const quieto = matchMedia("(prefers-reduced-motion: reduce)");
function barajar(spans, finales = spans.map(color)) {
  if (quieto.matches) return spans.forEach((s, i) => { s.style.color = finales[i]; });
  const para = spans.map(() => VUELTAS + Math.floor(Math.random() * SOBRA));
  let vuelta = 0;
  const reloj = setInterval(() => {
    vuelta++;
    spans.forEach((s, i) => { if (vuelta <= para[i]) s.style.color = vuelta === para[i] ? finales[i] : color(); });
    if (vuelta >= VUELTAS + SOBRA) clearInterval(reloj);
  }, PASO);
}

function partir(el) {
  const texto = el.textContent;
  // En el marquee las copias van iguales de dos en dos: la pista corre justo
  // la mitad (js/pages.js) y con colores distintos el bucle daría un salto.
  const gemela = el.parentElement.classList.contains("marquee-pista") ? el.previousElementSibling?.previousElementSibling : null;
  el.dataset.letras = texto;
  el.textContent = "";
  [...texto].forEach((letra, i) => {
    const s = document.createElement("span");
    s.textContent = letra;
    s.setAttribute("aria-hidden", "true");
    s.style.color = gemela?.children[i]?.style.color || color();
    el.append(s);
  });
  // Un lector de pantalla sigue leyendo la palabra entera, no letra a letra:
  // el nombre va en el título o en el enlace que la lleva. Si no hay ninguno
  // (el titular de un paso de la metodología es un <p>, que no admite nombre),
  // la palabra entera va dentro, escondida a la vista.
  const dueño = el.closest("a, button, summary, h1, h2, h3");
  if (!dueño && !el.closest("[aria-hidden='true']")) {
    el.append(Object.assign(document.createElement("span"), { className: "solo-lector", textContent: texto }));
  }
  // Con el texto de todas sus hojas partidas y al día si cambia (zoom(115%)).
  if (dueño && !el.closest("[aria-hidden='true']") && (!dueño.hasAttribute("aria-label") || dueño.dataset.letrasNombre)) {
    const hojas = dueño.dataset.letras ? [dueño] : dueño.querySelectorAll("[data-letras]");
    dueño.setAttribute("aria-label", [...hojas].map(h => h.dataset.letras.trim()).join(" "));
    dueño.dataset.letrasNombre = "1";
  }
}

function juntar(el) {
  if (el.firstElementChild) el.textContent = el.dataset.letras;   // repintada con texto nuevo (modo(claro)): se queda el nuevo
  delete el.dataset.letras;
  const dueño = el.closest("[data-letras-nombre]");
  if (dueño) { dueño.removeAttribute("aria-label"); delete dueño.dataset.letrasNombre; }
}

function repasar() {
  const en1990 = raiz.dataset.tinte === "noventa";
  if (!en1990) {
    document.querySelectorAll("[data-letras]").forEach(juntar);
    // Y el nombre de los que perdieron sus letras al repintarse (el `modo(claro)` de una ficha): que no se quede el de antes.
    return document.querySelectorAll("[data-letras-nombre]").forEach(d => { d.removeAttribute("aria-label"); delete d.dataset.letrasNombre; });
  }
  // Las hojas con texto de cada sitio (un enlace puede llevar un <span> dentro); sin hijos:
  // recién pintada, o repintada con texto nuevo (otro idioma, zoom(115%)). Las letras ya partidas se saltan.
  document.querySelectorAll(SITIOS).forEach(sitio => { if (!sitio.parentElement.closest("[data-letras]")) recorrer(sitio); });
}

// Baja hasta las hojas sin entrar en lo ya partido: sus letras, un <span> cada
// una, eran casi todo lo que se recorría en cada pasada.
function recorrer(el) {
  if (!el.firstElementChild) { if (el.textContent.trim()) partir(el); return; }
  if (el.dataset.letras === undefined) for (const hijo of [...el.children]) recorrer(hijo);
}

// Al pasar el ratón, sus letras se barajan (manu, 2 dic 2026: en todas partes,
// también en el marquee de la portada).
const letras = (el) => el.querySelectorAll("[data-letras] > span, :scope[data-letras] > span");
document.addEventListener("pointerover", (e) => {
  if (raiz.dataset.tinte !== "noventa" || e.pointerType !== "mouse") return;
  const sitio = e.target.closest?.(SITIOS);
  if (sitio && !sitio.closest(MARQUEE)) barajar([...letras(sitio)]);
});

// El marquee no recibe el ratón (pointer-events: none, para que la fila de webs
// de debajo sí): se mira a mano si está encima, y al entrar se baraja la pista
// entera, cada copia igual que su gemela (la de dos antes), o el bucle daría un salto.
const PISTAS = `body > .welcome-content ${MARQUEE}`;
let sobre = null, raton = null, mirando = 0;
document.addEventListener("pointermove", (e) => {
  if (raiz.dataset.tinte !== "noventa" || e.pointerType !== "mouse") return;
  raton = { x: e.clientX, y: e.clientY };
  // Uno por fotograma: el ratón manda más movimientos que fotogramas se pintan.
  mirando ||= requestAnimationFrame(() => {
    mirando = 0;
    if (!document.querySelector(".celda.welcome.activa")) return;
    const pista = [...document.querySelectorAll(PISTAS)].find(p => [...p.children].some(s => dentroDe(s.getBoundingClientRect(), raton.x, raton.y))) || null;
    if (pista && pista !== sobre) barajarPista(pista);
    sobre = pista;
  });
}, { passive: true });

// Los colores finales se eligen antes, cada copia los de su gemela; el baile, todas a la vez.
function barajarPista(pista) {
  const porCopia = [];
  [...pista.children].forEach((copia, k) => {
    porCopia[k] = [...letras(copia)].map((_, i) => porCopia[k - 2]?.[i] || color());
  });
  barajar([...pista.children].flatMap(c => [...letras(c)]), porCopia.flat());
}

// Sin ratón también: cada SOLO ms, un título, un enlace o un marquee de los que
// se ven se baraja por su cuenta (manu, 3 dic 2026: «más lento cuando no hay hover»).
const SOLO = 2500;
setInterval(() => {
  if (raiz.dataset.tinte !== "noventa" || document.hidden || quieto.matches) return;
  const visibles = [...document.querySelectorAll(`[data-letras], ${PISTAS}`)].filter(el => {
    if (el.closest(MARQUEE) && !el.matches(PISTAS)) return false;   // las copias del marquee van con su pista
    const r = el.getBoundingClientRect();
    return r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  });
  const el = visibles[Math.floor(Math.random() * visibles.length)];
  if (el) el.matches(PISTAS) ? barajarPista(el) : barajar([...letras(el)]);
}, SOLO);

// Al cambiar de modo y cada vez que el lienzo pinta algo (otra página, otro
// idioma); fuera del modo, solo para deshacerlo (vigilar.js).
vigilar("noventa", repasar);
