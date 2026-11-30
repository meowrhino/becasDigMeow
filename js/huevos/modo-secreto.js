// HUEVO — ganar al buscaminas desbloquea un modo de color.
// El modo está con los demás (js/controles.js y style.css); aquí solo se abre
// el candado y se avisa. Una partida que jugó la máquina no cuenta.

import { MODO_SECRETO, NOMBRES_MODO, hayModoSecreto, desbloquearModoSecreto } from "../controles.js";

const AVISO = { es: "nuevo modo:", en: "new mode:", ca: "nou mode:" };
const DURA = 20000;   // ms que se queda el aviso

document.addEventListener("buscaminas:fin", (e) => {
  if (!e.detail.gano || !e.detail.humano || hayModoSecreto()) return;
  desbloquearModoSecreto();
  document.dispatchEvent(new CustomEvent("modos:cambian"));   // la barra vuelve a pintar su lista

  const lang = document.documentElement.lang;
  const nombre = (NOMBRES_MODO[lang === "ca" ? "cat" : lang] || NOMBRES_MODO.es)[MODO_SECRETO];
  const aviso = document.createElement("button");
  aviso.type = "button";
  aviso.className = "menu-btn huevo-aviso";
  aviso.textContent = `${AVISO[lang] || AVISO.es} ${nombre}`;
  aviso.addEventListener("click", () => {
    aviso.remove();
    document.dispatchEvent(new CustomEvent("modos:cambian", { detail: { modo: MODO_SECRETO } }));   // y que lo ponga
  });
  document.body.append(aviso);
  setTimeout(() => aviso.remove(), DURA);
});
