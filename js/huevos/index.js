// ============================================
// HUEVOS DE PASCUA — cosas que pasan cuando no miras
// ============================================
//
// Uno por archivo y ninguno sabe de los demás: para quitar uno se borra su
// línea de aquí (y su archivo). Lo que comparten es ausencia.js (y, los que
// pegan, golpe.js). Se cargan aparte y después de la página (import() en
// main.js, ficha.js y archive-main.js): si esta carpeta fallase, la web sigue
// igual.
// Su CSS está en style.css, sección HUEVOS DE PASCUA.

import "./titulo.js";              // al irte a otra pestaña, el gato y el rinoceronte cruzan el título
import "./pegatinas-sueltas.js";   // 1 espera: las pegatinas se sueltan y se pelean con el texto
import "./buscaminas-solo.js";     // 1 espera: el gato y el rinoceronte juegan al buscaminas
import "./buscaminas-boom.js";     // perder al buscaminas explota (juegue quien juegue)
import "./rinoceronte.js";         // 2 esperas: un rinoceronte que embiste y un gato que acecha (menos en el buscaminas)
import "./empujar-palabras.js";   // lo que pasea aparta las palabras del texto
import "./empujar-capturas.js";   // y lo que no es texto: las webs de la fila, el nombre y la frase que pasan por la portada
import "./modos-solos.js";         // si le dan a `modo(…)`, la página cambia de modo
import "./modo-secreto.js";        // ganar al buscaminas abre un modo de color
