// ============================================
// VIGILAR — repasar la página mientras dura un modo
// ============================================
//
// html.js y buscaminas.js tocan la página cada vez que el lienzo pinta algo,
// pero solo en su modo: fuera, mirar cada cambio del documento entero era
// trabajo tirado (un rAF y un querySelectorAll de todo por cada cambio). El
// `data-tinte` se mira siempre; el documento, solo mientras se está en el modo.

const raiz = document.documentElement;

/**
 * Llama a `repasar` al entrar en el modo `tinte`, a cada cambio de la página
 * mientras dura (todos los de un fotograma, en una sola pasada) y una última
 * vez al salir, para que limpie. Lo que hace `repasar` vuelve a avisar, pero la
 * segunda pasada ya no toca nada.
 */
export function vigilar(tinte, repasar) {
  let pendiente = 0, dentro = false;
  const avisar = () => { pendiente ||= requestAnimationFrame(() => { pendiente = 0; repasar(); }); };
  const pagina = new MutationObserver(avisar);
  const mirar = () => {
    if ((raiz.dataset.tinte === tinte) === dentro) return;
    dentro = !dentro;
    if (dentro) pagina.observe(raiz, { childList: true, subtree: true });
    else pagina.disconnect();
    avisar();
  };
  new MutationObserver(mirar).observe(raiz, { attributes: true, attributeFilter: ["data-tinte"] });
  if (raiz.dataset.tinte === tinte) { dentro = true; pagina.observe(raiz, { childList: true, subtree: true }); }
  repasar();
}
