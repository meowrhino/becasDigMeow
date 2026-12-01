// HUEVO — un gato negro y un rinoceronte se cuelan en la pantalla: «meow rhino».
// Entran por la derecha y, mientras no estás, ya no se van. El rinoceronte
// embiste a la altura de algún texto, se estampa contra el borde de la
// ventana, se queda mareado, da media vuelta y vuelve a embestir. El gato va
// dando tumbos de borde a borde, rodando, casi siempre por encima del texto.
// Por donde pasan van dando golpes (golpe.js): si hay palabras, saltan. Cuando
// vuelves, salen corriendo.

import { alAusentarse, quieto } from "./ausencia.js";
import { golpe, algunTexto } from "./golpe.js";

const PASO = 110;      // px por segundo: el rinoceronte, cuando solo anda
const CARGA = 560;     // px por segundo cuando embiste
const RESUELLO = 900;  // ms que se para antes de embestir: medio quieto, medio cogiendo carrerilla
const MAREO = [900, 1700];   // ms que se queda mareado después de estamparse
const CADA = 160;      // ms entre golpe y golpe mientras embiste
const TUMBO = 260;     // px por segundo: el gato
const BRINCO = 400;    // ms entre empujón y empujón del gato
const HUIDA = 350;     // ms que tardan en salir corriendo

let aqui = null;       // { caja, gato, rino, relojes }, mientras están. De cada uno: { el, x, y, giro, mira, anda }

const azar = (a, b) => a + Math.random() * (b - a);

/** Dónde y cómo está pintado: la esquina de arriba a la izquierda, lo que ha rodado, hacia dónde mira y lo aplastado que está. */
const postura = (b, { x = b.x, y = b.y, giro = b.giro, aplasta = 1 } = {}) =>
  `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${giro.toFixed(1)}deg) scaleX(${(b.mira * aplasta).toFixed(2)})`;

/**
 * Lleva a uno de los dos de como está a `hasta` ({ x, y, giro }) y luego llama
 * a `luego`. `espera` son los ms que se queda quieto antes de salir; `curva`,
 * los px que se desvía por el camino; `aplasta`, lo chafado que sale (un rebote).
 */
function mover(b, hasta, { ms, easing = "linear", espera = 0, curva = 0, aplasta = 1 }, luego) {
  const fin = { x: b.x, y: b.y, giro: b.giro, ...hasta };
  const cuadros = [{ transform: postura(b, { aplasta }), easing: curva ? "ease-out" : easing }];
  if (curva) {
    const largo = Math.hypot(fin.x - b.x, fin.y - b.y) || 1;
    const dentro = (v, tope) => Math.max(0, Math.min(tope, v));   // la curva no se sale de la ventana
    cuadros.push({
      transform: postura(b, {
        x: dentro((b.x + fin.x) / 2 - (fin.y - b.y) / largo * curva, innerWidth - b.el.offsetWidth),
        y: dentro((b.y + fin.y) / 2 + (fin.x - b.x) / largo * curva, innerHeight - b.el.offsetHeight),
        giro: (b.giro + fin.giro) / 2,
      }),
      easing: "ease-in",
    });
  }
  cuadros.push({ transform: postura(b, fin) });
  b.anda = b.el.animate(cuadros, { duration: Math.max(1, ms), delay: espera, fill: "both" });
  b.anda.onfinish = () => {
    Object.assign(b, fin);
    b.el.style.transform = postura(b);   // se queda donde ha llegado, ya sin la animación
    b.anda.cancel();
    luego?.();
  };
}

/** El rinoceronte: se coloca a la altura de algún texto, coge carrerilla, embiste y se estampa contra el borde. */
function embestir(r) {
  const ancho = r.el.offsetWidth, alto = r.el.offsetHeight;
  const caja = algunTexto();
  const y = caja ? Math.max(0, Math.min(innerHeight - alto, (caja.top + caja.bottom - alto) / 2)) : r.y;
  const pared = r.mira > 0 ? -ancho * 0.12 : innerWidth - ancho * 0.88;   // un poco más allá del borde: se da de morros
  const hocico = r.mira > 0 ? 0.2 : 0.8;                                    // por dónde pega: por delante
  mover(r, { y }, { ms: Math.abs(y - r.y) / PASO * 1000, easing: "ease-in-out" }, () =>
    mover(r, { x: r.x + 22 * r.mira }, { ms: RESUELLO / 2, espera: RESUELLO / 2, easing: "ease-out" }, () => {
      const reloj = setInterval(() => {
        const c = r.el.getBoundingClientRect();
        golpe(c.left + c.width * hocico, c.top + c.height / 2, c.height, 1);
      }, CADA);
      aqui.relojes.push(reloj);
      mover(r, { x: pared }, { ms: Math.abs(pared - r.x) / CARGA * 1000, easing: "cubic-bezier(0.5, 0, 1, 0.8)" }, () => {
        clearInterval(reloj);
        // Contra la ventana: la explosión sale siempre, haya palabras o no.
        golpe(r.mira > 0 ? 0 : innerWidth, r.y + alto / 2, alto, 1, true);
        r.el.classList.add("mareado");
        mover(r, { x: pared + 46 * r.mira }, { ms: 380, easing: "ease-out", aplasta: 0.72 }, () =>
          mover(r, {}, { ms: 1, espera: azar(...MAREO) }, () => {
            r.el.classList.remove("mareado");
            r.mira = -r.mira;   // media vuelta, y a por la otra pared
            r.el.style.transform = postura(r);
            embestir(r);
          }));
      });
    }));
}

/** El gato: de un borde a otro, rodando y en curva; tres de cada cuatro veces, pasando por encima de algún texto. */
function tumbo(g) {
  const lado = g.el.offsetWidth;
  const caja = Math.random() < 0.75 && algunTexto();
  const por = caja
    ? [azar(caja.left, caja.right) - lado / 2, azar(caja.top, caja.bottom) - lado / 2]
    : [azar(0, innerWidth - lado), azar(0, innerHeight - lado)];
  // Desde donde está, por ese punto, hasta el primer borde de la ventana que se encuentre.
  const dx = por[0] - g.x || 1, dy = por[1] - g.y || 1;
  const hastaX = ((dx > 0 ? innerWidth - lado : 0) - g.x) / dx, hastaY = ((dy > 0 ? innerHeight - lado : 0) - g.y) / dy;
  const hasta = Math.min(hastaX > 0 ? hastaX : Infinity, hastaY > 0 ? hastaY : Infinity);
  const t = Number.isFinite(hasta) ? Math.max(0.05, hasta) : 1;   // arrinconado: se queda en el punto elegido
  const x = Math.max(0, Math.min(innerWidth - lado, g.x + dx * t)), y = Math.max(0, Math.min(innerHeight - lado, g.y + dy * t));
  const largo = Math.hypot(x - g.x, y - g.y);
  const rueda = (x > g.x ? 1 : -1) * largo / (Math.PI * lado) * 180;   // rueda hacia donde va, a media vuelta por cada vuelta de verdad
  mover(g, { x, y, giro: g.giro + rueda },
    { ms: largo / TUMBO * 1000, curva: azar(-0.16, 0.16) * largo, espera: azar(80, 420), aplasta: 0.8 },
    () => tumbo(g));
}

function entrar() {
  if (quieto.matches || aqui) return;
  const caja = document.createElement("div");
  caja.className = "huevo-rino";
  caja.setAttribute("aria-hidden", "true");
  caja.innerHTML = "<span><i>🐈‍⬛</i></span><span><i>🦏</i></span>";
  document.body.append(caja);
  const [gatoEl, rinoEl] = caja.children;
  // Los dos empiezan fuera, a la derecha, cada uno a una altura.
  const gato = { el: gatoEl, x: innerWidth + 20, y: azar(0.1, 0.7) * innerHeight, giro: 0, mira: 1 };
  const rino = { el: rinoEl, x: innerWidth + gatoEl.offsetWidth, y: azar(0.2, 0.6) * innerHeight, giro: 0, mira: 1 };
  [gato, rino].forEach(b => { b.el.style.transform = postura(b); });
  aqui = {
    caja, gato, rino,
    relojes: [setInterval(() => {   // el gato, mientras rueda, va dando empujones
      const c = gatoEl.getBoundingClientRect();
      golpe(c.left + c.width / 2, c.top + c.height / 2, c.height, 0.5);
    }, BRINCO)],
  };
  tumbo(gato);
  // El rinoceronte entra andando hasta verse entero y empieza.
  const dentro = innerWidth - rinoEl.offsetWidth - 30;
  mover(rino, { x: dentro }, { ms: (rino.x - dentro) / PASO * 1000 }, () => embestir(rino));
}

/** Quien ha vuelto no ve más golpes: los ve salir corriendo, cada uno por el lado que le pilla más cerca. */
function huir() {
  if (!aqui) return;
  const { caja, gato, rino, relojes } = aqui;
  aqui = null;
  relojes.forEach(clearInterval);
  [gato, rino].forEach(b => {
    const ahora = new DOMMatrix(getComputedStyle(b.el).transform), ancho = b.el.offsetWidth;   // por dónde iba
    b.anda.onfinish = null;
    b.anda.cancel();
    b.el.classList.remove("mareado");
    const fuera = new DOMMatrix(ahora);
    fuera.e = ahora.e + ancho / 2 < innerWidth / 2 ? -ancho * 1.5 : innerWidth + ancho;
    b.el.animate([{ transform: ahora.toString() }, { transform: fuera.toString() }], { duration: HUIDA, easing: "ease-in", fill: "forwards" });
  });
  setTimeout(() => caja.remove(), HUIDA);
}

alAusentarse(2, entrar, huir);
