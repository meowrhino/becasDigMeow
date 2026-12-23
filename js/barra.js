// ============================================
// BARRA — arriba las páginas y «menú»; abajo los desplegables
// ============================================
//
// Abajo a la derecha, cada control despliega lo suyo: los de la celda (vista,
// solo en el portfolio), zoom (solo en las páginas de texto), modo e idioma.
// build-seo.js escribe lo mismo en el HTML de las fichas (js/ficha.js).

import { aplicarModo, nombreModo } from "./theme.js";
import { MODOS, ZOOMS, pasoZoom, modoActual, modosVisibles, fundirModo, etiquetaModo, etiquetaIdioma, textosZoom, rotular, cerrarAlClicarFuera } from "./controles.js";
import { preguntarRpgmaker } from "./modos/rpgmaker.js";
import { getNombrePagina, irACeldaLlamada, actualizarVista, nombreVisible, hrefDe } from "./navigation.js";
import { mapaAbierto, textos, conectadas, abrirMinimapExpandido, cerrarMinimapExpandido } from "./mapa.js";

let vecinosEl = null;
let menuBtn = null;
let controlesEl = null;
let zoomIdx = 1;

// Las páginas de la barra, si son siempre las mismas (el estudio); sin ella,
// las unidas a esta (el archive).
let BARRA_FIJA = null;
// Las celdas con texto que leer: solo en ellas sale `zoom(…)`.
let CON_ZOOM = new Set();
// El idioma, si la página lo tiene (el archive no): { idiomas, actual(), ruta(celda, lang) }.
let IDIOMA = null;
// Los controles propios de una celda (el portfolio: lista o rejilla). La celda
// los registra con controlesDeCelda() y la barra los pinta.
const CONTROLES_CELDA = {};

/** Lo llama configurarNavegacion(). */
export function configurarBarra({ conZoom, idioma, barra }) {
  CON_ZOOM = new Set(conZoom || []);
  IDIOMA = idioma || null;
  BARRA_FIJA = barra || null;
}

/**
 * Una celda pone sus propios desplegables en la barra. `fn` devuelve una lista
 * de { etiqueta, opciones: [{ texto, activa, alPulsar }] }; se llama cada vez
 * que la barra se pinta, así que puede leer su estado al momento.
 */
export function controlesDeCelda(nombre, fn) {
  CONTROLES_CELDA[nombre] = fn;
}

/**
 * Un control que despliega sus opciones hacia arriba, como un tooltip. Es un
 * <details>: abre y cierra solo, también con el teclado, y con el mismo `name`
 * el navegador deja abierto uno a la vez.
 */
function desplegable(etiqueta, opciones) {
  const caja = document.createElement("details");
  caja.classList.add("desplegable");
  caja.setAttribute("name", "controles");
  const resumen = document.createElement("summary");
  resumen.classList.add("menu-btn");
  rotular(resumen, etiqueta);
  const lista = document.createElement("div");
  lista.classList.add("desplegable-opciones");
  opciones.forEach(({ texto, nombre, activa, alPulsar, href, hreflang }) => {
    // Con `href`, un enlace de verdad (los idiomas: cada uno es una URL que un
    // buscador puede seguir); si no, un botón.
    const b = document.createElement(href ? "a" : "button");
    if (href) {
      b.href = href;
      if (hreflang) b.hreflang = hreflang;
      if (activa) b.setAttribute("aria-current", "true");
    } else {
      b.type = "button";
    }
    b.classList.add("menu-btn");
    b.classList.toggle("is-active", !!activa);
    b.textContent = texto;
    if (nombre) b.setAttribute("aria-label", nombre);
    if (alPulsar) b.addEventListener("click", alPulsar);
    lista.appendChild(b);
  });
  caja.append(resumen, lista);
  controlesEl.appendChild(caja);
  return caja;
}

/**
 * Una página de la barra: un enlace de verdad a su URL (se abre en otra
 * pestaña, un buscador lo sigue); el clic normal se queda en el lienzo.
 */
function enlaceBarra(texto, href, alPulsar) {
  const enlace = document.createElement("a");
  enlace.classList.add("menu-btn", "barra-pagina");
  enlace.href = href;
  enlace.textContent = texto;
  enlace.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    e.preventDefault();
    alPulsar();
  });
  vecinosEl.appendChild(enlace);
  return enlace;
}

/** Los de la celda: vista(lista) en el portfolio. */
function desplegablesDeCelda() {
  (CONTROLES_CELDA[getNombrePagina()]?.() || []).forEach(({ etiqueta, opciones }) => {
    desplegable(etiqueta, opciones.map(o => ({ ...o, alPulsar: () => { o.alPulsar(); pintarVecinosHeader(); } })));
  });
}

/** zoom(100%): solo en las páginas de texto; despliega − 100% + */
function desplegableZoom() {
  if (!CON_ZOOM.has(getNombrePagina())) return;
  const cambiar = (paso) => {
    zoomIdx = pasoZoom(zoom, zoomIdx, paso);
    window.dispatchEvent(new Event("resize"));   // los degradados de scroll se recalculan
  };
  const [menos, mas] = textosZoom(document.documentElement.lang);
  const zoom = desplegable(`zoom(${ZOOMS[zoomIdx]}%)`, [
    { texto: "−", nombre: menos, alPulsar: () => cambiar(-1) },
    { texto: "+", nombre: mas, alPulsar: () => cambiar(1) },
  ]);
  // Entre el − y el +, el % que hay puesto (− 100% +).
  const pct = document.createElement("span");
  pct.className = "menu-btn zoom-pct";
  pct.setAttribute("aria-live", "polite");
  pct.textContent = `${ZOOMS[zoomIdx]}%`;
  zoom.querySelector(".desplegable-opciones").firstChild.after(pct);
}

/**
 * modo(claro): claro, oscuro y los tintes (js/theme.js). En el mapa, solo
 * claro y oscuro, y de tercero el tinte que llevas, si llevas uno. rpgmaker no
 * se pone: pregunta si abrir su página (js/modos/rpgmaker.js).
 */
function desplegableModo(abierto) {
  const modo = modoActual();
  const modos = abierto ? [...new Set(["claro", "oscuro", modo])] : modosVisibles();
  desplegable(`${etiquetaModo(document.documentElement.lang)}(${nombreModo(modo)})`, modos.map(m => ({
    texto: nombreModo(m),
    activa: m === modo,
    alPulsar: MODOS[m].abre ? preguntarRpgmaker : () => fundirModo(m, () => { aplicarModo(m); pintarVecinosHeader(); }),
  })));
}

/** idioma(es): despliega los tres, como enlaces a esta misma página en cada uno. */
function desplegableIdioma() {
  if (!IDIOMA) return;
  const langActual = IDIOMA.actual();
  desplegable(`${etiquetaIdioma(langActual)}(${langActual})`, IDIOMA.idiomas.map(l => ({
    texto: l,
    activa: l === langActual,
    href: IDIOMA.ruta(getNombrePagina(), l),
    hreflang: l === "cat" ? "ca" : l,
    // El que ya está puesto no recarga la página.
    alPulsar: l === langActual ? (e) => e.preventDefault() : null,
  })));
}

/** Las páginas de la barra: las fijas, o las unidas a esta. */
function pintarPaginas() {
  (BARRA_FIJA || conectadas()).forEach(({ nombre, texto }) => {
    const enlace = enlaceBarra(texto || nombreVisible(nombre), hrefDe(nombre), () => {
      irACeldaLlamada(nombre);
      actualizarVista();
    });
    if (BARRA_FIJA && nombre === getNombrePagina()) enlace.setAttribute("aria-current", "page");
  });
}

/**
 * Pinta la barra entera: arriba las páginas unidas a esta y «menú»; abajo los
 * desplegables (los de la celda, zoom, modo e idioma).
 */
export function pintarVecinosHeader() {
  if (!vecinosEl || !controlesEl) return;
  vecinosEl.innerHTML = "";
  controlesEl.innerHTML = "";
  const abierto = mapaAbierto();
  if (menuBtn) menuBtn.textContent = textos()[abierto ? "cerrar" : "menu"];

  // Con «menú» abierto, vista y zoom se quitan: son de la página que queda tapada.
  if (!abierto) { desplegablesDeCelda(); desplegableZoom(); }
  desplegableModo(abierto);
  desplegableIdioma();
  // Las páginas de la barra. Con el mapa abierto sobran: están en el mapa.
  if (!abierto) pintarPaginas();
}

export function crearHeader() {
  // En la esquina, las páginas unidas a esta y «menú», que abre y cierra el
  // mapa: todo es navegar, así que la esquina entera es el <nav>.
  const headerEl = document.createElement("nav");
  headerEl.classList.add("header-topright");

  vecinosEl = document.createElement("div");
  vecinosEl.classList.add("menu-vecinos");
  headerEl.appendChild(vecinosEl);
  menuBtn = document.createElement("button");
  menuBtn.classList.add("menu-btn");
  menuBtn.textContent = textos().menu;
  menuBtn.addEventListener("click", () =>
    mapaAbierto() ? cerrarMinimapExpandido() : abrirMinimapExpandido());
  headerEl.appendChild(menuBtn);
  document.body.appendChild(headerEl);
  ponerFondo();
  controlesEl = document.createElement("div");
  controlesEl.classList.add("controles");
  document.body.appendChild(controlesEl);
  cerrarAlClicarFuera();
  // Para quien, desde fuera, cambie la lista de modos o quiera poner uno
  // (`detail.modo`; con `detail.recordar` a false, sin guardarlo): se aplica
  // entero y la barra se vuelve a pintar.
  document.addEventListener("modos:cambian", (e) => {
    if (e.detail?.modo) aplicarModo(e.detail.modo, e.detail.recordar);
    pintarVecinosHeader();
  });
}

// --- Fondo ---
//
// PRUEBA (19 nov 2026): una trama de puntos a pantalla completa, por detrás de
// todo. Llegó a dibujar el mapa del sitio, casilla a casilla; se quitó: el mapa
// ya está en «menú», y de fondo no decía nada.

function ponerFondo() {
  const fondo = document.createElement("div");
  fondo.classList.add("fondo");
  fondo.setAttribute("aria-hidden", "true");
  document.body.prepend(fondo);
}

/**
 * El nombre de la sección, en grande y muy tenue, al fondo (como en la v2;
 * manu, 7 dic 2026). Sin texto, se quita. El dibujo, en style.css (`.fondo::after`);
 * `--letras` es para que una palabra larga quepa entera.
 */
export function palabraDeFondo(texto = "") {
  const fondo = document.querySelector(".fondo");
  if (!fondo) return;
  fondo.dataset.palabra = texto;
  fondo.style.setProperty("--letras", texto.length || 1);
}
