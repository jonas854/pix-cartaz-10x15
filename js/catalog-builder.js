/* Catalogo parametrico: 50 variacoes nomeadas por nicho (deterministico por seed).
   Combina paleta (presets.js) + painel (layouts-base.js) + QR (qr-frames.js) +
   cabecalho e posicao do pack (header-styles.js) + pack (manifest).
   As palavras-semente vem de ./data/niches/<nicho>.json via loadNicheData(), com
   fallback embutido em window.CATALOG_SEEDS (js/catalog-seeds.js) quando o fetch
   falha (ex.: file://). Nada aqui conhece chave Pix/dados de cliente. */
(function (global) {
  'use strict';

  var FOLDERS = { assistencia: 'assistencia-tecnica' };
  function folderFor(nicheId) { return FOLDERS[nicheId] || nicheId; }

  function normalizeText(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  function seedWords(nicheId, opts) {
    if (opts && opts.palavras && opts.palavras.length) return opts.palavras;
    if (global.CATALOG_SEEDS && global.CATALOG_SEEDS[nicheId]) return global.CATALOG_SEEDS[nicheId];
    return ['Composição'];
  }

  /* opts: { palettes, panels, qrModels, headers?, packModes?, palavras?, packVariantForTheme? } */
  function build(nicheId, opts) {
    opts = opts || {};
    var palettes = opts.palettes || [];
    var panels = opts.panels || [{ id: 'classico', label: 'Clássico' }];
    var qrs = opts.qrModels || [{ id: 'classico', label: 'Clássico com Margem' }];
    var headers = opts.headers || [{ id: 'classico-alinhado', label: 'Clássico Alinhado' }];
    var packModes = opts.packModes || [{ id: 'completo', label: 'Completo' }];
    var palavras = seedWords(nicheId, opts);
    var out = [];
    for (var i = 0; i < 50; i++) {
      var palette = palettes[i % palettes.length] || { id: '', label: '', bg: '#FFFFFF' };
      var panel = panels[i % panels.length];
      var qr = qrs[(i * 7) % qrs.length];
      var header = headers[(i * 5 + Math.floor(i / headers.length)) % headers.length];
      var packMode = packModes[(i * 3 + Math.floor(i / headers.length)) % packModes.length];
      var palavra = palavras[(i * 3) % palavras.length];
      out.push({
        id: nicheId + '-v' + String(i + 1).padStart(2, '0'),
        indice: i + 1,
        nome: palavra + ' · ' + panel.label,
        nicheId: nicheId,
        paletteId: palette.id,
        paletteLabel: palette.label,
        panelId: panel.id,
        panelLabel: panel.label,
        headerId: header.id,
        headerLabel: header.label,
        qrModelId: qr.id,
        qrLabel: qr.label,
        packModeId: packMode.id,
        packModeLabel: packMode.label,
        packVariant: (opts.packVariantForTheme ? opts.packVariantForTheme(palette) : 'principal'),
        seed: 1000 + i * 37
      });
    }
    return out;
  }

  function filterVariations(list, query) {
    var q = normalizeText(query).trim();
    if (!q) return list.slice();
    return list.filter(function (v) {
      var hay = normalizeText(v.nome + ' ' + v.paletteLabel + ' ' + v.panelLabel + ' ' +
        (v.headerLabel || '') + ' ' + v.qrLabel + ' ' + (v.packModeLabel || '') + ' ' + v.id);
      return hay.indexOf(q) !== -1;
    });
  }

  var dataCache = {};
  /* Tenta ./data/niches/<pasta>.json; em caso de falha (file://), devolve as sementes embutidas. */
  function loadNicheData(nicheId) {
    if (dataCache[nicheId]) return Promise.resolve(dataCache[nicheId]);
    var folder = folderFor(nicheId);
    var embedded = { id: nicheId, pastaPack: folder, palavras: seedWords(nicheId, null) };
    if (typeof fetch !== 'function') { dataCache[nicheId] = embedded; return Promise.resolve(embedded); }
    return Promise.resolve()
      .then(function () { return fetch('./data/niches/' + folder + '.json'); })
      .then(function (resp) {
        if (!resp || !resp.ok) throw new Error('data nao acessivel');
        return resp.json();
      })
      .then(function (doc) {
        if (!doc || !doc.palavras || !doc.palavras.length) throw new Error('data invalido');
        dataCache[nicheId] = doc;
        return doc;
      })
      .catch(function () {
        dataCache[nicheId] = embedded;
        return embedded;
      });
  }

  global.CatalogBuilder = {
    build: build,
    filter: filterVariations,
    loadNicheData: loadNicheData,
    folderFor: folderFor,
    normalizeText: normalizeText
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.CatalogBuilder;
})(typeof window !== 'undefined' ? window : globalThis);
