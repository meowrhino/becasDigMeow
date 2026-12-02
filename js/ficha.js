// ============================================
// FICHA — los controles de las páginas estáticas (fichas, landings y 404)
// ============================================
//
// La barra y los desplegables de abajo los escribe build-seo.js en el HTML;
// aquí se les da vida a los de `zoom(…)` y `modo(…)` (idioma son enlaces), y a
// la fila de capturas. Lo compartido con el lienzo está en controles.js; sin
// importar theme.js: arrastra data.js, que cambiaría el <html lang> de la ficha.

import { montarFila } from "./fila.js";
import { emojiAlCentro, enMovil } from "./pegatinas.js";
import { ZOOMS, modoActual, ponerModo, fundirModo, modosVisibles, rotular, cerrarAlClicarFuera } from "./controles.js";
import "./modos/index.js";   // se arrancan solas: lo suyo de cada modo de color (html, cielo, ebook y buscaminas)
import { ponerTitulo } from "./titulo-corto.js";

// En la pestaña, tras el primer gesto, el nombre de la página (el h1): «almudena gonzález · meowrhino».
const h1 = document.querySelector("h1")?.textContent.replace(/\s+/g, " ").trim();
if (h1) ponerTitulo(document.title, `${h1} · meowrhino`);

// El modo secreto nace oculto en el HTML: sale si ya lo has desbloqueado.
const visibles = modosVisibles();
document.querySelectorAll(".controles [data-modo]").forEach(boton => {
  boton.hidden = !visibles.includes(boton.dataset.modo);
  boton.addEventListener("click", () => fundirModo(boton.dataset.modo, () => { ponerModo(boton.dataset.modo); marcarModo(); }));
});

/** El modo activo, subrayado, y su nombre en `modo(…)`. */
function marcarModo() {
  const activo = modoActual();
  document.querySelectorAll(".controles [data-modo]").forEach(b => {
    const es = b.dataset.modo === activo;
    b.classList.toggle("is-active", es);
    if (es) {
      const resumen = b.closest(".desplegable").querySelector("summary");
      rotular(resumen, resumen.textContent.replace(/\(.*\)/, `(${b.textContent})`));
    }
  });
}
marcarModo();

// zoom(…): los mismos pasos que en el lienzo.
let zoomIdx = 1;
document.querySelectorAll("[data-zoom]").forEach(boton => {
  boton.addEventListener("click", () => {
    zoomIdx = Math.min(ZOOMS.length - 1, Math.max(0, zoomIdx + Number(boton.dataset.zoom)));
    document.documentElement.style.setProperty("--zoom", ZOOMS[zoomIdx] / 100);
    const caja = boton.closest(".desplegable");
    rotular(caja.querySelector("summary"), `zoom(${ZOOMS[zoomIdx]}%)`);
    caja.querySelector(".zoom-pct").textContent = `${ZOOMS[zoomIdx]}%`;
  });
});

cerrarAlClicarFuera();

// La galería de la ficha, en la fila de la portada. Sin la rueda: aquí la
// página baja, y la fila la atraparía al pasar el ratón por encima.
document.querySelectorAll(".proy-fila .welcome-proyectos").forEach(p => montarFila(p, { rueda: false }));

// Los emojis de la web (`emoji`, en proyectos.json), de pegatinas en el hueco
// de la derecha del texto, como en las páginas de texto del lienzo.
const cabecera = document.querySelector(".proy-cabecera");
if (cabecera?.querySelector("[data-emoji]")) {
  const pegatinas = emojiAlCentro(cabecera, cabecera);
  // En móvil la pegatina va fija en la línea de la barra, y dentro de <main>
  // la tapaba el velo que funde los bordes (.easy-mode::after): cuelga del body.
  const colocar = () => (enMovil.matches ? document.body : cabecera).appendChild(pegatinas);
  colocar();
  enMovil.addEventListener("change", colocar);
}

// Los huevos de pascua (js/huevos/), aparte y al final: la página no los espera.
import("./huevos/index.js");
