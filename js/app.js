/* Estado apenas em memoria (nada e persistido no navegador), validacao, previa e download. */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var els = {
    form: $('pix-form'), keyType: $('key-type'), keyValue: $('key-value'),
    holderName: $('holder-name'), bank: $('bank'), niche: $('niche'), variant: $('variant'),
    variantNote: $('variant-note'), variantShuffle: $('variant-shuffle'),
    customColors: $('custom-colors'),
    customBg: $('custom-bg'), customBg2: $('custom-bg2'), customAccent: $('custom-accent'),
    customInk: $('custom-ink'), customPill: $('custom-pill'), qrModel: $('qr-model'),
    panelStyle: $('panel-style'), headerStyle: $('header-style'), packMode: $('pack-mode'),
    catalogSearch: $('catalog-search'), catalogList: $('catalog-list'), catalogCount: $('catalog-count'),
    packEnabled: $('pack-enabled'),
    city: $('city'), amount: $('amount'), payload: $('payload'), payloadField: $('payload-field'),
    copyBtn: $('copy-payload'), copyStatus: $('copy-status'),
    downloadBtn: $('download-png'), status: $('form-status'), clearBtn: $('clear-all'),
    uploadField: $('upload-field'), uploadInput: $('qr-upload'),
    uploadPreview: $('upload-preview'), uploadThumb: $('upload-thumb'), uploadRemove: $('upload-remove'),
    canvas: $('poster')
  };
  var errorEls = { key: $('key-error'), name: $('name-error'), bank: $('bank-error'), amount: $('amount-error') };

  var state = {
    qrMode: 'emv',
    payload: '', displayKey: '', amount: '', amountLabel: '',
    merchantName: '', merchantCity: 'TEODORO SAMPAIO',
    uploadImage: null, uploadUrl: '',
    randomVariantId: '',
    catalogPalavras: {},
    packImages: {}, packKey: '', packToken: 0
  };
  var renderQueued = false;
  var ctx = els.canvas.getContext('2d');

  function setError(field, message, input) {
    var el = errorEls[field];
    if (el) { el.textContent = message || ''; el.hidden = !message; }
    if (input) input.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  function populateNiches(selectedId) {
    els.niche.innerHTML = '';
    PRESETS.list.forEach(function (niche) {
      var opt = document.createElement('option');
      opt.value = niche.id; opt.textContent = niche.label;
      els.niche.appendChild(opt);
    });
    els.niche.value = selectedId || 'trancista';
    populateVariants(els.niche.value);
  }

  function palettesOf(nicheId) {
    var niche = PRESETS.findNiche(nicheId);
    return niche.palettes || niche.variants;
  }

  function populateVariants(nicheId, selectedId) {
    var palettes = palettesOf(nicheId);
    els.variant.innerHTML = '';
    function addOpt(value, label) {
      var opt = document.createElement('option');
      opt.value = value; opt.textContent = label;
      els.variant.appendChild(opt);
    }
    addOpt('__random', 'Aleatória dentro do nicho');
    palettes.forEach(function (palette) { addOpt(palette.id, palette.label); });
    addOpt('__custom', 'Customizada…');
    els.variant.value = selectedId || palettes[0].id;
    syncVariantUI();
  }

  function rollRandom() {
    var palettes = palettesOf(els.niche.value);
    var pick = null;
    for (var tries = 0; tries < 12; tries++) {
      var cand = palettes[Math.floor(Math.random() * palettes.length)];
      if (!state.randomVariantId || cand.id !== state.randomVariantId || palettes.length === 1) { pick = cand; break; }
    }
    state.randomVariantId = (pick || palettes[0]).id;
  }

  function resolvedPaletteId() {
    if (els.variant.value === '__random') {
      if (!state.randomVariantId) rollRandom();
      return state.randomVariantId;
    }
    return els.variant.value;
  }

  function syncVariantUI() {
    var mode = els.variant.value;
    var isRandom = mode === '__random';
    var isCustom = mode === '__custom';
    els.customColors.hidden = !isCustom;
    els.variantShuffle.hidden = false; /* "Sortear composicao" fica sempre visivel */
    if (isRandom) {
      var label = PRESETS.findPalette(els.niche.value, resolvedPaletteId()).label;
      els.variantNote.textContent = 'Sorteada dentro de ' + PRESETS.findNiche(els.niche.value).label + ': ' + label + '.';
    } else if (isCustom) {
      els.variantNote.textContent = 'Você escolhe as cores; o ornamento segue o tema.';
    } else {
      els.variantNote.textContent = '';
    }
  }

  function initCustomFromCurrent() {
    var theme = PRESETS.findPalette(els.niche.value, resolvedPaletteId());
    els.customBg.value = theme.bg;
    els.customBg2.value = theme.bg2;
    els.customAccent.value = theme.accent;
    els.customInk.value = theme.ink;
    els.customPill.value = theme.pillBg;
  }

  function currentTheme() {
    if (els.variant.value === '__custom') {
      return PRESETS.buildCustomTheme(els.niche.value, {
        bg: els.customBg.value, bg2: els.customBg2.value,
        accent: els.customAccent.value, ink: els.customInk.value,
        pillBg: els.customPill.value
      });
    }
    return PRESETS.findPalette(els.niche.value, resolvedPaletteId());
  }

  function populateQrModels(selectedId) {
    var models = (window.Render && Render.QR_MODELS) || [
      { id: 'classico', label: 'Clássico com Margem' }
    ];
    els.qrModel.innerHTML = '';
    models.forEach(function (model) {
      var opt = document.createElement('option');
      opt.value = model.id; opt.textContent = model.label;
      els.qrModel.appendChild(opt);
    });
    els.qrModel.value = selectedId || 'classico';
  }

  function populatePanelStyles(selectedId) {
    var styles = (window.Render && Render.PANEL_STYLES) || [
      { id: 'classico', label: 'Clássico (sem borda extra)' }
    ];
    els.panelStyle.innerHTML = '';
    styles.forEach(function (style) {
      var opt = document.createElement('option');
      opt.value = style.id; opt.textContent = style.label;
      els.panelStyle.appendChild(opt);
    });
    els.panelStyle.value = selectedId || 'classico';
  }

  function populateHeaderStyles(selectedId) {
    var headers = (window.Render && Render.HEADER_STYLES) || [
      { id: 'classico-alinhado', label: 'Clássico Alinhado' }
    ];
    els.headerStyle.innerHTML = '';
    headers.forEach(function (style) {
      var opt = document.createElement('option');
      opt.value = style.id; opt.textContent = style.label;
      els.headerStyle.appendChild(opt);
    });
    els.headerStyle.value = selectedId || 'classico-alinhado';
  }

  function populatePackModes(selectedId) {
    var modes = (window.Render && Render.PACK_MODES) || [
      { id: 'completo', label: 'Completo' }
    ];
    els.packMode.innerHTML = '';
    modes.forEach(function (mode) {
      var opt = document.createElement('option');
      opt.value = mode.id; opt.textContent = mode.label;
      els.packMode.appendChild(opt);
    });
    els.packMode.value = selectedId || 'completo';
  }

  function posterState() {
    var niche = PRESETS.findNiche(els.niche.value);
    return {
      theme: currentTheme(),
      nicheLabel: niche.label,
      tagline: niche.tagline,
      displayKey: state.displayKey,
      holderName: state.merchantName || els.holderName.value.trim(),
      bank: els.bank.value.trim(),
      amountLabel: state.amountLabel,
      qrMode: state.qrMode,
      qrModel: els.qrModel.value,
      panelStyle: els.panelStyle.value,
      headerStyle: els.headerStyle.value,
      packMode: els.packMode.value,
      payload: state.payload,
      uploadImage: state.uploadImage,
      packImages: state.packImages
    };
  }

  /* Packs coloridos locais via manifest.json (render.js: loadPackManifest,
     com fallback embutido manifest.js quando o fetch falha, ex.: file://).
     A variante (principal/alternativa) segue a luminancia do fundo do tema.
     Falha ao carregar uma imagem = camada ausente (fallback em Canvas). */
  function loadPackImage(src) {
    return new Promise(function (resolve) {
      function attempt(useCors, retried) {
        var img = new Image();
        if (useCors) img.crossOrigin = 'anonymous';
        img.onload = function () { resolve(img); };
        img.onerror = function () {
          if (useCors && !retried) attempt(false, true);
          else resolve(null);
        };
        img.src = src;
      }
      attempt(true, false);
    });
  }

  function loadNichePack() {
    if (!els.packEnabled.checked) {
      state.packToken += 1;
      state.packKey = 'off';
      state.packImages = {};
      queueRefresh(false);
      return;
    }
    var nicheId = els.niche.value;
    var variant = PRESETS.packVariantForTheme(currentTheme());
    var key = nicheId + '|' + variant;
    if (state.packKey === key) return;
    state.packKey = key;
    state.packToken += 1;
    var token = state.packToken;
    state.packImages = {};
    Render.loadPackManifest().then(function (manifest) {
      if (token !== state.packToken) return;
      var entries = Render.pickPackEntries(manifest, nicheId, variant);
      entries.forEach(function (entry) {
        var src = entry.arquivo;
        if (src.charAt(0) !== '.' && src.charAt(0) !== '/') src = './' + src;
        loadPackImage(src).then(function (img) {
          if (token !== state.packToken || !img) return;
          state.packImages[entry.tipo] = img;
          queueRefresh(false);
        });
      });
    });
  }

  function hasQr() {
    return state.qrMode === 'upload' ? !!state.uploadImage : !!state.payload;
  }

  function collectErrors(built) {
    var errors = {};
    if (built.errors.key) errors.key = built.errors.key;
    if (built.errors.name) errors.name = built.errors.name;
    if (built.errors.amount) errors.amount = built.errors.amount;
    if (!els.bank.value.trim()) errors.bank = 'Informe o banco / instituição financeira.';
    return errors;
  }

  function refresh(showErrors) {
    var errors = {};
    state.payload = ''; state.displayKey = ''; state.amountLabel = ''; state.amount = '';
    state.merchantName = ''; state.merchantCity = '';

    if (state.qrMode === 'emv' && els.keyValue.value.trim()) {
      var built = PixEMV.buildPayload({
        keyType: els.keyType.value,
        keyRaw: els.keyValue.value,
        name: els.holderName.value,
        city: els.city.value,
        amountRaw: els.amount.value
      });
      state.payload = built.ok ? built.payload : '';
      state.displayKey = built.displayKey || els.keyValue.value.trim();
      state.amount = built.amount;
      state.merchantName = els.holderName.value.trim();
      state.merchantCity = built.merchantCity;
      if (built.amount) {
        state.amountLabel = 'R$ ' + Number(built.amount).toFixed(2).replace('.', ',');
      }
      errors = collectErrors(built);
    } else if (state.qrMode === 'emv') {
      state.displayKey = '';
      state.merchantName = els.holderName.value.trim();
      state.merchantCity = PixEMV.normalizeEmvText(els.city.value || 'TEODORO SAMPAIO', 15);
      if (els.holderName.value.trim() && els.bank.value.trim() && els.amount.value.trim()) {
        errors.amount = PixEMV.parseAmount(els.amount.value).ok ? '' : PixEMV.parseAmount(els.amount.value).error;
        if (!errors.amount) delete errors.amount;
      }
    } else {
      /* upload: a chave digitada ainda aparece como texto legivel no rodape */
      state.displayKey = els.keyValue.value.trim();
      state.merchantName = els.holderName.value.trim();
      state.merchantCity = PixEMV.normalizeEmvText(els.city.value || 'TEODORO SAMPAIO', 15);
      var amt = PixEMV.parseAmount(els.amount.value);
      if (!amt.ok) errors.amount = amt.error;
      else if (amt.amount) state.amountLabel = 'R$ ' + amt.amount.replace('.', ',');
      if (!els.bank.value.trim()) errors.bank = 'Informe o banco / instituição financeira.';
    }

    if (showErrors) {
      setError('key', errors.key, els.keyValue);
      setError('name', errors.name, els.holderName);
      setError('bank', errors.bank, els.bank);
      setError('amount', errors.amount, els.amount);
    }

    els.payload.value = state.qrMode === 'upload'
      ? 'Modo imagem: nenhum código Pix Copia e Cola é gerado. O QR enviado é usado no cartaz.'
      : (state.payload || '');
    els.copyBtn.disabled = state.qrMode !== 'emv' || !state.payload;
    els.downloadBtn.disabled = !hasQr() || !els.bank.value.trim();

    if (state.qrMode === 'upload' && !state.uploadImage) {
      setStatus('Envie uma imagem de QR Code para liberar o download.', 'warn');
    } else if (!hasQr()) {
      setStatus(showErrors && Object.keys(errors).length
        ? 'Corrija os campos destacados para gerar o QR Code.'
        : 'Preencha nome, banco e uma chave Pix válida para gerar o QR Code.', 'warn');
    } else if (!els.bank.value.trim()) {
      setStatus('QR Code pronto. Informe o banco para liberar o download.', 'warn');
    } else {
      setStatus('Pronto: prévia em 1181×1772. Baixe o PNG para imprimir em 10×15 cm.', 'ok');
    }

    draw();
    return errors;
  }

  function setStatus(text, kind) {
    els.status.textContent = text;
    els.status.className = 'status ' + (kind || '');
  }

  function draw() {
    try {
      Render.drawPoster(ctx, posterState());
    } catch (err) {
      setStatus('Erro ao desenhar o cartaz: ' + err.message, 'warn');
    }
  }

  function queueRefresh(showErrors) {
    if (renderQueued) return;
    renderQueued = true;
    requestAnimationFrame(function () {
      renderQueued = false;
      refresh(!!showErrors);
    });
  }

  function formatAmountLabel() {
    var amt = PixEMV.parseAmount(els.amount.value);
    if (amt.ok && amt.amount) {
      state.amountLabel = 'R$ ' + amt.amount.replace('.', ',');
    }
  }

  /* --- eventos --- */
  els.keyType.addEventListener('change', function () {
    els.keyValue.value = PixEMV.maskKey(els.keyType.value, els.keyValue.value);
    queueRefresh(true);
  });

  els.keyValue.addEventListener('input', function () {
    var masked = PixEMV.maskKey(els.keyType.value, els.keyValue.value);
    if (masked !== els.keyValue.value) els.keyValue.value = masked;
    queueRefresh(false);
  });

  [els.holderName, els.bank, els.city].forEach(function (input) {
    input.addEventListener('input', function () { queueRefresh(false); });
    input.addEventListener('blur', function () { queueRefresh(true); });
  });
  els.amount.addEventListener('input', function () { formatAmountLabel(); queueRefresh(false); });
  els.amount.addEventListener('blur', function () { queueRefresh(true); });

  els.niche.addEventListener('change', function () {
    state.randomVariantId = '';
    populateVariants(els.niche.value);
    loadNichePack(els.niche.value);
    renderCatalogList();
    loadCatalogDataFor(els.niche.value);
    queueRefresh(false);
  });
  els.variant.addEventListener('change', function () {
    if (els.variant.value === '__random') { state.randomVariantId = ''; rollRandom(); }
    if (els.variant.value === '__custom') initCustomFromCurrent();
    syncVariantUI();
    /* Sortear/trocar a paleta tambem troca a variante colorida do pack. */
    loadNichePack();
    queueRefresh(false);
  });
  /* Catalogo parametrico (50 variacoes/nicho): js/catalog-builder.js + ./data/niches/*.json */
  function catalogForNiche(nicheId) {
    if (!window.CatalogBuilder || !window.Render) return [];
    return CatalogBuilder.build(nicheId, {
      palettes: palettesOf(nicheId),
      panels: Render.PANEL_STYLES,
      qrModels: Render.QR_MODELS,
      headers: Render.HEADER_STYLES,
      packModes: Render.PACK_MODES,
      palavras: state.catalogPalavras[nicheId],
      packVariantForTheme: PRESETS.packVariantForTheme
    });
  }

  function applyVariation(v) {
    if (v.nicheId !== els.niche.value) {
      els.niche.value = v.nicheId;
      populateVariants(v.nicheId, v.paletteId);
    } else {
      els.variant.value = v.paletteId;
    }
    state.randomVariantId = '';
    els.panelStyle.value = v.panelId;
    els.qrModel.value = v.qrModelId;
    if (v.headerId) els.headerStyle.value = v.headerId;
    if (v.packModeId) els.packMode.value = v.packModeId;
    syncVariantUI();
    loadNichePack();
    queueRefresh(false);
  }

  function renderCatalogList() {
    if (!els.catalogList || !window.CatalogBuilder) return;
    var nicheId = els.niche.value;
    var variations = catalogForNiche(nicheId);
    var filtered = CatalogBuilder.filter(variations, els.catalogSearch.value);
    var nicheLabel = PRESETS.findNiche(nicheId).label;
    els.catalogCount.textContent = filtered.length + ' de ' + variations.length + ' variações em ' + nicheLabel;
    els.catalogList.innerHTML = '';
    if (!filtered.length) {
      var empty = document.createElement('p');
      empty.className = 'catalog-empty';
      empty.textContent = 'Nenhuma variação encontrada para essa busca.';
      els.catalogList.appendChild(empty);
      return;
    }
    filtered.forEach(function (v) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'catalog-item';
      btn.textContent = v.nome;
      var small = document.createElement('small');
      small.textContent = v.paletteLabel + ' · ' + v.panelLabel + ' · ' +
        (v.headerLabel || 'Cabeçalho') + ' · ' + v.qrLabel +
        (v.packModeLabel ? ' · ' + v.packModeLabel : '');
      btn.appendChild(small);
      btn.addEventListener('click', function () { applyVariation(v); });
      els.catalogList.appendChild(btn);
    });
  }

  function loadCatalogDataFor(nicheId) {
    if (!window.CatalogBuilder || !CatalogBuilder.loadNicheData) return;
    CatalogBuilder.loadNicheData(nicheId).then(function (doc) {
      if (doc && doc.palavras) {
        state.catalogPalavras[nicheId] = doc.palavras;
        if (els.niche.value === nicheId) renderCatalogList();
      }
    });
  }
  els.catalogSearch.addEventListener('input', function () { renderCatalogList(); });

  /* Sortear composicao: sorteia uma das 50 variacoes do catalogo de um nicho
     (paleta + painel + QR nomeados), com o pack colorido do nicho sorteado. */
  function sortearComposicao() {
    function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
    var niche = pick(PRESETS.list);
    var variations = catalogForNiche(niche.id);
    if (variations.length) {
      applyVariation(pick(variations));
      loadCatalogDataFor(niche.id);
      return;
    }
    els.niche.value = niche.id;
    populateVariants(niche.id, pick(palettesOf(niche.id)).id);
    state.randomVariantId = '';
    if (window.Render && Render.PANEL_STYLES) els.panelStyle.value = pick(Render.PANEL_STYLES).id;
    if (window.Render && Render.QR_MODELS) els.qrModel.value = pick(Render.QR_MODELS).id;
    if (window.Render && Render.HEADER_STYLES) els.headerStyle.value = pick(Render.HEADER_STYLES).id;
    if (window.Render && Render.PACK_MODES) els.packMode.value = pick(Render.PACK_MODES).id;
    syncVariantUI();
    loadNichePack();
    queueRefresh(false);
  }
  els.variantShuffle.addEventListener('click', sortearComposicao);
  els.panelStyle.addEventListener('change', function () { queueRefresh(false); });
  [els.customBg, els.customBg2, els.customAccent, els.customInk, els.customPill].forEach(function (input) {
    input.addEventListener('input', function () { loadNichePack(); queueRefresh(false); });
  });
  els.packEnabled.addEventListener('change', function () { loadNichePack(); });
  els.qrModel.addEventListener('change', function () { queueRefresh(false); });
  els.headerStyle.addEventListener('change', function () { queueRefresh(false); });
  els.packMode.addEventListener('change', function () { queueRefresh(false); });

  document.querySelectorAll('input[name="qr-mode"]').forEach(function (radio) {
    radio.addEventListener('change', function () {
      state.qrMode = radio.value;
      els.uploadField.hidden = state.qrMode !== 'upload';
      els.payloadField.hidden = false;
      els.copyStatus.textContent = '';
      queueRefresh(true);
    });
  });

  els.uploadInput.addEventListener('change', function () {
    var file = els.uploadInput.files && els.uploadInput.files[0];
    if (!file) return;
    revokeUploadUrl();
    state.uploadUrl = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      state.uploadImage = img;
      els.uploadThumb.src = state.uploadUrl;
      els.uploadPreview.hidden = false;
      queueRefresh(true);
    };
    img.onerror = function () {
      state.uploadImage = null;
      setStatus('Não foi possível ler essa imagem. Envie um PNG/JPG de QR Code.', 'warn');
      queueRefresh(true);
    };
    img.src = state.uploadUrl;
  });

  els.uploadRemove.addEventListener('click', clearUpload);

  function revokeUploadUrl() {
    if (state.uploadUrl) { URL.revokeObjectURL(state.uploadUrl); state.uploadUrl = ''; }
  }
  function clearUpload() {
    revokeUploadUrl();
    state.uploadImage = null;
    els.uploadInput.value = '';
    els.uploadThumb.removeAttribute('src');
    els.uploadPreview.hidden = true;
    queueRefresh(false);
  }

  els.copyBtn.addEventListener('click', function () {
    if (!state.payload) return;
    function done() {
      els.copyStatus.textContent = 'Copiado!';
      setTimeout(function () { els.copyStatus.textContent = ''; }, 2500);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(state.payload).then(done, function () { fallbackCopy(); done(); });
    } else { fallbackCopy(); done(); }
  });

  function fallbackCopy() {
    els.payload.removeAttribute('readonly');
    els.payload.select();
    try { document.execCommand('copy'); } catch (e) { /* seleção manual continua disponível */ }
    els.payload.setAttribute('readonly', '');
    els.payload.blur();
  }

  els.downloadBtn.addEventListener('click', function () {
    var errors = refresh(true);
    if (!els.bank.value.trim()) { els.bank.focus(); return; }
    if (state.qrMode === 'upload' && !state.uploadImage) return;
    if (state.qrMode !== 'upload' && !state.payload) { els.keyValue.focus(); return; }
    void errors;
    var niche = PRESETS.findNiche(els.niche.value);
    var slug = function (s) {
      return PixEMV.stripAccents(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'cartaz';
    };
    var filename = 'cartaz-pix-10x15-' + slug(niche.id) + '-' + slug(els.bank.value) + '-' + slug(els.qrModel.value) + '.png';
    els.downloadBtn.disabled = true;
    Render.downloadPng(posterState(), filename).then(function () {
      setStatus('PNG gerado em 1181×1772. Confira a prévia antes de imprimir.', 'ok');
      els.downloadBtn.disabled = false;
    }).catch(function (err) {
      setStatus('Não foi possível baixar: ' + err.message, 'warn');
      els.downloadBtn.disabled = false;
    });
  });

  els.clearBtn.addEventListener('click', function () {
    els.keyValue.value = '';
    els.holderName.value = '';
    els.bank.value = '';
    els.amount.value = '';
    els.city.value = 'TEODORO SAMPAIO';
    els.keyType.value = 'cpf';
    state.randomVariantId = '';
    els.qrModel.value = 'classico';
    els.panelStyle.value = 'classico';
    els.headerStyle.value = 'classico-alinhado';
    els.packMode.value = 'completo';
    els.packEnabled.checked = true;
    populateNiches('trancista');
    loadNichePack('trancista');
    els.catalogSearch.value = '';
    renderCatalogList();
    loadCatalogDataFor('trancista');
    clearUploadSilent();
    var emvRadio = document.querySelector('input[name="qr-mode"][value="emv"]');
    if (emvRadio) { emvRadio.checked = true; }
    state.qrMode = 'emv';
    els.uploadField.hidden = true;
    els.copyStatus.textContent = '';
    setError('key', '', els.keyValue); setError('name', '', els.holderName);
    setError('bank', '', els.bank); setError('amount', '', els.amount);
    refresh(false);
    els.keyType.focus();
  });

  function clearUploadSilent() {
    revokeUploadUrl();
    state.uploadImage = null;
    els.uploadInput.value = '';
    els.uploadThumb.removeAttribute('src');
    els.uploadPreview.hidden = true;
  }

  els.form.addEventListener('submit', function (event) { event.preventDefault(); });

  populateQrModels('classico');
  populatePanelStyles('classico');
  populateHeaderStyles('classico-alinhado');
  populatePackModes('completo');
  populateNiches('trancista');
  loadNichePack('trancista');
  renderCatalogList();
  loadCatalogDataFor('trancista');
  refresh(false);
})();
