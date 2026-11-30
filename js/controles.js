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
 * Los modos de color. Los dos de siempre son el tema (`data-theme`); los
 * demás son un tinte (`data-tinte`, sus colores están en style.css) puesto
 * encima de uno de los dos, del que heredan lo que no cambian.
 */
export const MODOS = {
  claro:     { base: "light" },
  oscuro:    { base: "dark" },
  papel:     { base: "light", tinte: "papel" },
  chicle:    { base: "light", tinte: "chicle" },
  cianotipo: { base: "dark",  tinte: "cianotipo" },
  fosforo:   { base: "dark",  tinte: "fosforo" },
  ada:       { base: "light", tinte: "ada" },
  // Secreto: no sale en la lista hasta que ganas al buscaminas (js/huevos/modo-secreto.js).
  noventa:   { base: "light", tinte: "noventa", secreto: true },
};

// El modo `ada` se llama «fa» desde el 30 nov 2026 (manu); por dentro sigue
// siendo `ada` (data-tinte, style.css y lo que cada visitante tenga guardado).
export const NOMBRES_MODO = {
  es:  { claro: "claro", oscuro: "oscuro", papel: "papel", chicle: "chicle", cianotipo: "cianotipo", fosforo: "fósforo", ada: "fa", noventa: "1990" },
  en:  { claro: "light", oscuro: "dark",   papel: "paper", chicle: "bubblegum", cianotipo: "cyanotype", fosforo: "phosphor", ada: "fa", noventa: "1990" },
  cat: { claro: "clar",  oscuro: "fosc",   papel: "paper", chicle: "xiclet", cianotipo: "cianotip", fosforo: "fòsfor", ada: "fa", noventa: "1990" },
};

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
export const ZOOMS = [85, 100, 115, 130];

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
  return raiz.dataset.tinte || (raiz.getAttribute("data-theme") === "dark" ? "oscuro" : "claro");
}

/** Pone un modo y lo recuerda: su tinte, si lo tiene, y el tema del que cuelga. */
export function ponerModo(modo) {
  const raiz = document.documentElement;
  const { base, tinte } = MODOS[modo] || MODOS.claro;
  if (tinte) raiz.dataset.tinte = tinte;
  else delete raiz.dataset.tinte;
  raiz.setAttribute("data-theme", base);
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
