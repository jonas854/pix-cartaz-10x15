/* Catalogo de estilos de apresentacao do QR Code (modulo separado, consumido por render.js).
   Todos desenham a moldura FORA da quiet zone; os modulos sao sempre pretos e quadrados. */
(function (global) {
  'use strict';

  var QR_CATALOG = [
    { id: 'classico', label: 'Clássico com Margem' },
    { id: 'cantos-selo', label: 'Cantos Arredondados + Selo' },
    { id: 'moldura-dupla', label: 'Moldura Dupla / Editorial' },
    { id: 'card-flutuante', label: 'Card Flutuante com Sombra' },
    { id: 'faixa-lateral', label: 'Faixa Lateral / Assinatura' },
    { id: 'borda-fina', label: 'Borda Fina' },
    { id: 'faixa-assimetrica', label: 'Faixa Assimétrica' },
    { id: 'editorial-suave', label: 'Editorial Suave' },
    { id: 'selo-canto', label: 'Card com Selo no Canto' },
    { id: 'cantos-marcados', label: 'Cantos Marcados' },
    { id: 'card-branco-limpo', label: 'Card Branco Limpo' },
    { id: 'borda-dupla', label: 'Borda Dupla' },
    { id: 'badge-topo', label: 'Badge no Topo' },
    { id: 'moldura-suave', label: 'Moldura Suave' },
    { id: 'cantos-finos', label: 'Cantos Finos (sem card)' },
    { id: 'selo-redondo', label: 'Selo Redondo no Rodapé' },
    { id: 'faixa-inferior', label: 'Faixa Inferior Assinatura' }
  ];

  global.QR_CATALOG = QR_CATALOG;
  global.QR_MODELS = QR_CATALOG;
  if (typeof module !== 'undefined' && module.exports) module.exports = QR_CATALOG;
})(typeof window !== 'undefined' ? window : globalThis);
