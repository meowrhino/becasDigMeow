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
// Desde el 3 dic 2026 sale todo (manu lo quiso completo), y desde el 4, sin
// lista de excepciones: cada cosa con texto suyo, cada cosa que se toca (<a>,
// <button>, <summary>, <img>…), cada celda de tabla y cada caja que quiere
// decir algo. Solo se quedan sin etiqueta los <div> y <span> que nada más
// envuelven a otros (maquetan: no son nada que leer) y lo que no se ve. Lo que
// sería un montón de recuadros pisándose sale en una línea con lo que lleva
// dentro: las webs de la fila y la galería (<a><img><video>), el tablero del
// buscaminas (<div><button>), cada estrella del mapa (<a><span>) y cada
// control de abajo (<details><summary>: cerrado solo se ve el <summary>). Los
// emojis son un <i> (texto apartado del resto: manu eligió la de verdad antes
// que una inventada o su código).
//
// Ese día también se cambió lo que no era la mejor etiqueta: la barra y el
// mapa de «menú» son un <nav> de enlaces (antes <div> y <button>), los pasos
// de la metodología llevan su título en un <h3> y el número lo pone el <ol>,
// las secciones de dentro de una página son <h3> bajo el <h2> de la página,
// los apartados de condiciones son <section>, y el marcador del buscaminas,
// <output> (antes <i> y <b>).
//
// Aquí solo se marca cada una y se le pone un <span class="etq"> vacío; los
// nombres los escriben sus seudoelementos, así no se copian al seleccionar.
// Se arranca solo al importarlo (index.js) y lo quita todo al salir del modo.

import { vigilar } from "./vigilar.js";

const raiz = document.documentElement;
// Lo único que no se marca: lo que no se ve (el loader, el texto para los
// buscadores, las otras páginas del lienzo, el mapa de «menú» cerrado, el
// «saltar al contenido» sin foco), la ventana de rpgmaker (es de otro juego:
// js/modos/rpgmaker.js) y las etiquetas mismas.
const NO = ".cargador, #seo-prerender, .celda:not(.activa), .minimap-overlay:not(.visible), .skip-link:not(:focus), .mz, .etq";
// Las CAJAS: lo que contiene otras cosas y quiere decir algo. Un <div> o un
// <span> que solo envuelven (maquetan) no dicen nada y no salen; con texto
// suyo, sí, como cualquier otra cosa.
const CAJAS = "main, article, section, header, footer, nav, aside, address, figure, ol, ul, li, dl, table, thead, tbody, tr, form, fieldset, svg";
// Un <details> cerrado solo pinta su <summary> (lo demás no se ve, sus
// etiquetas tampoco): las dos van en las del <summary>, <details><summary>.
const DETAILS = ["details><summary", "summary></details"];
// Las COSAS sin texto suyo que se marcan igual: las que se tocan o se ven.
// Y las celdas de una tabla, que son su estructura aunque solo envuelvan un enlace.
const SIN_TEXTO = "a, button, summary, img, video, canvas, input, output, select, textarea, th, td";
// Las que se enseñan en una sola línea con lo que llevan dentro (su contenido
// no se marca uno a uno: serían cientos de recuadros pisándose): las webs de
// la fila y las capturas de una galería (<a><img><video>) y el tablero del
// buscaminas (<div><button>, una casilla por botón). Una estrella del mapa
// de «menú» es un punto sin tamaño: sus etiquetas, en su nombre (<a><span>).
const EN_UNA_LINEA = ".wp, .bm-tablero, .estrella";
const DONDE_SE_VE = (el) => el.matches(".estrella") ? el.querySelector(".estrella-nombre") : el;
const VACIAS = ["img", "source", "input", "br", "hr"];   // las que no se cierran

const textoPropio = (el) => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
const esEtq = (n) => n?.nodeType === 1 && n.classList.contains("etq");
const etqPropia = (n) => esEtq(n) && /etq-(caja|borde|flujo)/.test(n.className);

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
  // Las ya marcadas se saltan antes de pedir su estilo, que es lo que cuesta.
  // Una en línea (o una <img>, o un <svg>) lleva las suyas fuera, a los lados; las demás, dentro.
  const fuera = el.matches(".con-etq, .con-caja") && (esEtq(el.nextSibling) || esEtq(el.previousSibling));
  if (fuera || [...el.children].some(etqPropia)) return null;
  if (caja && el.matches(".scroll-content")) return { enLinea: false };   // sus etiquetas van en el texto: no hace falta su estilo
  const estilo = getComputedStyle(el);
  // En línea (un enlace, un <strong>, un <span> dentro de un renglón): las
  // dos etiquetas delante y detrás, que encima y debajo taparían los renglones
  // vecinos. Una <img> también: no puede llevar nada dentro, y la suya va delante.
  const enLinea = !caja && (estilo.display === "inline" || VACIAS.includes(el.tagName.toLowerCase()));
  return { enLinea, estatica: !enLinea && estilo.position === "static" };
}

// `nombre` y `cierra`, para escribir otra cosa que la etiqueta del elemento
// (las de una sola línea); `cierra` vacío, sin la que cierra.
function marcar(el, caja, { enLinea, estatica }, nombre, cierra) {
  nombre ||= el.tagName.toLowerCase();
  el.classList.add(caja ? "con-caja" : "con-etq");
  if (enLinea) { el.before(etq(nombre, "")); return VACIAS.includes(nombre) || el.after(etq(nombre, "etq-cierra")); }
  if (caja && el.matches(".scroll-content")) { el.prepend(etq(nombre, "etq-flujo")); return el.append(etq(nombre, "etq-flujo etq-cierra")); }
  // Las etiquetas se colocan desde su recuadro: si no era ya referencia de nada, lo es.
  if (estatica) el.classList.add("etq-rel");
  const s = etq(nombre, caja ? "etq-borde" : "etq-caja");
  if (cierra !== undefined) cierra ? (s.dataset.cierra = cierra) : s.classList.add("etq-vacia");
  // Un <span> dentro de un <svg> no se pinta: la suya va justo detrás y se
  // coloca desde la caja que los contiene a los dos (CSS).
  if (nombre === "svg") return el.after(s);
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
  // Ocupa sitio. Sin mirar si se ve: lo escondido con opacidad o visibility
  // esconde también sus etiquetas, y lo que aparece así (la barra al entrar,
  // el contacto de la portada, un emoji que crece) no avisa al aparecer. Con
  // offsetWidth, que no cuenta las transformaciones (el emoji empieza a escala
  // 0); un <svg> no lo tiene: su rectángulo.
  const seVe = (el) => (el.offsetWidth ?? el.getBoundingClientRect().width) > 2;
  const vale = (el) => !el.closest(NO) && !el.parentElement.closest(EN_UNA_LINEA) && seVe(el);
  document.querySelectorAll("body *").forEach(el => {
    if (el.matches(EN_UNA_LINEA) || !vale(el)) return;
    if (el.matches(CAJAS)) anotar(el, true);
    else if (el.matches("details > summary")) anotar(el, false, ...DETAILS);
    else if (textoPropio(el) || el.matches(SIN_TEXTO)) anotar(el, false);
  });
  // Las de una sola línea, con todo lo que llevan dentro sin los <div> (que no
  // salen en ningún sitio) y cada etiqueta una vez: <a><img><video>, <div><button>.
  document.querySelectorAll(EN_UNA_LINEA).forEach(el => {
    const caja = DONDE_SE_VE(el);
    if (!caja || el.closest(NO) || !seVe(caja)) return;
    const t = [...new Set([el, ...el.children].map(e => e.tagName.toLowerCase()))].filter((t, i) => i === 0 || t !== "div");
    anotar(caja, false, t.join("><"), t.filter(x => !VACIAS.includes(x)).reverse().join("></"));
  });
  toca.forEach(([caja, m, nombre, cierra], el) => marcar(el, caja, m, nombre, cierra));
}

// Al cambiar de modo y cada vez que el lienzo pinta algo (otra página, otro
// idioma, otra pegatina); fuera del modo, solo para quitarlo todo (vigilar.js).
vigilar("html", repasar);
