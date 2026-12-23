// ============================================
// CONTROLES — lo que comparten los desplegables de abajo (sin data.js)
// ============================================
//
// Los pintan dos sitios: la barra del lienzo (js/barra.js, en caliente) y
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
 * cambian. Cada tinte sirve para algo: calma (todo va más tranquilo), ebook (letra
 * legible y aire), contraste (contraste alto), html (la web sin estilo) y hora
 * (el cielo de la hora de quien mira). La clave es también el `data-tinte`.
 * El último, rpgmaker, no es un color sino otra página (`abre`, su ruta): no
 * pasa por ponerModo ni se recuerda; al elegirlo se pregunta y se abre en otra
 * pestaña (js/modos/rpgmaker.js). Quien recorra los modos para ponerlos, que se
 * salte los que tienen `abre`.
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
  rpgmaker: { abre: "https://rpgmaker.meowrhino.studio" },   // el juego vive aparte (repo privado meowrhino-rpgmaker): /rpgmaker lleva ahí (_redirects)
};

// «hora» se llama cielo desde el 2 dic 2026 (manu); la clave sigue siendo hora para no perder lo guardado.
// Y «1990», buscaminas (mismo día): se gana jugando al buscaminas y lleva sus colores; la clave sigue siendo noventa.
// «html» salió como html(beta) del 2 al 4 dic 2026, mientras sus etiquetas (js/modos/html.js) estaban a prueba.
export const NOMBRES_MODO = {
  es:  { claro: "claro", oscuro: "oscuro", calma: "calma", ebook: "ebook", contraste: "contraste", html: "html", hora: "cielo", noventa: "buscaminas", rpgmaker: "rpgmaker" },
  en:  { claro: "light", oscuro: "dark",   calma: "calm",  ebook: "ebook", contraste: "contrast", html: "html", hora: "sky", noventa: "minesweeper", rpgmaker: "rpgmaker" },
  cat: { claro: "clar",  oscuro: "fosc",   calma: "calma", ebook: "ebook", contraste: "contrast",  html: "html", hora: "cel", noventa: "buscamines", rpgmaker: "rpgmaker" },
};

/**
 * El tramo del día del modo `hora` (`data-hora`, style.css), con el sol de
 * verdad (manu, 2 dic 2026; antes eran horas fijas, 6, 10, 18 y 21, y en
 * diciembre la web seguía naranja con la noche cerrada): el alba va de 36 min
 * antes de salir el sol a 1 h 12 después; la tarde, de 1 h 18 antes de ponerse
 * a media hora después. Si le pasas una lista `sol`, deja en ella a qué hora
 * sale y a qué hora se pone (js/modos/cielo.js). Sin imports, ni nada de fuera,
 * ni comentarios dentro: build-seo.js la mete tal cual en el script de arranque.
 * Las cuentas: el día del año, la ecuación del tiempo (min), la declinación y
 * medio día de luz (h); el mediodía, con el horario de verano de quien mira.
 * shortcut: sin ubicación; es el sol de Barcelona (41,4° N, y 51 min de
 * retraso sobre su huso) con el reloj de quien mira. Fuera de España se va
 * hasta una hora y en el hemisferio sur las estaciones salen al revés: mirar
 * la zona horaria el día que importe.
 * shortcut: cambia solo al cargar o al elegir el modo, no con la pestaña abierta.
 */
export const franjaHora = (d = new Date(), sol) => {
  const r = Math.PI / 180, a = d.getFullYear(), n = Math.floor((d - new Date(a, 0, 0)) / 864e5);
  const b = 2 * Math.PI * (n - 81) / 364, ecuacion = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const dec = 23.45 * r * Math.sin(2 * Math.PI * (284 + n) / 365), lat = 41.39 * r;
  const medio = Math.acos((Math.sin(-0.833 * r) - Math.sin(lat) * Math.sin(dec)) / (Math.cos(lat) * Math.cos(dec))) / r / 15;
  const verano = (Math.max(new Date(a, 0, 1).getTimezoneOffset(), new Date(a, 6, 1).getTimezoneOffset()) - d.getTimezoneOffset()) / 60;
  const mediodia = 12 - ecuacion / 60 + 0.855 + verano, sale = mediodia - medio, sePone = mediodia + medio;
  if (sol) sol.push(sale, sePone);
  const h = d.getHours() + d.getMinutes() / 60;
  return h < sale - 0.6 || h >= sePone + 0.5 ? "noche" : h < sale + 1.2 ? "alba" : h < sePone - 1.3 ? "dia" : "tarde";
};

/**
 * La barra de arriba, la misma en todas las páginas (manu, 2 dic 2026): las
 * tres que busca quien quiere una web, una por pregunta: cómo son vuestras webs
 * (portfolio), quién está detrás y cómo le escribo (about, con el correo) y
 * cómo funciona y cuánto cuesta (metodología, la reunión gratis y el
 * presupuesto), y antes la portada, «home» (manu, 3 dic 2026). El resto, en «menú». En el teléfono (hasta 600 px)
 * solo sale «menú» (style.css). Se probaron las nueve en pantalla grande y eran
 * demasiadas. `nombre` es la celda; sin `texto`, su nombre traducido.
 */
export const BARRA = [{ nombre: "welcome" }, { nombre: "portfolio" }, { nombre: "about" }, { nombre: "metodología" }];
export const etiquetaMenu = (lang) => (lang === "en" ? "menu" : "menú");

/** Los pasos de `zoom(…)`, en %. La letra la escala `--zoom` (style.css). */
export const ZOOMS = [85, 100, 115, 130, 160, 200];   // hasta el 200 % que pide WCAG 1.4.4

// Las etiquetas. `lang` puede venir como código de data.json ("cat") o de
// <html lang> ("ca"): solo importa si es "es" o "en".
export const etiquetaModo = (lang) => (lang === "es" ? "modo" : "mode");
export const etiquetaIdioma = (lang) => (lang === "en" ? "language" : "idioma");
export const etiquetaVista = (lang) => (lang === "en" ? "view" : "vista");
/**
 * El texto de un control, `modo(claro)`, en dos trozos: el nombre y, aparte, el
 * valor, que no se ve (style.css, .control-valor; manu, 2 dic 2026: abajo solo
 * «zoom modo idioma», y el valor se ve al desplegar; lo lee un lector de pantalla). `rotuloHTML`
 * es para el HTML escrito de antemano (build-seo.js, con el texto ya escapado);
 * `rotular`, para el que se pinta en la página.
 */
const TROZOS = /^([^(]+)(\(.*\))$/;
export const rotuloHTML = (texto) => texto.replace(TROZOS, '<span>$1</span><span class="control-valor">$2</span>');
export function rotular(resumen, texto) {
  const [, nombre, valor] = texto.match(TROZOS) || [];
  if (!nombre) return void (resumen.textContent = texto);
  const trozo = (t, clase = "") => Object.assign(document.createElement("span"), { textContent: t, className: clase });
  resumen.replaceChildren(trozo(nombre), trozo(valor, "control-valor"));
}
/** Los aria-label del − y el + del zoom. */
export const textosZoom = (lang) => (lang === "en" ? ["smaller text", "larger text"] : ["letra más pequeña", "letra más grande"]);

/**
 * Un paso del zoom desde `i` en el desplegable `caja`: pone `--zoom`, el
 * `zoom(…%)` del rótulo y el % de entre el − y el +. Devuelve el paso nuevo.
 */
export function pasoZoom(caja, i, paso) {
  i = Math.min(ZOOMS.length - 1, Math.max(0, i + paso));
  document.documentElement.style.setProperty("--zoom", ZOOMS[i] / 100);
  rotular(caja.querySelector("summary"), `zoom(${ZOOMS[i]}%)`);
  caja.querySelector(".zoom-pct").textContent = `${ZOOMS[i]}%`;
  return i;
}

// Preguntas que se hacen en muchos sitios. Funciones y no constantes: este
// archivo también lo lee build-seo.js en node, donde no hay `document` ni `matchMedia`.
/** En el modo «calma» todo va más tranquilo (cada uno decide cuánto). */
export const enCalma = () => document.documentElement.dataset.tinte === "calma";
/** Quien pide menos movimiento al sistema. */
export const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Un móvil o una tableta: táctil y sin ratón. */
export const esMovil = () => matchMedia("(hover: none) and (pointer: coarse)").matches;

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

/**
 * Cambia de modo fundiendo la página entera, fondo y letra a la vez: una foto
 * de antes se funde en la de después (manu, 2 dic 2026; un fundido de colores
 * iba a destiempo con la letra). Al entrar o salir de calma, el doble de
 * lento (`fundiendo-lento`; antes ahí era en seco, y manu lo echó de menos).
 * Con menos movimiento o sin View Transitions (Firefox viejo), en seco.
 * `cambio` pone el modo y repinta.
 */
let fundido;
export function fundirModo(modo, cambio) {
  const raiz = document.documentElement;
  if (!document.startViewTransition || quieto()) return cambio();
  const lento = [raiz.dataset.tinte, MODOS[modo]?.tinte].includes("calma");
  raiz.classList.add("fundiendo-modo");   // la duración, en style.css (MODOS DE COLOR)
  raiz.classList.toggle("fundiendo-lento", lento);
  const t = fundido = document.startViewTransition(cambio);
  t.finished.finally(() => { if (fundido === t) raiz.classList.remove("fundiendo-modo", "fundiendo-lento"); });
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
