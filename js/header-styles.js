/* Catalogo de cabecalhos/titulos e posicoes do pack decorativo (consumido por render.js e app.js).
   Cada cabecalho tem desenho proprio em render.js (drawHeader). Os modos de pack permitem
   ligar/desligar cantos, divisoria e restante sem amarrar todos os enfeites ao mesmo tempo. */
(function (global) {
  'use strict';

  var HEADER_CATALOG = [
    { id: 'classico-alinhado', label: 'Clássico Alinhado' },
    { id: 'faixa-banner', label: 'Faixa / Banner Superior' },
    { id: 'selo-badge', label: 'Selo / Badge Central' },
    { id: 'lateral-assimetrico', label: 'Lateral / Assimétrico' },
    { id: 'minimalista-tipografico', label: 'Minimalista Tipográfico' },
    { id: 'editorial-duas-linhas', label: 'Editorial / Duas Linhas' }
  ];

  var PACK_MODE_CATALOG = [
    { id: 'nenhum', label: 'Nenhum' },
    { id: 'cantos', label: 'Só cantos' },
    { id: 'divisoria', label: 'Só divisória' },
    { id: 'completo', label: 'Completo' }
  ];

  global.HEADER_CATALOG = HEADER_CATALOG;
  global.HEADER_STYLES = HEADER_CATALOG;
  global.PACK_MODE_CATALOG = PACK_MODE_CATALOG;
  global.PACK_MODES = PACK_MODE_CATALOG;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { HEADER_CATALOG: HEADER_CATALOG, PACK_MODE_CATALOG: PACK_MODE_CATALOG };
  }
})(typeof window !== 'undefined' ? window : globalThis);
