// ============================================
// RPGMAKER — la ventana que pregunta si abrir el modo rpgmaker
// ============================================
//
// `rpgmaker` sale en la lista de modos (js/controles.js, MODOS) pero no es un
// color: es otra página, en otra pestaña. Por eso, a diferencia de sus vecinos,
// este archivo no se arranca solo ni va en index.js: lo llaman los dos sitios
// donde se elige un modo, la barra del lienzo (js/barra.js) y las páginas
// estáticas (js/ficha.js).
//
// Antes de abrirla pregunta con una ventana de mensaje como las de RPG Maker
// MZ: se abre a lo alto, el texto se escribe letra a letra y al acabar sale
// encima la de elegir, con su cursor que parpadea. El dibujo está en style.css
// (.mz), hecho a mano: aquí no hay ningún archivo de RPG Maker (el repo es público).
//
// Es un <dialog> modal: el velo, que lo de detrás no se toque y que quede por
// encima de todo lo pone el navegador.

import { MODOS, quieto } from "../controles.js";

const TEXTOS = {
  es: ["¿Quieres abrir el modo rpgmaker?", "Sí", "No"],
  ca: ["Vols obrir el mode rpgmaker?", "Sí", "No"],
  en: ["Do you want to open rpgmaker mode?", "Yes", "No"],
};
const ABRIRSE = 150;   // ms que tarda la ventana en abrirse (la animación, en style.css)
const LETRA = 25;      // ms por letra
// Las teclas que moverían la página de detrás: aquí no hacen nada.
const DESPLAZAN = ["ArrowLeft", "ArrowRight", "PageUp", "PageDown", "Home", "End"];

const crear = (etiqueta, clase, texto = "") => Object.assign(document.createElement(etiqueta), { className: clase, textContent: texto });

export function preguntarRpgmaker() {
  const [pregunta, ...respuestas] = TEXTOS[document.documentElement.lang] || TEXTOS.es;

  const caja = crear("dialog", "mz");
  caja.tabIndex = -1;   // con el foco mientras se escribe, que aún no hay nada que elegir
  caja.setAttribute("role", "dialog");
  caja.setAttribute("aria-modal", "true");
  caja.setAttribute("aria-label", pregunta);

  // Lo que falta por escribir ya ocupa su sitio, sin verse: así ninguna palabra
  // empieza en un renglón y salta al siguiente a medio escribir.
  const mensaje = crear("div", "mz-ventana mz-mensaje");
  const escrito = crear("span", ""), falta = crear("span", "mz-falta", pregunta);
  const texto = crear("div", "mz-texto");
  texto.setAttribute("aria-hidden", "true");   // ya lo dice la etiqueta de la ventana, y entero
  texto.append(escrito, falta);
  mensaje.append(texto);

  const eleccion = crear("div", "mz-ventana mz-eleccion");
  eleccion.hidden = true;
  const opciones = respuestas.map(r => Object.assign(crear("button", "mz-opcion", r), { type: "button" }));
  eleccion.append(...opciones);
  caja.append(eleccion, mensaje);

  // --- El texto ---
  let letras = 0, reloj = 0;
  const escribir = (hasta) => {
    letras = hasta;
    escrito.textContent = pregunta.slice(0, letras);
    falta.textContent = pregunta.slice(letras);
    if (letras < pregunta.length) return;
    clearInterval(reloj);
    eleccion.hidden = false;
    elegir(0);
  };
  const completar = () => { clearTimeout(espera); escribir(pregunta.length); };

  // --- La elección: el cursor va siempre con el foco ---
  let elegida = 0;
  const elegir = (i) => {
    elegida = (i + opciones.length) % opciones.length;
    opciones.forEach((o, k) => o.classList.toggle("elegida", k === elegida));
    opciones[elegida].focus({ preventScroll: true });
  };
  const confirmar = (i) => {
    if (i === 0) window.open(MODOS.rpgmaker.abre, "_blank", "noopener");
    caja.close();
  };
  opciones.forEach((o, i) => {
    o.addEventListener("click", () => confirmar(i));
    // Solo si el ratón se mueve de verdad: si la ventana sale debajo de él, quieto, se empieza en «Sí».
    o.addEventListener("pointermove", (e) => { if ((e.movementX || e.movementY) && i !== elegida) elegir(i); });
  });

  // Un clic en la ventana completa el texto; fuera, la cierra. El segundo de un
  // doble clic en la lista de modos cae ya en el velo: ese no cuenta.
  caja.addEventListener("click", (e) => {
    if (e.target === caja) { if (e.detail < 2) caja.close(); }
    else if (eleccion.hidden) completar();
  });
  caja.addEventListener("keydown", (e) => {
    e.stopPropagation();   // las flechas y Escape también son del lienzo (js/navigation.js)
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const tecla = e.key.toLowerCase();
    const paso = { arrowdown: 1, arrowup: -1, tab: e.shiftKey ? -1 : 1 }[tecla];
    const acepta = ["enter", " ", "z"].includes(tecla), cancela = ["escape", "x"].includes(tecla);
    if (!paso && !acepta && !cancela && !DESPLAZAN.includes(e.key)) return;
    e.preventDefault();
    if (cancela) return caja.close();
    // Mantenida no confirma: podría ser el mismo Enter con el que se eligió el modo.
    if (acepta && !e.repeat) return eleccion.hidden ? completar() : confirmar(elegida);
    if (paso && !eleccion.hidden) elegir(elegida + paso);
  });
  caja.addEventListener("wheel", (e) => { if (!e.ctrlKey) e.preventDefault(); }, { passive: false });   // con ctrl es el zoom del navegador

  // Se cierre como se cierre (también con el «atrás» de Android), se quita y el
  // foco vuelve a `modo(…)`. Se busca al volver: la barra se repinta entera y
  // el de antes puede no estar ya.
  caja.addEventListener("close", () => {
    clearTimeout(espera);
    clearInterval(reloj);
    caja.remove();
    [...document.querySelectorAll(".controles summary")].find(s => /^mod[oe]\(/.test(s.textContent))?.focus({ preventScroll: true });
  });

  document.querySelectorAll(".controles details[open]").forEach(d => { d.open = false; });
  document.body.append(caja);
  caja.showModal();
  caja.focus({ preventScroll: true });
  const espera = setTimeout(() => {
    if (quieto()) return completar();
    reloj = setInterval(() => escribir(letras + 1), LETRA);
  }, quieto() ? 0 : ABRIRSE);
}
