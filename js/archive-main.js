// ============================================
// ARCHIVE MAIN — Inicialización del archive
// ============================================
//
// Orquesta la carga del archive: el lienzo de 4 filas por 5 columnas, oscuro
// por defecto, con la navegación (navigation.js) y los modos del estudio.

import {
  configurarNavegacion,
  crearCeldas,
  leerHash,
  actualizarVista,
} from "./navigation.js";
import { crearHeader, palabraDeFondo } from "./barra.js";
import { crearOverlay } from "./mapa.js";
import { renderSeccion, SECCIONES } from "./archive-pages.js";
import { fetchJson, errorDeCarga } from "./utils.js";
import "./modos/index.js";   // la barra ofrece los mismos modos: lo suyo de cada uno también

// ============================================
// Renderizado
// ============================================

// Las categorías y cómo se pinta cada una viven en archive-pages.js: las
// comparte con el pre-render de build-seo.js.

async function renderizarContenido() {
  const data = await fetchJson("/archive-data.json");
  if (!data) return errorDeCarga("meowrhino archive");

  SECCIONES.forEach(key => {
    if (data[key]) renderSeccion(key, data[key]);
  });
}

// ============================================
// Inicialización
// ============================================

// El HTML llega con el archivo pre-renderizado dentro de #content (SEO, ver
// build-seo.js). El CSS ya lo oculta desde el primer pintado, pero lo sacamos
// del DOM antes de montar el grid: crearCeldas() hace appendChild sobre
// #content y si no, el bloque se quedaría ahí debajo para siempre.
document.getElementById("seo-prerender")?.remove();

// 4 filas por 5 columnas: casilla `y_x` → celda.
configurarNavegacion({
  nombres: {
    "0_2": "tools",
    "1_1": "misc",
    "1_2": "sidequests",
    "1_3": "experiments",
    "2_0": "texts",
    "2_1": "social",
    "2_2": "meowrhino",
    "2_3": "games",
    "2_4": "unfinished",
    "3_1": "WIP",
    "3_3": "hidden",
  },
  clasesCss: {
    "tools":       "archive-tools",
    "misc":        "archive-misc",
    "sidequests":  "archive-sidequests",
    "experiments": "archive-experiments",
    "texts":       "archive-texts",
    "social":      "archive-social",
    "meowrhino":   "archive-meowrhino",
    "games":       "archive-games",
    "unfinished":  "archive-unfinished",
    "WIP":         "archive-wip",
    "hidden":      "archive-hidden",
  },
  posInicial: { y: 2, x: 2 },
});

crearCeldas();
crearHeader();
palabraDeFondo("archive");
// «studio», la vuelta a la web, va en la barra de arriba, entre las páginas
// vecinas y «menú». Fuera de .menu-vecinos: esa la rehace barra.js cada
// vez que cambias de celda.
const studio = document.createElement("a");
studio.href = "/";
studio.className = "menu-btn barra-studio";
studio.textContent = "studio";
document.querySelector(".header-topright .menu-vecinos")?.after(studio);
crearOverlay();
leerHash();
renderizarContenido().then(() => actualizarVista());

// Los huevos de pascua (js/huevos/), aparte y al final: la página no los espera.
import("./huevos/index.js");
