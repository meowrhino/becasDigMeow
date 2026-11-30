// HUEVO — la portada se duerme.
// La fila de webs se para, la página se oscurece poco a poco y salen unas «z».
// Al volver, despierta. Solo en la portada.

import { alAusentarse } from "./ausencia.js";

let velo = null;

function dormir() {
  const fila = document.querySelector(".celda.welcome.activa .welcome-proyectos");
  if (!fila || velo) return;
  fila.dataset.quieta = "1";   // js/fila.js: ni avanza ni suenan sus vídeos
  velo = document.createElement("div");
  velo.className = "huevo-siesta";
  velo.setAttribute("aria-hidden", "true");
  velo.innerHTML = "<i>z</i><i>z</i><i>z</i>";
  document.body.append(velo);
  velo.offsetWidth;            // que el fundido salga desde transparente
  velo.classList.add("dormida");
}

function despertar() {
  if (!velo) return;
  document.querySelectorAll(".welcome-proyectos[data-quieta]").forEach(fila => delete fila.dataset.quieta);
  const viejo = velo;
  velo = null;
  viejo.classList.remove("dormida");
  setTimeout(() => viejo.remove(), 600);   // lo que dura el fundido de vuelta (style.css)
}

alAusentarse(3, dormir, despertar);
