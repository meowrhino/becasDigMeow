// HUEVO — los modos cambian a golpes.
// Mientras no estás, si el gato o el rinoceronte le dan de lleno a `modo(…)`
// (`huevo:golpe`, golpe.js), la página pasa al modo siguiente, como si lo
// hubieran pulsado (el secreto, solo si lo has ganado), fundiéndose de uno a
// otro (style.css). Al volver, el tuyo, deprisa.
// shortcut: solo en el lienzo, que es donde la barra escucha `modos:cambian`
// (js/barra.js); en una ficha el golpe no cambia nada.

import { alAusentarse } from "./ausencia.js";
import { MODOS, modoActual, modosVisibles } from "../controles.js";
import { dentroDe } from "../utils.js";

let ausente = false;
let suyo = null;   // el modo de quien se fue, mientras le cambian el suyo
let respiro = 0;

const FUNDIDO = 1200;   // ms de un modo a otro
const VUELTA = 500;
const RESPIRO = 2500;   // ms sin volver a cambiar: un modo por pasada del rinoceronte
const fundir = (ms) => document.documentElement.style.setProperty("--modos-fundido", `${ms}ms`);

// Por el mismo aviso que el modo secreto: lo pone la barra y cambia su etiqueta.
// Sin recordarlo: lo guardado sigue siendo lo que eligió quien se fue, también si cierra la pestaña a medias.
const poner = (modo) => document.dispatchEvent(new CustomEvent("modos:cambian", { detail: { modo, recordar: false } }));

// El botón no lleva nombre propio: es el control cuya etiqueta empieza por «modo(» o «mode(» (js/controles.js, etiquetaModo).
const boton = () => [...document.querySelectorAll(".controles summary")].find(s => /^mod[oe]\(/.test(s.textContent));

document.addEventListener("huevo:golpe", ({ detail: g }) => {
  if (!ausente || g.fuerza < 1 || performance.now() < respiro) return;
  const r = boton()?.getBoundingClientRect();
  if (!r || !dentroDe(r, g.x, g.y, g.radio / 2)) return;
  respiro = performance.now() + RESPIRO;
  g.tocadas++;
  suyo ??= modoActual();
  fundir(FUNDIDO);
  // A calma no se salta: ahí nadie embiste (rinoceronte.js) y la fiesta se acabaría. A rpgmaker tampoco: no es un color, abre otra página.
  const modos = modosVisibles().filter(m => m !== "calma" && !MODOS[m].abre);
  poner(modos[(modos.indexOf(modoActual()) + 1) % modos.length]);
});

function volver() {
  ausente = false;
  if (!suyo) return;
  fundir(VUELTA);
  poner(suyo);
  suyo = null;
  // Pasada la vuelta, elegir un modo a mano vuelve a cambiar en seco.
  setTimeout(() => { if (!suyo) document.documentElement.style.removeProperty("--modos-fundido"); }, VUELTA);
}

alAusentarse(1, () => { ausente = true; }, volver);
