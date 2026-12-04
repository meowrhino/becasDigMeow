// ============================================
// NAVIGATION — Grid, celdas y la URL
// ============================================
//
// Configurable: cada página (studio, archive) pasa sus
// nombres de celda y callbacks mediante configurarNavegacion().
// La barra está en js/barra.js y el mapa de «menú» en js/mapa.js.

import { normalizarRuta as normalizar } from "./rutas.js";
import { enCalma, quieto } from "./controles.js";
import { configurarMapa, conectadas, posDe, mapaAbierto, cerrarMinimapExpandido, pintarConstelacion } from "./mapa.js";
import { configurarBarra, pintarVecinosHeader } from "./barra.js";

// --- Elemento raíz ---
const app = document.getElementById("content");

// PRUEBA (19 nov 2026): durante la llegada, `html.entrando` deja que el CSS haga
// entrar las cosas de una en una. Se pone aquí, antes de pintar nada, y se
// quita sola: después, cambiar de página no vuelve a disparar la entrada.
document.documentElement.classList.add("entrando");
setTimeout(() => document.documentElement.classList.remove("entrando"), 3500);

// --- Estado configurable ---

let NOMBRES_CELDAS = {};
let CLASE_CSS = {};
let REDIRECTS = {};
let posY = 0;
let posX = 0;
let onVistaActualizadaCb = null;
// Función celda→ruta, opcional. Cuando existe, el lienzo vive en el pathname y
// cada celda es una URL de verdad; cuando no, se guarda en el hash como
// siempre. El archive es el segundo caso: otro documento, su propio lienzo.
let rutaDe = null;
// Y la inversa: de un pathname a la celda que le toca. Va aparte porque la
// ida depende del idioma activo y la vuelta no: /en/about es la celda `about`
// vengas del idioma que vengas, y de hecho es la URL la que decide el idioma.
let celdaDeRutaFn = null;

/** La URL de una celda, para un enlace: su ruta o, sin rutas (el archive), su hash. */
export const hrefDe = (nombre) => rutaDe?.(nombre) ?? `#${String(nombre).toLowerCase()}`;

// Traductor del TEXTO VISIBLE de las celdas (la barra y los nombres del mapa).
// Por defecto es la identidad: se muestra el propio identificador de la celda.
// Los identificadores internos (NOMBRES_CELDAS: ruta, alias, clase css, dataset)
// NUNCA pasan por aquí; solo el texto que ve el usuario. main.js lo sustituye
// tras cargar data.json para traducir p. ej. metodología→methodology.
let traducirNombre = (nombre) => nombre;

/**
 * Registra la función que traduce el nombre de celda a su texto visible en el
 * idioma activo. Tras cambiarla, actualizarVista() lo vuelve a pintar.
 */
export function setTraductorNombres(fn) {
  traducirNombre = typeof fn === "function" ? fn : ((n) => n);
}

/** El texto visible de una celda (la barra y el mapa). */
export const nombreVisible = (nombre) => traducirNombre(nombre);

/**
 * Configura el lienzo: `nombres` va de casilla (`y_x`) a celda.
 * Debe llamarse ANTES de crearCeldas().
 *
 * `redirects` mapea destino → [aliases]. Resuelve en cadena:
 * { macarrones: ["links"], links: ["tools"] } hace que #tools → #links → #macarrones.
 */
export function configurarNavegacion({ nombres, clasesCss, posInicial, onUpdate, redirects, rutas, editable, conZoom, idioma, barra }) {
  NOMBRES_CELDAS = nombres;
  CLASE_CSS = clasesCss || {};
  REDIRECTS = redirects || {};
  posY = posInicial?.y ?? 0;
  posX = posInicial?.x ?? 0;
  onVistaActualizadaCb = onUpdate || null;
  rutaDe = typeof rutas?.de === "function" ? rutas.de : null;
  celdaDeRutaFn = typeof rutas?.celdaDe === "function" ? rutas.celdaDe : null;
  configurarBarra({ conZoom, idioma, barra });
  configurarMapa({ nombres, editable });

  // Volver atrás tiene que deshacer el último deslizamiento, no sacarte del
  // sitio: con rutas, cada celda es una entrada de historial.
  if (rutaDe && !popstateEnganchado) {
    popstateEnganchado = true;
    window.addEventListener("popstate", () => {
      if (leerURL()) actualizarVista({ historial: false });
    });
  }
}

let popstateEnganchado = false;

/** Flechas del teclado: a la conectada que cae en esa dirección (a menos de 45°). */
export function irHacia(dx, dy) {
  const mejor = conectadas()
    .map(c => ({ ...c, cos: (c.dx * dx + c.dy * dy) / Math.hypot(c.dx, c.dy) }))
    .sort((a, b) => b.cos - a.cos)[0];
  if (!(mejor?.cos >= 0.7)) return;
  irACeldaLlamada(mejor.nombre);
  actualizarVista();
}

function resolverAlias(hash) {
  let actual = hash;
  const vistos = new Set();
  while (!vistos.has(actual)) {
    vistos.add(actual);
    const destino = Object.keys(REDIRECTS).find(k => REDIRECTS[k].includes(actual));
    if (!destino) break;
    actual = destino;
  }
  return actual;
}

// --- Creación de celdas ---

/** Las casillas con celda, [y, x, nombre], por filas: el orden del DOM. */
export const casillas = () => Object.entries(NOMBRES_CELDAS)
  .map(([k, nombre]) => [...k.split("_").map(Number), nombre])
  .sort(([ya, xa], [yb, xb]) => ya - yb || xa - xb);

export function crearCeldas() {
  for (const [y, x, nombre] of casillas()) {
    const celda = document.createElement("div");
    celda.classList.add("celda", `pos_${y}_${x}`, CLASE_CSS[nombre] || nombre);
    celda.dataset.y = y;
    celda.dataset.x = x;
    celda.dataset.nombre = nombre;
    app.appendChild(celda);
  }
}

export function getNombrePagina() {
  return NOMBRES_CELDAS[`${posY}_${posX}`] || "";
}

// Las flechas van a la página conectada que cae en esa dirección; Escape cierra «menú».
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && mapaAbierto()) return cerrarMinimapExpandido();
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;   // con modificador son del navegador (Alt+← es «atrás»)
  const paso = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
  if (!paso) return;
  // ↑↓ en una página con texto largo primero lo leen: solo cambian de página con el texto ya en su
  // tope. Lo desplazamos nosotros (y no el navegador) porque el navegador solo lo hace si se pinchó dentro.
  const texto = document.querySelector(".celda.activa .scroll-content");
  const queda = texto && paso[1] && (paso[1] < 0 ? texto.scrollTop > 0 : texto.scrollTop + texto.clientHeight < texto.scrollHeight - 1);
  if (queda) { e.preventDefault(); texto.scrollBy({ top: paso[1] * 60 }); return; }
  irHacia(...paso);
});

/**
 * El slot de un borde de la celda, creándolo si aún no existe. Lo usa el
 * buscaminas para colgar ahí su marcador y sus niveles.
 *
 * @param {HTMLElement} celda
 * @param {"top"|"bottom"|"left"|"right"} pos
 */
export function bordeCelda(celda, pos) {
  let slot = celda.querySelector(`:scope > .nav-slot.${pos}`);
  if (!slot) {
    slot = document.createElement("div");
    slot.className = `nav-slot ${pos}`;
    celda.appendChild(slot);
  }
  return slot;
}

// --- La URL ---
//
// Dos modos, según haya tabla de rutas o no:
//   con rutas → la celda vive en el pathname y cada una es una URL indexable.
//   sin rutas → la celda vive en el hash, como siempre (es el caso del archive).

/** Coloca el lienzo en la celda `nombre`. Devuelve si la encontró. */
export function irACeldaLlamada(nombre) {
  for (const [key, n] of Object.entries(NOMBRES_CELDAS)) {
    if (n.toLowerCase() === String(nombre).toLowerCase()) {   // el hash llega en minúsculas; hay celdas con mayúsculas (WIP, en el archive)
      const [y, x] = key.split("_").map(Number);
      posY = y;
      posX = x;
      return true;
    }
  }
  return false;
}

/**
 * Escribe la celda activa en la URL.
 *
 * Con rutas se hace pushState y no replaceState: deslizar de una celda a otra
 * es cambiar de página, y el botón «atrás» tiene que deshacerlo. Solo se
 * empuja si la ruta cambia de verdad, para que volver a pulsar la página en la
 * que ya estás no llene el historial de entradas iguales.
 */
function actualizarURL(historial = true) {
  const nombre = getNombrePagina();

  if (rutaDe) {
    const ruta = nombre ? rutaDe(nombre) : null;
    if (!ruta) return;
    // Con el hash vacío, o un `#buscaminas` de la entrada se queda pegado al
    // volver a la portada (la ruta no cambia) y lo arrastra el cambio de idioma.
    if (normalizar(window.location.pathname) === normalizar(ruta) && !window.location.hash) return;
    if (historial) history.pushState(null, "", ruta);
    else history.replaceState(null, "", ruta);
    return;
  }

  const nuevoHash = nombre ? `#${nombre}` : "#";
  history.replaceState(null, "", nuevoHash);
}


/**
 * Coloca el lienzo según la URL de entrada. Primero el pathname (si hay tabla
 * de rutas) y después el hash, que sigue funcionando: los enlaces viejos de
 * fuera (`/#portfolio`, `/#contacto`…) no se pueden arreglar.
 */
export function leerURL() {
  // El hash manda cuando lo hay: los hash viejos (`#portfolio`, `#contacto`,
  // `#statement`) siguen llevando a donde fue a parar
  // su contenido. Si mirásemos primero el pathname, `/#contacto` se quedaría en
  // la portada porque "/" ya resuelve a una celda.
  if (leerHash()) return true;
  const nombre = celdaDeRutaFn?.(window.location.pathname);
  return nombre ? irACeldaLlamada(nombre) : false;
}

export function leerHash() {
  const hash = decodeURIComponent(window.location.hash.replace("#", "")).toLowerCase().trim();
  if (!hash) return false;
  return irACeldaLlamada(resolverAlias(hash));
}

// --- Actualizar vista ---

/**
 * PRUEBA: al cambiar de página, la que llega entra desde el lado hacia el que
 * vas y la que se va sale por el contrario, como moverse por el mapa. El
 * fundido lo sigue haciendo el CSS (.celda / .celda.activa); esto solo añade
 * el desplazamiento, y no deja nada puesto al acabar.
 */
function deslizar(saliente, entrante) {
  if (!saliente || !entrante || saliente === entrante) return;
  if (quieto()) return;
  // Hacia dónde cae la que llega, según el mapa. Solo cuenta el eje en el que
  // de verdad te mueves: el desorden de una estrella no es una diagonal.
  const [x0, y0] = posDe(saliente.dataset.nombre) || [], [x1, y1] = posDe(entrante.dataset.nombre) || [];
  const eje = (d) => (Math.abs(d) > 0.5 ? Math.sign(d) : 0);
  const dx = eje(x1 - x0), dy = eje(y1 - y0);
  const paso = 56;
  const tiempo = { duration: enCalma() ? 1400 : 700, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" };   // en calma, el doble
  saliente.animate([{ transform: "none" }, { transform: `translate(${-dx * paso}px, ${-dy * paso}px)` }], tiempo);
  entrante.animate([{ transform: `translate(${dx * paso}px, ${dy * paso}px)` }, { transform: "none" }], tiempo);
}

export function actualizarVista({ historial = true } = {}) {
  const saliente = document.querySelector(".celda.activa");
  document.querySelectorAll(".celda").forEach(c => c.classList.remove("activa"));
  const activa = document.querySelector(`.pos_${posY}_${posX}`);
  if (activa) {
    activa.classList.add("activa");
  }
  deslizar(saliente, activa);
  // Para quien quiera enterarse de que se ha pasado de página (js/modos/ebook.js).
  if (saliente && saliente !== activa) document.dispatchEvent(new CustomEvent("vista:cambia"));
  pintarVecinosHeader();
  pintarConstelacion();
  actualizarURL(historial);
  if (onVistaActualizadaCb) onVistaActualizadaCb();
}
