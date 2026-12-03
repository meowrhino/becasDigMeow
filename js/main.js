// ============================================
// MAIN — Inicialización y event listeners
// ============================================
//
// Orquesta la carga de todos los módulos del studio.

import { cargarDatos, obtenerDatos, currentLang, LANGS } from "./data.js";
import {
  configurarNavegacion,
  crearCeldas,
  crearHeader,
  crearOverlay,
  leerURL,
  actualizarVista,
  pintarConstelacion,
  cerrarMinimapExpandido,
  abrirMinimapExpandido,
  setTraductorNombres,
  getOverlayEl,
  irHacia,
  getNombrePagina,
} from "./navigation.js";
import { BARRA } from "./controles.js";
import {
  renderTools,
  renderWelcome,
  renderMetodologia,
  renderCondiciones,
  renderAbout,
  renderStatement,
  renderResena,
} from "./pages.js";
import { renderPortfolio } from "./portfolio.js";
import { rutaCelda, celdaDeRuta, ORIGEN } from "./rutas.js";
import { cabeceraCelda, pickLang } from "./easy-template.js";
import { ponerTitulo } from "./titulo-corto.js";
import { setupKeyboardNav, setupResizeDebounce } from "./shell.js";
import "./modos/index.js";   // se arrancan solas: lo suyo de cada modo de color (html, cielo, ebook y buscaminas)

// ============================================
// Orquestador de renderizado
// ============================================

async function renderizarContenido() {
  await cargarDatos();
  const data = obtenerDatos();
  if (!data) {
    const cont = document.getElementById("content");
    if (cont) {
      cont.innerHTML = `
        <div style="max-width:38rem;margin:12vh auto;padding:0 1.5rem;text-align:center;line-height:1.6;">
          <h1>meowrhino studio</h1>
          <p>No se ha podido cargar el contenido. Recarga la página o escríbeme a
             <a href="mailto:hola@meowrhino.studio">hola@meowrhino.studio</a>.</p>
        </div>`;
    }
    return;
  }

  renderTools(data);
  renderWelcome(data);
  renderMetodologia(data);
  renderCondiciones(data);
  renderPortfolio(data);
  renderAbout(data);
  renderStatement(data);
  renderResena(data);
}

// El buscaminas es la celda que menos se visita y la que más pesa, así que su
// módulo no viaja con cada página: se pide al entrar en ella, o al llegar
// directo a /buscaminas.
let buscaminasPedido = false;
function cargarBuscaminas() {
  if (buscaminasPedido || getNombrePagina() !== "buscaminas") return;
  buscaminasPedido = true;
  import("./buscaminas.js").then(m => m.renderBuscaminas());
}

/**
 * Pone en el <head> el title y la description de la celda activa.
 *
 * Cada celda es una URL con su propio HTML, pero al deslizar no se recarga:
 * sin esto la pestaña seguía con el title de la página por la que entraste
 * (estabas en el portfolio y ponía el de la portada). Los textos salen de
 * cabeceraCelda, la misma función que usa build-seo.js para el HTML servido.
 *
 * Antes de que llegue data.json no hace nada: el HTML ya trae los de la celda
 * de entrada.
 */
function sincronizarCabecera() {
  const data = obtenerDatos();
  const celda = getNombrePagina();
  if (!data || !celda) return;
  const { titulo, descripcion } = cabeceraCelda(data, celda, currentLang);
  // En la pestaña, tras el primer gesto, el nombre de la celda como en el menú (js/titulo-corto.js).
  const nombre = pickLang(data.zoneLabels?.[celda], currentLang) || celda;
  if (titulo) ponerTitulo(titulo, celda === "welcome" ? "meowrhino studio" : `${nombre} · meowrhino`);
  const meta = document.querySelector('meta[name="description"]');
  if (meta && descripcion) meta.setAttribute("content", descripcion);
}

// ============================================
// Event Listeners (shell compartido)
// ============================================

setupKeyboardNav({
  getOverlayEl, cerrarMinimapExpandido,
  irHacia,
});
setupResizeDebounce({
  pintarConstelacion,
});

// ============================================
// Inicialización
// ============================================

// El HTML llega con el contenido pre-renderizado dentro de #content (SEO, ver
// build-seo.js). Ya está oculto por CSS desde el primer pintado, pero lo
// sacamos del DOM antes de montar el grid: crearCeldas() hace appendChild
// sobre #content, así que si no, el bloque quedaría ahí de por vida.
//
// Su <h1> SÍ se queda, oculto. Cada URL del lienzo trae en su HTML el titular
// que le toca —la raíz el de la keyword, /about «¿quieres una web?»—,
// y al borrar el bloque entero desaparecía justo antes de que Google
// renderizara la página. Lo que quedaba eran los titulares de las celdas
// welcome y about, iguales en las ocho URLs: /condiciones anunciaba que era
// una página sobre «meowrhino studio». Rescatarlo cuesta tres líneas y deja el
// HTML crudo y el renderizado diciendo lo mismo.
const prerender = document.getElementById("seo-prerender");
if (prerender) {
  const titular = prerender.querySelector("h1");
  if (titular) {
    titular.classList.add("celda-h");   // oculto visualmente, no para lectores
    prerender.before(titular);
  }
  prerender.remove();
}

// La rejilla del lienzo. Cada celda es ahora una PÁGINA con su URL (ver
// RUTA_CELDAS en rutas.js): el texto de cada una vive en un solo sitio y puede
// competir por su búsqueda, en vez de amontonarse todo en la raíz.
//
// Cambios respecto a la rejilla anterior:
//   · `statement` volvió como celda en octubre de 2026: el about se quedó en
//     tres párrafos y un contacto (es la página a la que se llega para decidir
//     si escribirnos), y lo que pensamos —internet puede ser otra cosa, tu web
//     es tuya, jardines digitales— tiene su propia URL en vez de alargar esa.
//   · `contacto` se convierte en `about`: cuatro datos de contacto no sostienen
//     una página, pero quién eres y por qué haces esto sí, y el email sigue ahí.
//   · `footer` pasa a llamarse `condiciones`, que es lo que de verdad contiene.
//     Conserva la clase css `footer` para no reescribir su hoja de estilos.
//
// `proyectos` llegó a estar aquí, a la derecha del portfolio, y duró un día: era
// la lista de las 21 al lado de la rejilla de capturas, o sea lo mismo contado
// sin lo único que convence, que son las imágenes. El índice no se ha perdido:
// es el pre-render de la celda portfolio, en `/portfolio`, que es donde le sirve
// a un buscador.
//
// La rejilla sale del reparto fijo de rutas.js (ORIGEN: casilla `y_x` → celda),
// sobre un terreno de 8×8. Los minimapas dibujan solo el rectángulo ocupado.
const grid = Array.from({ length: 8 }, () => Array(8).fill(0));
for (const k of Object.keys(ORIGEN)) { const [y, x] = k.split("_"); grid[y][x] = 1; }

configurarNavegacion({
  grid,
  nombres: { ...ORIGEN },
  clasesCss: {
    "links": "tools",
    "about": "about",
    "statement": "statement",
    "reseña": "resena",
    "metodología": "metodologia",
    "welcome": "welcome",
    "condiciones": "footer",
    "portfolio": "portfolio",
    "buscaminas": "buscaminas",
  },
  redirects: {
    "links": ["tools"],
    // Los hash viejos siguen llevando a alguna parte: `#contacto` es ahora el
    // about y `#footer` no existe pero apunta a lo más parecido. `/#portfolio`
    // también, que fue la entrada al portfolio antes de que tuviera ruta y
    // está en enlaces de fuera.
    "about": ["contacto"],
    "condiciones": ["footer"],
  },
  posInicial: { y: 3, x: 3 },   // welcome
  editable: "meowrhino-constelacion",
  // Solo las páginas de texto llevan `zoom(…)` en la barra.
  conZoom: ["about", "statement", "reseña", "metodología", "condiciones"],
  // Cada idioma es una URL: cambiar de idioma es ir a esta celda en el otro.
  idioma: { idiomas: LANGS, actual: () => currentLang, ruta: rutaCelda },
  barra: BARRA,
  onUpdate: () => { sincronizarCabecera(); cargarBuscaminas(); },
  rutas: {
    de: (nombre) => rutaCelda(nombre, currentLang),
    celdaDe: (pathname) => celdaDeRuta(pathname)?.nombre ?? null,
  },
});

crearCeldas();
crearHeader();
crearOverlay();
// «menú» en las fichas, las landings y la 404 (que no llevan el mapa) es un
// enlace a la portada con `#menu`: se lee antes de que la URL se limpie.
const llegaAlMenu = window.location.hash === "#menu";
leerURL();
const listo = renderizarContenido().then(() => {
  // Los nombres de las celdas, traducidos: los identificadores (ruta, clase
  // css) NO cambian; solo el texto visible. Los que faltan en `zoneLabels` (o
  // los 3 idiomas iguales: portfolio, links…) se muestran con su identificador.
  const data = obtenerDatos();
  const zoneLabels = data?.zoneLabels || {};
  setTraductorNombres((nombre) => {
    const t = zoneLabels[nombre];
    return t ? (t[currentLang] ?? t.es ?? nombre) : nombre;
  });
  // Sin empujar historial: es la página a la que se ha llegado. Entrando con
  // hash (`/#menu` desde una ficha, un `/#portfolio` de fuera) empujaba una
  // entrada de más y el primer «atrás» no hacía nada.
  actualizarVista({ historial: false });
  if (llegaAlMenu) abrirMinimapExpandido();
});

// El loader (index.html, `window.__carga`) llega a 80 con la página pintada y a
// 100, que es cuando se va, con lo primero que se ve: en la portada, la captura
// del centro de la fila. Y entonces, no antes, los huevos de pascua
// (js/huevos/): la página no los espera y así no le quitan red a la captura.
listo.finally(() => {
  window.__carga?.(80);
  const fin = () => { window.__carga?.(100); import("./huevos/index.js"); };
  const captura = getNombrePagina() === "welcome" && document.querySelector(".celda.welcome .wp.visible img");
  if (!captura || captura.complete) fin();
  else ["load", "error"].forEach(t => captura.addEventListener(t, fin, { once: true }));
});
