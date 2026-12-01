// HUEVO — los modos se cambian solos.
// Si te vas de la portada, `modo(…)` va pasando de un modo al siguiente, como
// si alguien lo pulsara (el secreto, solo si lo has ganado), y la página se
// funde despacio de uno a otro (style.css). Al volver, el tuyo, deprisa.
// Quien pide menos movimiento no lo ve: cambia de color la página entera.

import { UNIDAD, quieto, alAusentarse } from "./ausencia.js";
import { modoActual, modosVisibles } from "../controles.js";

let suyo = null;   // el modo de quien se fue, mientras la página juega con los demás
let reloj = 0;

const RITMO = UNIDAD / 2;        // un modo cada 10 s…
const FUNDIDO = RITMO * 0.6;     // …de los que 6 son el fundido
const VUELTA = 500;
const fundir = (ms) => document.documentElement.style.setProperty("--modos-fundido", `${ms}ms`);

// Por el mismo aviso que el modo secreto: lo pone la barra (js/navigation.js) y cambia su etiqueta.
// Sin recordarlo: lo guardado sigue siendo lo que eligió quien se fue, también si cierra la pestaña a medias.
const poner = (modo) => document.dispatchEvent(new CustomEvent("modos:cambian", { detail: { modo, recordar: false } }));

function siguiente() {
  const modos = modosVisibles();
  poner(modos[(modos.indexOf(modoActual()) + 1) % modos.length]);
}

function empezar() {
  if (suyo || quieto.matches || !document.querySelector(".celda.welcome.activa")) return;
  suyo = modoActual();
  fundir(FUNDIDO);
  siguiente();
  reloj = setInterval(siguiente, RITMO);
}

function parar() {
  clearInterval(reloj);
  if (!suyo) return;
  fundir(VUELTA);
  poner(suyo);
  suyo = null;
  // Pasada la vuelta, elegir un modo a mano vuelve a cambiar en seco.
  setTimeout(() => { if (!suyo) document.documentElement.style.removeProperty("--modos-fundido"); }, VUELTA);
}

alAusentarse(3, empezar, parar);
