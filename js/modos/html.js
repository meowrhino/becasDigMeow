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
//    etiqueta encima, la que cierra debajo. Un enlace, un <strong> o un <em>
//    de dentro de un texto lleva las dos en su renglón, delante y detrás
//    (encima y debajo taparían los renglones vecinos);
//  - las CAJAS (lo que contiene otras cosas): borde discontinuo por dentro y
//    la etiqueta sobre el borde, como la leyenda de un <fieldset>. El
//    <article> que hace scroll, no: lo de dentro se mueve y él no, así que sus
//    dos etiquetas van en el texto, al principio y al final.
// Desde el 3 dic 2026 sale todo (manu lo quiso completo): también la fila de
// webs de la portada y la galería de una ficha (`.wp`: una línea con lo que
// lleva dentro, <a><img><video>), el nombre y la frase que pasan, los
// controles de abajo y los emojis, que son un <i> (texto apartado del resto:
// manu eligió la de verdad antes que una inventada o su código).
//
// Aquí solo se marca cada una y se le pone un <span class="etq"> vacío; los
// nombres los escriben sus seudoelementos, así no se copian al seleccionar.
// Se arranca solo al importarlo (index.js) y lo quita todo al salir del modo.

import { vigilar } from "./vigilar.js";

const raiz = document.documentElement;
const DONDE = ".celda.activa, .proy";   // el contenido: la página del lienzo que se ve, o una ficha
const COSAS = "h1, h2, h3, p, a, button, strong, em";
const CAJAS = "article, section, header, footer, nav, address, figure, ol, li, table, tr";
// Lo que va fuera del contenido: la barra (un <div> con el <nav> de las páginas
// dentro, que no ocupa: display: contents), el contacto, el nombre y la frase
// de la portada, los controles (el <summary>, y al abrirlo lo que ofrece:
// <button>, <a> y el <span> del zoom) y los emojis, los del hueco y los que pasean.
const SIEMPRE = "body > .header-topright, body > .contacto-portada a, body > .welcome-content > a, .controles summary, .desplegable-opciones > *, .bloque-emoji i, .huevo-rino i, .huevo-bm-bicho > i";
const NOMBRE = { ".header-topright": "nav" };
const FUERA = ".wp, .bm-tablero, .nav-slot, .menu-btn, .controles, .skip-link, .bloque-emoji, [data-letras], .plista :is(th, td), .menu-vecinos";
const VACIAS = ["img", "source"];   // las que no se cierran

const textoPropio = (el) => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
const esEtq = (n) => n?.nodeType === 1 && n.classList.contains("etq");

const etq = (nombre, clase) => {
  const s = document.createElement("span");
  s.className = "etq " + clase;
  s.dataset.etq = nombre;
  s.setAttribute("aria-hidden", "true");
  return s;
};

// Lo que hay que saber de `el` para marcarlo, leído sin escribir nada (y así
// el navegador no recalcula la página entre una y otra); null si ya lo está.
function medir(el, caja) {
  const puedeEnLinea = !caja && ["A", "STRONG", "EM"].includes(el.tagName);
  const conEtq = [...el.children].some(esEtq);
  // Las ya marcadas se saltan antes de pedir su estilo, que es lo que cuesta.
  if (puedeEnLinea ? el.classList.contains("con-etq") && (conEtq || esEtq(el.nextSibling)) : conEtq) return null;
  if (caja && el.matches(".scroll-content")) return { enLinea: false };   // sus etiquetas van en el texto: no hace falta su estilo
  const estilo = getComputedStyle(el);
  const enLinea = puedeEnLinea && estilo.display === "inline";
  if (enLinea ? esEtq(el.nextSibling) : conEtq) return null;
  return { enLinea, estatica: !enLinea && estilo.position === "static" };
}

// `nombre` y `cierra`, para escribir otra cosa que la etiqueta del elemento
// (las de la fila); `cierra` vacío, sin la que cierra.
function marcar(el, caja, { enLinea, estatica }, nombre, cierra) {
  nombre ||= Object.entries(NOMBRE).find(([sel]) => el.matches(sel))?.[1] || el.tagName.toLowerCase();
  el.classList.add(caja ? "con-caja" : "con-etq");
  if (enLinea) { el.before(etq(nombre, "")); return el.after(etq(nombre, "etq-cierra")); }
  if (caja && el.matches(".scroll-content")) { el.prepend(etq(nombre, "etq-flujo")); return el.append(etq(nombre, "etq-flujo etq-cierra")); }
  // Las etiquetas se colocan desde su recuadro: si no era ya referencia de nada, lo es.
  if (estatica) el.classList.add("etq-rel");
  const s = etq(nombre, caja ? "etq-borde" : "etq-caja");
  if (cierra !== undefined) cierra ? (s.dataset.cierra = cierra) : s.classList.add("etq-vacia");
  el.append(s);
}

function repasar() {
  if (raiz.dataset.tinte !== "html") {
    document.querySelectorAll(".etq").forEach(e => e.remove());
    return document.querySelectorAll(".con-etq, .con-caja").forEach(e => e.classList.remove("con-etq", "con-caja", "etq-rel"));
  }
  // Dos fases: primero se mide todo y luego se marca. Mezcladas, cada marca
  // obligaba a recalcular la página antes de medir la siguiente.
  const toca = new Map();   // el → [caja, medidas, nombre, cierra]; un Map: cada una, una vez
  const anotar = (el, caja, nombre, cierra) => {
    if (toca.has(el)) return;
    const m = medir(el, caja);
    if (m) toca.set(el, [caja, m, nombre, cierra]);
  };
  const vale = (el) => el.closest(DONDE) && !el.closest(FUERA) && el.offsetWidth > 2;
  document.querySelectorAll(CAJAS).forEach(el => { if (vale(el)) anotar(el, true); });
  // Las cosas, solo las que tienen texto suyo (no las que solo envuelven a otras).
  document.querySelectorAll(COSAS).forEach(el => { if (vale(el) && textoPropio(el)) anotar(el, false); });
  document.querySelectorAll(SIEMPRE).forEach(el => anotar(el, false));
  // Las webs de la fila (portada) y las capturas de una galería (ficha): una
  // sola línea con todo lo que llevan dentro, sin los <div> (que no salen en ningún sitio).
  document.querySelectorAll(".wp").forEach(wp => {
    const t = [wp, ...wp.children].map(e => e.tagName.toLowerCase()).filter(t => t !== "div");
    anotar(wp, false, t.join("><"), t.filter(x => !VACIAS.includes(x)).reverse().join("></"));
  });
  document.querySelectorAll(".bloque-emoji").forEach(el => { if (el.offsetWidth > 2) anotar(el, true); });
  toca.forEach(([caja, m, nombre, cierra], el) => marcar(el, caja, m, nombre, cierra));
}

// Al cambiar de modo y cada vez que el lienzo pinta algo (otra página, otro
// idioma, otra pegatina); fuera del modo, solo para quitarlo todo (vigilar.js).
vigilar("html", repasar);
