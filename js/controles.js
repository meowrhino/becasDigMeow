// ============================================
// CONTROLES — lo que comparten los desplegables de abajo (sin data.js)
// ============================================
//
// Los pintan dos sitios: la barra del lienzo (js/navigation.js, en caliente) y
// build-seo.js en el HTML de las fichas, las landings y la 404 (con vida en
// js/ficha.js). Aquí van la lista de modos, sus nombres, los pasos del zoom,
// las etiquetas y cómo se pone un modo, para que los dos se vean y se porten
// igual. Sin imports a propósito: build-seo.js lo lee en node, y la ficha no
// puede traer data.js (le cambiaría el <html lang>). Lo que toca el DOM solo
// se ejecuta al llamarlo.

/**
 * Los modos de color (lista de manu, 1 dic 2026; lectura y colores se
 * llaman ebook y contraste desde el mismo día). Los dos de siempre son el
 * tema (`data-theme`); los demás son un tinte (`data-tinte`, lo suyo está en
 * style.css) puesto encima de uno de los dos, del que heredan lo que no
 * cambian. Cada tinte sirve para algo: calma (nada se mueve), ebook (letra
 * legible y aire), contraste (contraste alto), html (la web sin estilo) y hora
 * (el cielo de la hora de quien mira). La clave es también el `data-tinte`.
 */
export const MODOS = {
  claro:   { base: "light" },
  oscuro:  { base: "dark" },
  calma:   { base: "light", tinte: "calma" },
  ebook:   { base: "light", tinte: "ebook" },
  contraste: { base: "dark", tinte: "contraste" },
  html:    { base: "light", tinte: "html" },
  hora:    { base: "light", tinte: "hora" },   // de noche cuelga del oscuro: ver ponerModo
  // Secreto: no sale en la lista hasta que ganas al buscaminas (js/huevos/modo-secreto.js).
  noventa: { base: "light", tinte: "noventa", secreto: true },
};

export const NOMBRES_MODO = {
  es:  { claro: "claro", oscuro: "oscuro", calma: "calma", ebook: "ebook", contraste: "contraste", html: "html", hora: "hora", noventa: "1990" },
  en:  { claro: "light", oscuro: "dark",   calma: "calm",  ebook: "ebook", contraste: "contrast", html: "html", hora: "hour", noventa: "1990" },
  cat: { claro: "clar",  oscuro: "fosc",   calma: "calma", ebook: "ebook", contraste: "contrast",  html: "html", hora: "hora", noventa: "1990" },
};

/**
 * El tramo del día del modo `hora` (`data-hora`, style.css). Sin imports ni
 * nada de fuera: build-seo.js la mete tal cual en el script de arranque.
 * shortcut: cambia de golpe y solo al cargar o al elegir el modo; un fundido
 * entre tramos, el día que se pida.
 */
export const franjaHora = (h = new Date().getHours()) =>
  h >= 6 && h < 10 ? "alba" : h >= 10 && h < 18 ? "dia" : h >= 18 && h < 21 ? "tarde" : "noche";

/**
 * La barra de arriba, la misma en todas las páginas (manu, 30 nov 2026): la
 * portada con el nombre del estudio y las tres que busca quien llega de fuera
 * (qué hacemos, quiénes somos, cómo funciona). El resto está en «menú». Antes
 * eran las páginas vecinas, distintas en cada una, y en una landing solo
 * «portfolio». `nombre` es la celda; sin `texto`, su nombre traducido;
 * `soloAncho`, la que en un móvil no sale (style.css, .solo-ancho).
 */
export const BARRA = [{ nombre: "welcome", texto: "meowrhino", soloAncho: true }, { nombre: "portfolio" }, { nombre: "about" }, { nombre: "metodología" }];
export const etiquetaMenu = (lang) => (lang === "en" ? "menu" : "menú");

/** Los pasos de `zoom(…)`, en %. La letra la escala `--zoom` (style.css). */
export const ZOOMS = [85, 100, 115, 130, 160, 200];   // hasta el 200 % que pide WCAG 1.4.4

// Las etiquetas. `lang` puede venir como código de data.json ("cat") o de
// <html lang> ("ca"): solo importa si es "es" o "en".
export const etiquetaModo = (lang) => (lang === "es" ? "modo" : "mode");
export const etiquetaIdioma = (lang) => (lang === "en" ? "language" : "idioma");
export const etiquetaVista = (lang) => (lang === "en" ? "view" : "vista");
/** Los aria-label del − y el + del zoom. */
export const textosZoom = (lang) => (lang === "en" ? ["smaller text", "larger text"] : ["letra más pequeña", "letra más grande"]);

const TEMA = "meowrhino-theme";
const TINTE = "meowrhino-tinte";

/** El modo que se está viendo. */
export function modoActual() {
  const raiz = document.documentElement;
  // Un tinte que ya no existe (guardado de antes) cuenta como su claro u oscuro.
  return MODOS[raiz.dataset.tinte]?.tinte || (raiz.getAttribute("data-theme") === "dark" ? "oscuro" : "claro");
}

/**
 * Pone un modo y lo recuerda: su tinte, si lo tiene, y el tema del que cuelga.
 * Con `recordar` a false solo se ve (js/huevos/modos-solos.js): lo guardado no cambia.
 */
export function ponerModo(modo, recordar = true) {
  const raiz = document.documentElement;
  let { base, tinte } = MODOS[modo] || MODOS.claro;
  if (tinte) raiz.dataset.tinte = tinte;
  else delete raiz.dataset.tinte;
  if (tinte === "hora") {
    raiz.dataset.hora = franjaHora();
    if (raiz.dataset.hora === "noche") base = "dark";
  }
  raiz.setAttribute("data-theme", base);
  if (!recordar) return;
  try {
    if (tinte) localStorage.setItem(TINTE, tinte);
    else localStorage.removeItem(TINTE);
    localStorage.setItem(TEMA, base);
  } catch { /* con el almacenamiento bloqueado el modo se pone igual; solo no se recuerda */ }
}

// --- El modo secreto ---
export const MODO_SECRETO = "noventa";
const CANDADO = "meowrhino-secreto";
export function hayModoSecreto() {
  try { return !!localStorage.getItem(CANDADO); } catch { return false; }
}
export function desbloquearModoSecreto() {
  try { localStorage.setItem(CANDADO, "1"); } catch { /* sin storage, dura lo que la visita no */ }
}
/** Los modos que se ofrecen: los secretos, solo a quien los ha desbloqueado. */
export const modosVisibles = () => Object.keys(MODOS).filter(m => !MODOS[m].secreto || hayModoSecreto());

/** Un clic fuera cierra el desplegable que esté abierto. */
export function cerrarAlClicarFuera() {
  document.addEventListener("click", (e) => {
    document.querySelectorAll(".controles details[open]").forEach(d => { if (!d.contains(e.target)) d.open = false; });
  });
}
