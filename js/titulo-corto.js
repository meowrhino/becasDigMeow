// ============================================
// TÍTULO CORTO — la pestaña dice «about · meowrhino»
// ============================================
//
// El <title> que escribe build-seo.js es largo a propósito («quién está detrás
// — manu latour, diseño web a medida en barcelona»): es el que sale en Google.
// En la pestaña, en cambio, solo se ven las primeras letras. Así que al primer
// gesto de verdad (mover el ratón, tocar, una tecla, la rueda) la pestaña pasa
// al corto. Google lee la página ya pintada, con su JS, pero no hace gestos:
// nunca ve el corto.

let corto = null;   // el título corto de lo que se ve ahora
let tocado = false;

/** Pone el título de la pestaña: el largo hasta el primer gesto, el corto después. */
export function ponerTitulo(largo, nuevoCorto) {
  corto = nuevoCorto;
  document.title = tocado ? corto : largo;
}

const GESTOS = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart"];

function gesto(e) {
  // Los clics que dan los huevos de pascua no son de nadie.
  if (!e.isTrusted) return;
  tocado = true;
  GESTOS.forEach(g => removeEventListener(g, gesto, true));
  if (corto) document.title = corto;
}

GESTOS.forEach(g => addEventListener(g, gesto, { capture: true, passive: true }));
