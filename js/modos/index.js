// ============================================
// MODOS — lo suyo de cada modo de color
// ============================================
//
// Cada modo (js/controles.js, MODOS) tiene una cosa propia que lo explica
// (manu, 2 dic 2026). La que necesita JavaScript va aquí, una por archivo y
// ninguna sabe de las demás: se arranca sola al importarla, actúa solo con su
// `data-tinte` y lo deshace al salir del modo. Para quitar una se borra su
// línea de aquí (y su archivo). Las cargan main.js, ficha.js y archive-main.js. El color y el
// dibujo de cada modo están en style.css, sección MODOS DE COLOR.
//
// Sin archivo: claro y oscuro (no llevan nada), contraste (lo suyo es que se
// lee: todo por encima de 7:1) y calma (lo suyo es que todo va más tranquilo;
// lo hacen style.css, js/pegatinas.js y js/huevos/ausencia.js). rpgmaker.js
// está en esta carpeta pero no aquí: no es un color, y lo llama quien pinta la
// lista (js/barra.js y js/ficha.js) cuando se elige.

import "./html.js";         // html: cada cosa en su caja, con sus etiquetas
import "./cielo.js";        // cielo: la luz por donde está el sol y el día que pasa al elegirlo
import "./ebook.js";        // ebook: el parpadeo de tinta electrónica al pasar de página
import "./buscaminas.js";   // buscaminas (el secreto): las letras, con los colores del 1, el 2 y el 3
