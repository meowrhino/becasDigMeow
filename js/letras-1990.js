// ============================================
// 1990 — los títulos grandes, letra a letra
// ============================================
//
// En el modo secreto (style.css, MODOS DE COLOR) cada letra de los títulos
// grandes lleva uno de los colores del 1, el 2 y el 3 del buscaminas, al azar
// con el reparto de un tablero fácil (8×8, 8 minas: 68 % de unos, 27 % de
// doses, 6 % de treses). Solo en grande: el título de la página y el
// «meowrhino studio» que pasa por la portada. En letra pequeña el verde y el
// rojo no se leen sobre el gris, y ahí manda el CSS (manu, 1 dic 2026).
//
// El CSS no sabe colorear por letra: aquí se parte el texto en un <span> por
// letra. Se arranca solo al importarlo (main.js y ficha.js) y deshace lo hecho
// al salir del modo. Sin imports.

const raiz = document.documentElement;
const SITIOS = ".about-pregunta, body > .welcome-content .welcome-title .marquee-pista > span";
const color = () => { const r = Math.random(); return r < 0.68 ? "#0000ff" : r < 0.94 ? "#008000" : "#ff0000"; };

function partir(el) {
  const texto = el.textContent;
  // En el marquee las copias van iguales de dos en dos: la pista corre justo
  // la mitad (js/pages.js) y con colores distintos el bucle daría un salto.
  const gemela = el.parentElement.classList.contains("marquee-pista") ? el.previousElementSibling?.previousElementSibling : null;
  el.dataset.letras = texto;
  el.textContent = "";
  [...texto].forEach((letra, i) => {
    const s = document.createElement("span");
    s.textContent = letra;
    s.setAttribute("aria-hidden", "true");
    s.style.color = gemela?.children[i]?.style.color || color();
    el.append(s);
  });
  // Un lector de pantalla sigue leyendo la palabra entera, no letra a letra:
  // el nombre va en el título o en el enlace que la lleva.
  const dueño = el.closest("a, h1, h2, h3");
  if (dueño && !el.closest("[aria-hidden='true']") && !dueño.hasAttribute("aria-label")) {
    dueño.setAttribute("aria-label", texto);
    dueño.dataset.letrasNombre = "1";
  }
}

function juntar(el) {
  el.textContent = el.dataset.letras;
  delete el.dataset.letras;
  const dueño = el.closest("[data-letras-nombre]");
  if (dueño) { dueño.removeAttribute("aria-label"); delete dueño.dataset.letrasNombre; }
}

function repasar() {
  const en1990 = raiz.dataset.tinte === "noventa";
  document.querySelectorAll(SITIOS).forEach(el => {
    // Sin hijos: recién pintado, o repintado con texto nuevo (otro idioma).
    if (en1990 && !el.firstElementChild && el.textContent.trim()) partir(el);
    else if (!en1990 && el.dataset.letras) juntar(el);
  });
}

// Al cambiar de modo y cada vez que el lienzo pinta algo (otra página, otro
// idioma). Lo que hace `repasar` vuelve a avisar, pero la segunda pasada ya no
// toca nada.
let pendiente = 0;
const avisar = () => { pendiente ||= requestAnimationFrame(() => { pendiente = 0; repasar(); }); };
new MutationObserver(avisar).observe(raiz, { attributes: true, attributeFilter: ["data-tinte"], childList: true, subtree: true });
repasar();
