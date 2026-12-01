// HUEVO — un gato negro y un rinoceronte cruzan la pantalla: «meow rhino».
// Mientras no estás cruzan una y otra vez, cada vez desde un lado y, si hay
// texto, a su altura. El gato va delante, a saltos; el rinoceronte entra
// andando, coge carrerilla y embiste detrás. Por donde pasan van dando golpes
// (golpe.js): si hay palabras, saltan. Si vuelves mientras cruzan, salen
// corriendo y ya no vuelven.

import { alAusentarse, quieto } from "./ausencia.js";
import { golpe, algunTexto } from "./golpe.js";

const PASO = 110;     // px por segundo: el rinoceronte, mientras entra andando (que el gato no se le escape del todo)
const CARGA = 560;    // px por segundo cuando embiste
const SALTO = 110;    // px de cada salto del gato
const BRINCO = 400;   // ms que le dura cada salto
const RESUELLO = 900; // ms que se para el rinoceronte antes de embestir
const CADA = 160;     // ms entre golpe y golpe mientras embiste
const DESCANSO = [4000, 10000];   // ms entre un cruce y el siguiente

let fuera = false;    // nadie mira: siguen cruzando
let cruce = null;     // { animaciones, relojes }, mientras cruzan
let siguiente = 0;    // el reloj del próximo cruce
let lado = 1;         // 1: entran por la derecha; -1: por la izquierda

function acabar() {
  cruce?.relojes.forEach(clearInterval);
  if (cruce) cruce.relojes = [];
}

function cruzar() {
  if (quieto.matches || cruce || !fuera) return;
  const rino = document.createElement("div");
  rino.className = "huevo-rino";
  rino.setAttribute("aria-hidden", "true");
  rino.innerHTML = "<span>🐈‍⬛</span><span>🦏</span>";
  // Por la izquierda es lo mismo visto en un espejo: el gato sigue delante y los dos miran a donde van.
  if (lado < 0) rino.style.cssText = "left: auto; right: 100%; scale: -1 1";
  document.body.append(rino);
  // A la altura de algún texto de los que se ven; sin texto, donde dice el CSS.
  const caja = algunTexto();
  if (caja) {
    rino.style.bottom = "auto";
    rino.style.top = `${Math.max(0, Math.min(innerHeight - rino.offsetHeight, (caja.top + caja.bottom - rino.offsetHeight) / 2))}px`;
  }
  const [gato, bicho] = rino.children;
  const camino = innerWidth + rino.offsetWidth;

  // El gato: salto a salto hasta salir por el otro lado. Cada vez que cae, un empujón.
  const saltos = Math.ceil(camino / SALTO), alto = gato.offsetHeight * 0.7;
  const brincos = [];
  for (let n = 0; n < saltos; n++) {
    brincos.push({ transform: `translate(${-n * SALTO}px, 0)`, easing: "ease-out" },
                 { transform: `translate(${-(n + 0.5) * SALTO}px, ${-alto}px)`, easing: "ease-in" });
  }
  brincos.push({ transform: `translate(${-saltos * SALTO}px, 0)` });
  const huida = gato.animate(brincos, { duration: saltos * BRINCO, fill: "forwards" });

  // El rinoceronte: entra andando hasta verse entero, resopla, da un paso atrás y embiste.
  const entra = rino.offsetWidth + 30;
  const tEntra = entra / PASO * 1000, tCarga = (camino - entra) / CARGA * 1000, total = tEntra + RESUELLO + tCarga;
  const embestida = bicho.animate([
    { transform: "translateX(0)" },
    { transform: `translateX(${-entra}px)`, offset: tEntra / total },
    { transform: `translateX(${-entra}px)`, offset: (tEntra + RESUELLO * 0.5) / total, easing: "ease-out" },
    { transform: `translateX(${22 - entra}px)`, offset: (tEntra + RESUELLO) / total, easing: "cubic-bezier(0.5, 0, 1, 0.8)" },
    { transform: `translateX(${-camino}px)` },
  ], { duration: total });

  const hocico = lado > 0 ? 0.2 : 0.8;   // por dónde pega: por delante
  cruce = {
    animaciones: [huida, embestida],
    relojes: [
      setInterval(() => { const r = gato.getBoundingClientRect(); golpe(r.left + r.width / 2, r.bottom - r.height * 0.2, r.height, 0.5); }, BRINCO),
      setInterval(() => {
        if (embestida.currentTime < tEntra + RESUELLO) return;
        const r = bicho.getBoundingClientRect();
        golpe(r.left + r.width * hocico, r.top + r.height / 2, r.height, 1);
      }, CADA),
    ],
  };
  embestida.onfinish = () => {
    acabar();
    rino.remove();
    cruce = null;
    lado = -lado;   // la próxima, desde donde han salido
    if (fuera) siguiente = setTimeout(cruzar, DESCANSO[0] + Math.random() * (DESCANSO[1] - DESCANSO[0]));
  };
}

alAusentarse(2, () => { fuera = true; lado = 1; cruzar(); }, () => {
  fuera = false;
  clearTimeout(siguiente);
  acabar();   // quien ha vuelto no ve más golpes: solo los ve irse
  cruce?.animaciones.forEach(a => { a.playbackRate = 12; });
});
