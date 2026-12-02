// ============================================
// HTML — cada cosa en su caja, con la etiqueta que la abre y la que la cierra
// ============================================
//
// En el modo html (style.css, MODOS DE COLOR) los títulos, los párrafos y los
// enlaces del contenido y la barra van en un recuadro fino con
// su etiqueta de HTML escrita encima (<p>) y debajo (</p>), como en un editor
// de código (manu, 2 dic 2026; antes se probó a escribirlas dentro del texto,
// a colgarlas como en una tienda y en pestañas). La fila de webs, las listas
// y los controles de abajo no llevan (en el móvil se amontonaban sobre el texto).
//
// Aquí solo se marca cada cosa (`con-etq`) y se le pone un <span class="etq">
// vacío; el dibujo y los nombres son de style.css. Un enlace de dentro de un
// texto lleva dos, delante y detrás, en su mismo renglón (encima y debajo
// taparían los renglones vecinos). Sin letras dentro, no se copian al
// seleccionar. Se arranca solo al importarlo (index.js) y lo quita
// todo al salir del modo. Sin imports.

const raiz = document.documentElement;
const CONTENIDO = "main :is(h1, h2, h3, p, a)";
// Estos llevan el texto en otra etiqueta de dentro y se marcan igual.
// shortcut: la barra es un <div> con el <nav> dentro (que no ocupa: display: contents) y «menú» al lado; el recuadro es el del <div> y la etiqueta dice <nav>.
const SIEMPRE = ".header-topright, .contacto-portada a";
const NOMBRE = { ".header-topright": "nav" };
const FUERA = ".wp, .plista, .pgrid-item, .menu-btn, .controles, .header-topright, .skip-link, [data-letras]";

const textoPropio = (el) => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
const esEtq = (n) => n?.nodeType === 1 && n.classList.contains("etq");

const etq = (nombre, clase = "") => {
  const s = document.createElement("span");
  s.className = "etq " + clase;
  s.dataset.etq = nombre;
  s.setAttribute("aria-hidden", "true");
  return s;
};

function marcar(el) {
  const enLinea = el.tagName === "A" && getComputedStyle(el).display === "inline";
  if (enLinea ? esEtq(el.nextSibling) : esEtq(el.lastChild)) return;
  const nombre = Object.entries(NOMBRE).find(([sel]) => el.matches(sel))?.[1] || el.tagName.toLowerCase();
  el.classList.add("con-etq");
  if (enLinea) { el.before(etq(nombre)); return el.after(etq(nombre, "etq-cierra")); }
  // Las etiquetas se colocan desde su recuadro: si no era ya referencia de nada, lo es.
  if (getComputedStyle(el).position === "static") el.classList.add("etq-rel");
  el.append(etq(nombre, "etq-caja"));
}

function repasar() {
  if (raiz.dataset.tinte !== "html") {
    document.querySelectorAll(".etq").forEach(e => e.remove());
    return document.querySelectorAll(".con-etq").forEach(e => e.classList.remove("con-etq", "etq-rel"));
  }
  document.querySelectorAll(`${CONTENIDO}, ${SIEMPRE}`).forEach(el => {
    // Sin lo que no es contenido, lo que no se ve (el h1 de 1 px de cada celda) ni lo que solo envuelve a otros.
    if (!el.matches(SIEMPRE) && (el.closest(FUERA) || el.offsetWidth < 2 || !textoPropio(el))) return;
    marcar(el);
  });
}

// Al cambiar de modo y cada vez que el lienzo pinta algo (otra página, otro
// idioma). Lo que hace `repasar` vuelve a avisar, pero la segunda pasada ya no
// toca nada.
let pendiente = 0;
const avisar = () => { pendiente ||= requestAnimationFrame(() => { pendiente = 0; repasar(); }); };
new MutationObserver(avisar).observe(raiz, { attributes: true, attributeFilter: ["data-tinte"], childList: true, subtree: true });
repasar();
