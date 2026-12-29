/* Catalogo de paineis/molduras do cartaz (modulo separado, consumido por render.js).
   Cada item: id estavel + rotulo exibido na UI. O desenho fica em render.js (drawPanelStyle). */
(function (global) {
  'use strict';

  var PANEL_CATALOG = [
    { id: 'classico', label: 'Clássico (sem borda extra)' },
    { id: 'editorial-classico', label: 'Editorial Clássico' },
    { id: 'faixa-superior', label: 'Faixa Superior Forte' },
    { id: 'borda-dupla-dourada', label: 'Borda Dupla Dourada' },
    { id: 'cartao-duplo', label: 'Cartão Duplo / Dividido' },
    { id: 'selo-lateral', label: 'Selo Lateral' },
    { id: 'moldura-minimalista', label: 'Moldura Minimalista' },
    { id: 'bloco-assinatura', label: 'Bloco Assinatura' },
    { id: 'cantoneira-geometrica', label: 'Cantoneira Geométrica' },
    { id: 'topo-arco-onda', label: 'Topo em Arco / Onda' },
    { id: 'moldura-poster-tag', label: 'Moldura Poster / Tag' },
    { id: 'editorial-borda', label: 'Editorial com Borda' }
  ];

  global.PANEL_CATALOG = PANEL_CATALOG;
  global.PANEL_STYLES = PANEL_CATALOG;
  if (typeof module !== 'undefined' && module.exports) module.exports = PANEL_CATALOG;
})(typeof window !== 'undefined' ? window : globalThis);
