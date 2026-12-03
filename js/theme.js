// ============================================
// THEME — modos de color
// ============================================
//
// Gestiona el tema claro/oscuro y los tintes.
// Persiste la preferencia en localStorage.
// El tema se aplica ANTES del render mediante un script
// inline en <head> (ver index.html) para evitar flash.

import { currentLang } from "./data.js";
import { NOMBRES_MODO, ponerModo } from "./controles.js";

/** El nombre de un modo en el idioma de la página. */
export const nombreModo = (modo) => (NOMBRES_MODO[currentLang] || NOMBRES_MODO.es)[modo] || modo;

/** Pone un modo (js/controles.js) y repinta lo que no se entera solo. */
export function aplicarModo(modo, recordar) {
  ponerModo(modo, recordar);
  sincronizarLogosTema();
  forzarRepaintCapasCompuestas();
}

/** Devuelve el tema actual ("light" | "dark"). */
function getTema() {
  return document.documentElement.getAttribute("data-theme") || "light";
}

/**
 * Pone los logos de la subvención en la tinta que toca: NEGRO sobre claro,
 * BLANCO sobre oscuro.
 *
 * Son los de condiciones (`.footer-logo`): pages.js los pinta ya con el tono
 * del tema de entrada, así que solo hace falta al cambiar de modo.
 */
function sincronizarLogosTema(tema = getTema()) {
  const tone = tema === "dark" ? "BLANCO" : "NEGRO";
  document.querySelectorAll("img[data-logo-name]").forEach(img => {
    img.src = `/img/LOGOS/${tone}/${img.dataset.logoName}.webp`;
  });
}

/**
 * iOS Safari no repinta las capas compuestas por GPU cuando solo cambian
 * variables CSS (--bg, --text, --overlay-bg). Esos elementos se
 * quedan con los colores del tema anterior — el clásico "solo cambia una parte
 * de la página". Destruir y recrear la capa (display none→reflow→'') la
 * re-rasteriza con los colores nuevos. Es síncrono, antes del próximo paint,
 * así que no parpadea.
 *
 * Capas afectadas:
 *  - .minimap-overlay  → es position:fixed.
 */
function forzarRepaintCapasCompuestas() {
  document.querySelectorAll(
    ".minimap-overlay"
  ).forEach(el => {
    el.style.display = "none";
    void el.offsetHeight; // fuerza reflow → re-rasteriza al volver
    el.style.display = "";
  });
}
