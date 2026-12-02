// HUEVO — el gato y el rinoceronte rondan por el título de la pestaña.
// Cuando te vas a otra pestaña, el gato y el rinoceronte cruzan el título de
// derecha a izquierda, que es hacia donde miran (un emoji no se puede dar la
// vuelta), y al salir por la izquierda vuelven a entrar por la derecha: ya no
// se van. El gato a sprints, corre un par de letras y se para; el rinoceronte,
// sin parar. Si alcanza al gato mientras está parado, 💥 justo entre los dos:
// el gato sale volando hacia delante y el rinoceronte se queda mareado.
// Al volver tú, el título de verdad.
// Solo con la pestaña escondida: un título que cambia a la vista se queda
// cambiado en el historial y en los marcadores.

import { quieto, lento } from "./ausencia.js";

const PASO = 1000;   // ms por cuadro: un navegador no deja ir más deprisa a una pestaña escondida
const ANCHO = 16;    // letras del principio del título por las que andan: de una pestaña no se ve mucho más
const FUERA = 2;     // letras que andan fuera de la vista antes de volver a entrar por la derecha
const GATO = "🐈‍⬛", RINO = "🦏", CHOQUE = "💥";

let suyo = null;   // el título de verdad, mientras está puesto el del huevo
let reloj = 0;
let bichos;        // posiciones (g, r), cuánto le queda al gato de correr, de estar parado o de volar, el respiro del rino y si hay golpe

const entre = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

/** Un paso. `n` es la última letra en la que se les ve. Exportada para probarla. */
export function mover(b, n) {
  b.choque = false;
  const antes = b.r - b.g;
  // El gato: despedido tras un golpe, 3 letras por paso; si no, sprints de dos y paradas.
  if (b.vuela > 0) {
    b.g -= 3;
    if (--b.vuela === 0) b.quieto = entre(2, 4);
  } else if (b.quieto > 0) b.quieto--;
  else {
    b.g -= 2;
    // Fuera de la vista no se para: sigue corriendo hasta que se le ve.
    if (--b.corre <= 0 && b.g >= 0 && b.g <= n) { b.quieto = entre(2, 6); b.corre = entre(1, 3); }
  }
  // El rinoceronte: de dos en dos, siempre, salvo cuando resopla.
  if (b.resopla > 0) b.resopla--;
  else b.r -= 2;
  // Salir por la izquierda es volver a entrar por la derecha; el rino, a veces, tras un respiro.
  let vuelta = false;
  if (b.g < -FUERA) { b.g = n + FUERA; b.vuela = 0; vuelta = true; }
  if (b.r < -FUERA) { b.r = n + FUERA; b.resopla = entre(0, 4); vuelta = true; }
  // Alcanza al gato parado (llega a su letra o lo pasaría): golpe ahí mismo.
  if (!vuelta && b.quieto > 0 && b.g >= 0 && b.g <= n && antes > 0 && b.r <= b.g) {
    b.choque = true;
    b.r = b.g;
    b.quieto = 0; b.vuela = 3;   // el gato, despedido hacia delante
    b.resopla = 2;               // el rino, mareado
  }
  return b;
}

/** Empiezan fuera, por la derecha: el gato primero, el rinoceronte detrás. */
const visita = (n) => ({ g: n + 1, r: n + 5, corre: 3, quieto: 0, vuela: 0, resopla: 0, choque: false });

function cuadro() {
  const letras = [...suyo], n = Math.min(letras.length, ANCHO);
  const { g, r, choque } = bichos;
  // En el golpe van juntos, con el 💥 en medio: el rino detrás, a la derecha.
  const dentro = (choque ? [[g, GATO + CHOQUE + RINO]] : [[g, GATO], [r, RINO]]).filter(([en]) => en >= 0 && en <= n);
  // Primero el de más a la derecha: así meter al otro no lo descoloca.
  dentro.sort((a, b) => b[0] - a[0]).forEach(([en, bicho]) => letras.splice(en, 0, bicho));
  document.title = letras.join("");
}

document.addEventListener("visibilitychange", () => {
  clearInterval(reloj);
  if (document.hidden) {
    if (quieto.matches) return;
    suyo ??= document.title;
    const n = Math.min([...suyo].length, ANCHO);
    bichos = visita(n);
    cuadro();
    reloj = setInterval(() => { mover(bichos, n); cuadro(); }, PASO * lento());   // en calma, a cámara lenta
  } else if (suyo !== null) {
    document.title = suyo;
    suyo = null;
  }
});
