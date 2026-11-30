// HUEVO — un rinoceronte cruza la pantalla.
// Despacio, de derecha a izquierda, una vez por ausencia. Si vuelves mientras
// cruza, sale corriendo.

import { alAusentarse, quieto } from "./ausencia.js";

const PASO = 60;   // px por segundo

let cruce = null;  // la animación, mientras cruza

function cruzar() {
  if (quieto.matches || cruce) return;
  const rino = document.createElement("div");
  rino.className = "huevo-rino";
  rino.setAttribute("aria-hidden", "true");
  rino.innerHTML = "<span>🦏</span>";
  document.body.append(rino);
  const camino = innerWidth + rino.offsetWidth;
  cruce = rino.animate(
    [{ transform: "translateX(0)" }, { transform: `translateX(${-camino}px)` }],
    { duration: camino / PASO * 1000, easing: "linear" });
  cruce.onfinish = () => { rino.remove(); cruce = null; };
}

alAusentarse(2, cruzar, () => { if (cruce) cruce.playbackRate = 12; });
