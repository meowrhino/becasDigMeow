// HUEVO — la pestaña te llama cuando te vas a otra.
// «miau?» al esconderla y, si tardas, «¿sigues ahí?». Al volver, su título.

import { UNIDAD } from "./ausencia.js";

const FRASES = {
  es: ["miau?", "¿sigues ahí?"],
  en: ["meow?", "still there?"],
  ca: ["meu?", "encara hi ets?"],
};

let suyo = null;   // el título de verdad, mientras está puesto el del huevo
let reloj = 0;

document.addEventListener("visibilitychange", () => {
  clearTimeout(reloj);
  if (document.hidden) {
    const [primera, segunda] = FRASES[document.documentElement.lang] || FRASES.es;
    suyo ??= document.title;
    document.title = primera;
    reloj = setTimeout(() => { document.title = segunda; }, UNIDAD);
  } else if (suyo !== null) {
    document.title = suyo;
    suyo = null;
  }
});
