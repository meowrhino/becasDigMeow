// HUEVO — el gato y el rinoceronte cruzan el título de la pestaña.
// Cuando te vas a otra pestaña, entran por la derecha del título y lo cruzan
// hacia la izquierda abriéndose paso entre las letras, el gato delante y el
// rinoceronte detrás; al rato, otra vez. Al volver, el título de verdad.
// Solo con la pestaña escondida: un título que cambia a la vista se queda
// cambiado en el historial y en los marcadores.

import { quieto } from "./ausencia.js";

const PASO = 1000;   // ms entre letra y letra: un navegador no deja ir más deprisa a una pestaña escondida
const ANCHO = 16;    // letras del principio del título por las que pasan: de una pestaña no se ve mucho más
const SEPARA = 4;    // letras que le saca el gato al rinoceronte
const PAUSA = 5;     // pasos con el título entero entre una pasada y la siguiente

let suyo = null;   // el título de verdad, mientras está puesto el del huevo
let reloj = 0;

function cuadro(paso) {
  const letras = [...suyo], n = Math.min(letras.length, ANCHO);
  // Primero el de más a la derecha: así meter al otro no lo descoloca.
  [[n + SEPARA - paso, "🦏"], [n - paso, "🐈‍⬛"]].forEach(([en, bicho]) => { if (en >= 0 && en <= n) letras.splice(en, 0, bicho); });
  document.title = letras.join("");
}

document.addEventListener("visibilitychange", () => {
  clearInterval(reloj);
  if (document.hidden) {
    if (quieto.matches) return;
    suyo ??= document.title;
    const vuelta = Math.min([...suyo].length, ANCHO) + SEPARA + 1 + PAUSA;
    let paso = 0;
    cuadro(paso);
    reloj = setInterval(() => cuadro(++paso % vuelta), PASO);
  } else if (suyo !== null) {
    document.title = suyo;
    suyo = null;
  }
});
