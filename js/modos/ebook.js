// ============================================
// EBOOK — el parpadeo de tinta electrónica
// ============================================
//
// En el modo ebook (style.css, MODOS DE COLOR) la pantalla se refresca como la
// de un lector: al pasar de página y al entrar en el modo se invierte un
// instante, a golpes (manu, 2 dic 2026, viendo el vídeo de prueba; un
// «leído(34%)» en los controles se probó y se quedó fuera). El dibujo es de
// style.css (.ebook-parpadeo). Quien pide menos movimiento no lo ve.
// Se arranca solo al importarlo (index.js). Sin imports.

const raiz = document.documentElement;
const quieto = matchMedia("(prefers-reduced-motion: reduce)");
const enEbook = () => raiz.dataset.tinte === "ebook";

function parpadear() {
  // Dos a la vez se anularían (invertir dos veces es no invertir).
  if (!enEbook() || quieto.matches || document.querySelector(".ebook-parpadeo")) return;
  const tinta = document.createElement("div");
  tinta.className = "ebook-parpadeo";
  tinta.setAttribute("aria-hidden", "true");
  tinta.onanimationend = () => tinta.remove();
  document.body.append(tinta);
}

// Al pasar de página en el lienzo (avisa js/navigation.js). En una ficha cada
// página es una carga, y de eso se ocupa la última línea.
document.addEventListener("vista:cambia", parpadear);

// Al entrar en el modo; si hay fundido (js/controles.js, fundirModo), cuando acaba.
let era = enEbook(), toca = false;
new MutationObserver(() => {
  const es = enEbook();
  toca = es && (toca || !era);
  era = es;
  if (toca && !raiz.classList.contains("fundiendo-modo")) { toca = false; parpadear(); }
}).observe(raiz, { attributes: true, attributeFilter: ["data-tinte", "class"] });

parpadear();   // al cargar: hoja nueva
