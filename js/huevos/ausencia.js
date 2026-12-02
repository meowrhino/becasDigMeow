// ============================================
// AUSENCIA — cuándo se ha ido quien miraba la página
// ============================================
//
// Lo único que comparten los huevos de pascua de esta carpeta: saber que nadie
// toca la página desde hace un rato. No pinta nada ni sabe qué huevos hay.

/** La espera base: 20 s. Con `?afk=3` en la dirección baja a 3 s, para probarlos. */
const pedida = Number(new URLSearchParams(location.search).get("afk"));
export const UNIDAD = (pedida > 0 ? pedida : 20) * 1000;

/** Quien pide menos movimiento al sistema no ve los huevos que se mueven. */
export const quieto = matchMedia("(prefers-reduced-motion: reduce)");
/**
 * En el modo «calma» los huevos siguen saliendo, pero tranquilos: se pasea,
 * nadie embiste y nada explota (manu, 2 dic 2026; antes calma los paraba).
 */
export const calma = () => document.documentElement.dataset.tinte === "calma";
/** Y a cámara lenta (manu, 2 dic 2026): cuántas veces más despacio va todo. */
export const lento = () => (calma() ? 3 : 1);

const esperas = new Set();   // { ms, irse, volver, reloj, ido }
let ultimoSitio = "";

function armar(espera) {
  clearTimeout(espera.reloj);
  if (espera.ido) { espera.ido = false; espera.volver?.(); }
  // Con la pestaña escondida no hay a quién enseñárselo, y los relojes siguen
  // corriendo: se para todo y se vuelve a contar cuando la pestaña se ve.
  if (document.hidden) return;
  espera.reloj = setTimeout(() => { espera.ido = true; espera.irse(); }, espera.ms);
}

function actividad(e) {
  // Los clics que da un huevo (el buscaminas que juega solo) no son de nadie.
  if (!e.isTrusted) return;
  // Si algo se mueve bajo un ratón quieto, el navegador repite su último
  // movimiento en el mismo sitio: eso no es volver. Sin `movementX/Y` se cuela
  // el primero (un ratón que ya estaba encima al cargar la página).
  if (e.type === "pointermove") {
    const sitio = `${e.clientX},${e.clientY}`;
    if (sitio === ultimoSitio || !(e.movementX || e.movementY)) return;
    ultimoSitio = sitio;
  }
  esperas.forEach(armar);
}

/**
 * Llama a `irse` cuando nadie toca la página durante `unidades` × UNIDAD, y a
 * `volver` (si la hay) en cuanto alguien la toca otra vez. Sin `scroll` entre
 * los avisos a propósito: la fila de la portada se desplaza sola.
 */
export function alAusentarse(unidades, irse, volver) {
  if (!esperas.size) {
    ["pointermove", "pointerdown", "keydown", "wheel", "touchstart"].forEach(tipo =>
      addEventListener(tipo, actividad, { passive: true, capture: true }));
    document.addEventListener("visibilitychange", () => esperas.forEach(armar));
  }
  const espera = { ms: unidades * UNIDAD, irse, volver, reloj: 0, ido: false };
  esperas.add(espera);
  armar(espera);
}
