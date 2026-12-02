// ============================================
// HTML — la web enseña sus etiquetas
// ============================================
//
// En el modo html (style.css, MODOS DE COLOR) cada cosa lleva escrita la
// etiqueta de HTML que es de verdad (manu, 2 dic 2026; antes se probó a
// escribirlas dentro del texto, a colgarlas como en una tienda y en pestañas).
// Para que diga algo, la web se marcó ese día con las que le tocan: las
// páginas son <article>, los pasos de la metodología un <ol>, el portfolio y
// los links un <table>, el contacto un <address>, el pie de una ficha un
// <footer>…
//
// Dos dibujos (style.css):
//  - las COSAS (títulos, párrafos, enlaces, botones): un recuadro fino y su
//    etiqueta encima, la que cierra debajo. Un enlace de dentro de un texto
//    lleva las dos en su renglón, delante y detrás (encima y debajo taparían
//    los renglones vecinos);
//  - las CAJAS (lo que contiene otras cosas): borde discontinuo y la etiqueta
//    sobre el borde, como la leyenda de un <fieldset>.
// La fila de webs de la portada (la obra manda), los controles de abajo y lo
// que va en los bordes del buscaminas (en el móvil se amontonaban) no llevan.
//
// Aquí solo se marca cada una y se le pone un <span class="etq"> vacío; los
// nombres los escriben sus seudoelementos, así no se copian al seleccionar.
// Se arranca solo al importarlo (index.js) y lo quita todo al salir del modo.

const raiz = document.documentElement;
const DONDE = ".celda.activa, .proy";   // el contenido: la página del lienzo que se ve, o una ficha
const COSAS = "h1, h2, h3, p, a, button, strong, em";
const CAJAS = "article, section, header, footer, nav, address, figure, ol, li, table, tr";
// La barra (un <div> con el <nav> de las páginas dentro, que no ocupa: display: contents) y el contacto de la portada.
const SIEMPRE = "body > .header-topright, body > .contacto-portada a";
const NOMBRE = { ".header-topright": "nav" };
const FUERA = ".wp, .welcome-proyectos, .bm-tablero, .nav-slot, .menu-btn, .controles, .skip-link, .bloque-emoji, [data-letras], .plista :is(th, td), .menu-vecinos";

const textoPropio = (el) => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
const esEtq = (n) => n?.nodeType === 1 && n.classList.contains("etq");

const etq = (nombre, clase) => {
  const s = document.createElement("span");
  s.className = "etq " + clase;
  s.dataset.etq = nombre;
  s.setAttribute("aria-hidden", "true");
  return s;
};

function marcar(el, caja) {
  const enLinea = !caja && el.tagName === "A" && getComputedStyle(el).display === "inline";
  if (enLinea ? esEtq(el.nextSibling) : [...el.children].some(esEtq)) return;
  const nombre = Object.entries(NOMBRE).find(([sel]) => el.matches(sel))?.[1] || el.tagName.toLowerCase();
  el.classList.add(caja ? "con-caja" : "con-etq");
  if (enLinea) { el.before(etq(nombre, "")); return el.after(etq(nombre, "etq-cierra")); }
  // Las etiquetas se colocan desde su recuadro: si no era ya referencia de nada, lo es.
  if (getComputedStyle(el).position === "static") el.classList.add("etq-rel");
  el.append(etq(nombre, caja ? "etq-borde" : "etq-caja"));
}

function repasar() {
  if (raiz.dataset.tinte !== "html") {
    document.querySelectorAll(".etq").forEach(e => e.remove());
    return document.querySelectorAll(".con-etq, .con-caja").forEach(e => e.classList.remove("con-etq", "con-caja", "etq-rel"));
  }
  const vale = (el) => el.closest(DONDE) && !el.closest(FUERA) && el.offsetWidth > 2;
  document.querySelectorAll(CAJAS).forEach(el => { if (vale(el)) marcar(el, true); });
  // Las cosas, solo las que tienen texto suyo (no las que solo envuelven a otras).
  document.querySelectorAll(COSAS).forEach(el => { if (vale(el) && textoPropio(el)) marcar(el, false); });
  document.querySelectorAll(SIEMPRE).forEach(el => marcar(el, false));
}

// Al cambiar de modo y cada vez que el lienzo pinta algo (otra página, otro
// idioma). Lo que hace `repasar` vuelve a avisar, pero la segunda pasada ya no
// toca nada.
let pendiente = 0;
const avisar = () => { pendiente ||= requestAnimationFrame(() => { pendiente = 0; repasar(); }); };
new MutationObserver(avisar).observe(raiz, { attributes: true, attributeFilter: ["data-tinte"], childList: true, subtree: true });
repasar();
