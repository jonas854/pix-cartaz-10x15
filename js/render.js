/* Motor de cartaz 10x15 cm em Canvas: 1181x1772 px (300 DPI), margem de seguranca de 64 px (~5,4 mm).
   QR real: gerado pela sua biblioteca local (vendor/) a partir do BRCode, ou imagem enviada pelo usuario.
   Nunca desenha modulos aleatorios e nunca escreve o payload bruto na arte. */
(function (global) {
  'use strict';

  var W = 1181, H = 1772, SAFE = 64;

  var HEADER_STYLES = global.HEADER_STYLES || global.HEADER_CATALOG || [
    { id: 'classico-alinhado', label: 'Clássico Alinhado' },
    { id: 'faixa-banner', label: 'Faixa / Banner Superior' },
    { id: 'selo-badge', label: 'Selo / Badge Central' },
    { id: 'lateral-assimetrico', label: 'Lateral / Assimétrico' },
    { id: 'minimalista-tipografico', label: 'Minimalista Tipográfico' },
    { id: 'editorial-duas-linhas', label: 'Editorial / Duas Linhas' }
  ];

  var PACK_MODES = global.PACK_MODES || global.PACK_MODE_CATALOG || [
    { id: 'nenhum', label: 'Nenhum' },
    { id: 'cantos', label: 'Só cantos' },
    { id: 'divisoria', label: 'Só divisória' },
    { id: 'completo', label: 'Completo' }
  ];

  function findHeaderStyle(id) {
    for (var i = 0; i < HEADER_STYLES.length; i++) if (HEADER_STYLES[i].id === id) return HEADER_STYLES[i];
    return HEADER_STYLES[0];
  }

  function findPackMode(id) {
    for (var i = 0; i < PACK_MODES.length; i++) if (PACK_MODES[i].id === id) return PACK_MODES[i];
    return PACK_MODES[PACK_MODES.length - 1];
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') { ctx.roundRect(x, y, w, h, r); return; }
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
    ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
    ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
  }

  function fitFont(ctx, text, maxWidth, baseSize, weight, family) {
    var size = baseSize;
    ctx.font = weight + ' ' + size + 'px ' + family;
    while (size > 12 && ctx.measureText(text).width > maxWidth) {
      size -= 2;
      ctx.font = weight + ' ' + size + 'px ' + family;
    }
    return size;
  }

  function diamond(ctx, cx, cy, s, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha === undefined ? 1 : alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy - s); ctx.lineTo(cx + s, cy); ctx.lineTo(cx, cy + s); ctx.lineTo(cx - s, cy);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawBranch(ctx, x, y, len, angle, color, flip) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(angle);
    if (flip) ctx.scale(-1, 1);
    ctx.strokeStyle = color; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.45, -len * 0.18, len, -len * 0.55);
    ctx.stroke();
    var leaves = [[0.28, -0.34], [0.42, -0.58], [0.58, -0.82], [0.78, -1.0]];
    ctx.fillStyle = color;
    leaves.forEach(function (p) {
      ctx.save();
      ctx.translate(len * p[0], len * p[1] * 0.55);
      ctx.rotate(-0.7);
      ctx.beginPath(); ctx.ellipse(0, 0, len * 0.16, len * 0.055, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
    ctx.restore();
  }

  function drawDots(ctx, x, y, cols, rows, gap, r, color, alpha) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color;
    for (var i = 0; i < cols; i++) for (var j = 0; j < rows; j++) {
      ctx.beginPath(); ctx.arc(x + i * gap, y + j * gap, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawSparkle(ctx, cx, cy, s, color, alpha) {
    ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy - s); ctx.quadraticCurveTo(cx, cy, cx + s, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy + s); ctx.quadraticCurveTo(cx, cy, cx - s, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy - s); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  /* --- utilitarios de cor/texto e cabecalhos --- */
  function parseHexColor(hex) {
    var h = String(hex || '#000000').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mixHex(a, b, amount) {
    if (global.PRESETS && typeof PRESETS.mixColor === 'function') return PRESETS.mixColor(a, b, amount);
    var ca = parseHexColor(a), cb = parseHexColor(b);
    var t = Math.max(0, Math.min(1, amount));
    function p(v) { return Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0'); }
    return '#' + p(ca[0] + (cb[0] - ca[0]) * t) +
      p(ca[1] + (cb[1] - ca[1]) * t) + p(ca[2] + (cb[2] - ca[2]) * t);
  }
  function luminanceHex(hex) {
    if (global.PRESETS && typeof PRESETS.luminance === 'function') return PRESETS.luminance(hex);
    var c = parseHexColor(hex).map(function (v) {
      v = v / 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function readableText(bg) {
    return luminanceHex(bg) < 0.42 ? '#FFFFFF' : '#161616';
  }
  function setTracking(ctx, px) {
    try { ctx.letterSpacing = (px || 0) + 'px'; } catch (e) { /* navegadores sem suporte ignoram */ }
  }
  function trackedWidth(ctx, text, tracking) {
    setTracking(ctx, tracking);
    var w = ctx.measureText(text).width;
    setTracking(ctx, 0);
    return w;
  }
  function drawTrackedText(ctx, text, x, y, tracking) {
    /* Com letterSpacing, o Canvas inclui o espaco apos o ultimo glifo ao
       centralizar; compensar metade do tracking recentraliza o texto real. */
    var drawX = x - (tracking && ctx.textAlign === 'center' ? tracking / 2 : 0);
    setTracking(ctx, tracking);
    ctx.fillText(text, drawX, y);
    setTracking(ctx, 0);
  }

  /* Icone geometrico do Pix: 2x2 losangos com folga real em torno do centro. */
  function pixMarkSize(unit) { return 2 * (unit * 1.35 + unit); }
  function drawPixMark(ctx, cx, cy, unit, color, alpha) {
    var gx = unit * 1.35, gy = unit * 1.35;
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) {
      diamond(ctx, cx + s[0] * gx, cy + s[1] * gy, unit, color, alpha);
    });
  }

  function drawTagline(ctx, text, x, y, theme, bodyFont, baseSize, align) {
    var family = theme.serifTitle ? "Georgia, 'Times New Roman', serif" : bodyFont;
    var label = text || 'Aponte a câmera e pague';
    ctx.save();
    fitFont(ctx, label, W - SAFE * 2 - 80, baseSize || 34, 'italic 400', family);
    ctx.fillStyle = theme.sub;
    ctx.textAlign = align || 'center';
    ctx.textBaseline = 'middle';
    setTracking(ctx, 0);
    ctx.fillText(label, x, y);
    ctx.restore();
  }

  function drawHeaderClassic(ctx, state, theme, bodyFont) {
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var pixSize = fitFont(ctx, 'PIX', 500, 184, '900', theme.displayFont);
    ctx.font = '900 ' + pixSize + 'px ' + theme.displayFont;
    setTracking(ctx, 0);
    var pixW = ctx.measureText('PIX').width;
    var pagueSize = 44, pagueTrack = 10;
    ctx.font = '700 ' + pagueSize + 'px ' + bodyFont;
    var pagueW = trackedWidth(ctx, 'PAGUE COM', pagueTrack);
    var textW = Math.max(pixW, pagueW);
    var unit = 18, gap = 36;
    var iconW = pixMarkSize(unit);
    var totalW = iconW + gap + textW;
    var maxTotal = W - SAFE * 2 - 40;
    if (totalW > maxTotal) {
      var k = maxTotal / totalW;
      unit *= k; gap *= k; textW *= k;
      iconW = pixMarkSize(unit); totalW = iconW + gap + textW;
    }
    var left = (W - totalW) / 2;
    var iconCx = left + iconW / 2;
    var textCx = left + iconW + gap + textW / 2;
    drawPixMark(ctx, iconCx, 238, unit, theme.accent, 1);
    ctx.fillStyle = theme.ink;
    ctx.font = '700 ' + pagueSize + 'px ' + bodyFont;
    drawTrackedText(ctx, 'PAGUE COM', textCx, 156, pagueTrack);
    ctx.fillStyle = theme.accent;
    ctx.font = '900 ' + pixSize + 'px ' + theme.displayFont;
    setTracking(ctx, 0);
    ctx.fillText('PIX', textCx, 272);
    ctx.restore();
    drawTagline(ctx, state.tagline, W / 2, 424, theme, bodyFont, 34);
  }

  function drawHeaderBanner(ctx, state, theme, bodyFont) {
    ctx.save();
    var bandH = 300;
    var start = mixHex(theme.accent, '#141414', 0.50);
    var end = mixHex(theme.accent, '#141414', 0.74);
    var grad = ctx.createLinearGradient(0, 0, 0, bandH);
    grad.addColorStop(0, start); grad.addColorStop(1, end);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, bandH);
    ctx.fillStyle = theme.accentSoft; ctx.globalAlpha = 0.9;
    ctx.fillRect(0, bandH - 8, W, 8);
    ctx.globalAlpha = 1;
    var fg = readableText(start);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = fg;
    fitFont(ctx, 'PAGUE COM', W - SAFE * 2 - 140, 38, '700', bodyFont);
    drawTrackedText(ctx, 'PAGUE COM', W / 2, 140, 12);
    var pixSize = fitFont(ctx, 'PIX', W - SAFE * 2 - 260, 128, '900', theme.displayFont);
    ctx.fillStyle = fg;
    ctx.font = '900 ' + pixSize + 'px ' + theme.displayFont;
    setTracking(ctx, 0);
    ctx.fillText('PIX', W / 2, 226);
    ctx.restore();
    drawTagline(ctx, state.tagline, W / 2, 376, theme, bodyFont, 34);
  }

  function drawHeaderBadge(ctx, state, theme, bodyFont) {
    ctx.save();
    var badgeW = 820, badgeH = 236;
    var badgeX = (W - badgeW) / 2, badgeY = 116;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.10)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
    ctx.fillStyle = theme.card || '#FFFFFF';
    roundRectPath(ctx, badgeX, badgeY, badgeW, badgeH, badgeH / 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = theme.accent; ctx.lineWidth = 4;
    roundRectPath(ctx, badgeX, badgeY, badgeW, badgeH, badgeH / 2); ctx.stroke();
    ctx.strokeStyle = theme.accentSoft; ctx.lineWidth = 2; ctx.globalAlpha = 0.85;
    roundRectPath(ctx, badgeX + 12, badgeY + 12, badgeW - 24, badgeH - 24, (badgeH - 24) / 2); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = theme.ink;
    fitFont(ctx, 'PAGUE COM', badgeW - 140, 38, '700', bodyFont);
    drawTrackedText(ctx, 'PAGUE COM', W / 2, badgeY + 82, 11);
    var pixSize = fitFont(ctx, 'PIX', badgeW - 260, 118, '900', theme.displayFont);
    ctx.fillStyle = theme.accent;
    ctx.font = '900 ' + pixSize + 'px ' + theme.displayFont;
    setTracking(ctx, 4);
    ctx.fillText('PIX', W / 2, badgeY + 164);
    setTracking(ctx, 0);
    ctx.restore();
    drawTagline(ctx, state.tagline, W / 2, 424, theme, bodyFont, 34);
  }

  function drawHeaderLateral(ctx, state, theme, bodyFont) {
    ctx.save();
    var wmCx = W - SAFE - 140;
    drawPixMark(ctx, wmCx, 228, 56, theme.accent, 0.20);
    var x = SAFE + 36;
    ctx.strokeStyle = theme.accent; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(SAFE, 142); ctx.lineTo(SAFE, 300); ctx.stroke();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = theme.ink;
    ctx.font = '700 40px ' + bodyFont;
    drawTrackedText(ctx, 'PAGUE COM', x, 150, 11);
    var pixSize = fitFont(ctx, 'PIX', 560, 178, '900', theme.displayFont);
    ctx.fillStyle = theme.accent;
    ctx.font = '900 ' + pixSize + 'px ' + theme.displayFont;
    setTracking(ctx, 0);
    ctx.fillText('PIX', x - 4, 262);
    ctx.restore();
    drawTagline(ctx, state.tagline, x, 398, theme, bodyFont, 32, 'left');
  }

  function drawHeaderMinimal(ctx, state, theme, bodyFont) {
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = theme.ink;
    fitFont(ctx, 'PAGUE COM', W - SAFE * 2 - 160, 36, '400', bodyFont);
    drawTrackedText(ctx, 'PAGUE COM', W / 2, 190, 16);
    var pixSize = fitFont(ctx, 'PIX', W - SAFE * 2 - 300, 200, '900', theme.displayFont);
    ctx.fillStyle = theme.accent;
    ctx.font = '900 ' + pixSize + 'px ' + theme.displayFont;
    setTracking(ctx, 0);
    ctx.fillText('PIX', W / 2, 305);
    ctx.restore();
    drawTagline(ctx, state.tagline, W / 2, 418, theme, bodyFont, 32);
  }

  function drawHeaderEditorial(ctx, state, theme, bodyFont) {
    ctx.save();
    var ruleW = 620;
    var rx1 = W / 2 - ruleW / 2, rx2 = W / 2 + ruleW / 2;
    ctx.strokeStyle = theme.accent; ctx.lineWidth = 2; ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.moveTo(rx1, 142); ctx.lineTo(rx2, 142); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(rx1, 372); ctx.lineTo(rx2, 372); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = theme.ink;
    ctx.font = '700 40px ' + bodyFont;
    drawTrackedText(ctx, 'PAGUE COM', W / 2, 202, 14);
    var family = theme.serifTitle ? "Georgia, 'Times New Roman', serif" : theme.displayFont;
    var pixSize = fitFont(ctx, 'PIX', W - SAFE * 2 - 300, 136, '900', family);
    ctx.fillStyle = theme.accent;
    ctx.font = '900 ' + pixSize + 'px ' + family;
    setTracking(ctx, 4);
    ctx.fillText('PIX', W / 2, 296);
    setTracking(ctx, 0);
    ctx.restore();
    drawTagline(ctx, state.tagline, W / 2, 425, theme, bodyFont, 32);
  }

  function drawHeader(ctx, state, theme, bodyFont) {
    var headerId = findHeaderStyle(state && state.headerStyle).id;
    if (headerId === 'faixa-banner') drawHeaderBanner(ctx, state, theme, bodyFont);
    else if (headerId === 'selo-badge') drawHeaderBadge(ctx, state, theme, bodyFont);
    else if (headerId === 'lateral-assimetrico') drawHeaderLateral(ctx, state, theme, bodyFont);
    else if (headerId === 'minimalista-tipografico') drawHeaderMinimal(ctx, state, theme, bodyFont);
    else if (headerId === 'editorial-duas-linhas') drawHeaderEditorial(ctx, state, theme, bodyFont);
    else drawHeaderClassic(ctx, state, theme, bodyFont);
    return headerId;
  }

  function drawPosterTag(ctx, theme, headerId) {
    var tagW = 210, tagH = 36;
    var x = W / 2 - tagW / 2, y = SAFE;
    var onBanner = headerId === 'faixa-banner';
    var bg = onBanner ? (theme.card || '#FFFFFF') : theme.accent;
    var fg = onBanner ? theme.ink : readableText(bg);
    ctx.save();
    ctx.fillStyle = bg;
    roundRectPath(ctx, x, y, tagW, tagH, tagH / 2); ctx.fill();
    if (onBanner) {
      ctx.strokeStyle = theme.accent; ctx.lineWidth = 2;
      roundRectPath(ctx, x + 1, y + 1, tagW - 2, tagH - 2, (tagH - 2) / 2); ctx.stroke();
    }
    ctx.fillStyle = fg;
    ctx.font = '800 21px Arial, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    setTracking(ctx, 0);
    ctx.fillText('PIX • 10×15', W / 2, y + tagH / 2 + 1);
    ctx.restore();
  }

  /* --- plano de enfeites: posicoes do pack + supressoes por cabecalho --- */
  var PACK_GROUPS = {
    completo: ['corner', 'motif', 'divider', 'seal', 'detalhe', 'faixa', 'faixaTopo', 'cantoInf'],
    cantos: ['corner', 'motif', 'detalhe', 'cantoInf'],
    divisoria: ['divider'],
    nenhum: []
  };

  function packSuppressedFor(headerId, state) {
    var suppressed = {};
    if (headerId === 'minimalista-tipografico') {
      ['corner', 'motif', 'seal', 'detalhe', 'faixa', 'faixaTopo', 'cantoInf'].forEach(function (k) {
        suppressed[k] = true;
      });
    } else if (headerId === 'faixa-banner' || headerId === 'selo-badge' ||
               headerId === 'lateral-assimetrico' || headerId === 'editorial-duas-linhas') {
      ['corner', 'detalhe', 'faixaTopo'].forEach(function (k) { suppressed[k] = true; });
    }
    if (state && findPanelStyle(state.panelStyle).id === 'moldura-poster-tag') {
      suppressed.faixaTopo = true;
    }
    return suppressed;
  }

  function decorPlan(state) {
    var mode = findPackMode(state && state.packMode).id;
    var headerId = findHeaderStyle(state && state.headerStyle).id;
    var suppressed = packSuppressedFor(headerId, state);
    var allowed = {};
    (PACK_GROUPS[mode] || PACK_GROUPS.completo).forEach(function (k) {
      if (!suppressed[k]) allowed[k] = true;
    });
    var cleanHeader = headerId === 'minimalista-tipografico' ||
      headerId === 'lateral-assimetrico' || headerId === 'editorial-duas-linhas';
    return {
      mode: mode,
      headerId: headerId,
      suppressed: suppressed,
      allowed: allowed,
      allowOrnament: mode === 'completo' && !cleanHeader,
      allowDivider: (mode === 'divisoria' || mode === 'completo') && !suppressed.divider
    };
  }

  function drawOrnament(ctx, theme) {
    var kind = theme.ornament;
    ctx.save();
    if (kind === 'folhas') {
      drawBranch(ctx, -6, 210, 340, 0.5, theme.ink, false);
      drawBranch(ctx, W + 6, H - 150, 340, 0.5, theme.ink, true);
      diamond(ctx, 70, 60, 34, theme.accentSoft, 0.55);
      diamond(ctx, W - 70, H - 60, 34, theme.accentSoft, 0.55);
    } else if (kind === 'pontos') {
      drawDots(ctx, 34, 44, 4, 6, 34, 6, theme.accent, 0.45);
      drawDots(ctx, W - 160, H - 210, 4, 6, 34, 6, theme.accent, 0.45);
      drawSparkle(ctx, 96, H - 120, 20, theme.accentSoft, 0.8);
      drawSparkle(ctx, W - 96, 120, 16, theme.accentSoft, 0.8);
    } else if (kind === 'papel') {
      /* Editorial (ref. nova): papel monocromatico, pontilhado deterministico e filete duplo. */
      ctx.strokeStyle = theme.accent; ctx.globalAlpha = 0.55; ctx.lineWidth = 4;
      roundRectPath(ctx, SAFE - 18, SAFE - 18, W - (SAFE - 18) * 2, H - (SAFE - 18) * 2, 6); ctx.stroke();
      ctx.globalAlpha = 0.28; ctx.lineWidth = 2;
      roundRectPath(ctx, SAFE - 2, SAFE - 2, W - (SAFE - 2) * 2, H - (SAFE - 2) * 2, 4); ctx.stroke();
      ctx.fillStyle = theme.ink;
      for (var i = 0; i < 90; i++) {
        var px = 30 + ((i * 173 + 41) % (W - 60));
        var py = 30 + ((i * 311 + 97) % (H - 60));
        if (px > W * 0.18 && px < W * 0.82 && py > 470 && py < 1290) continue; /* nao sujar a area do QR */
        ctx.globalAlpha = 0.10 + (i % 4) * 0.03;
        ctx.beginPath(); ctx.arc(px, py, 1.6 + (i % 3), 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore(); return;
    } else if (kind === 'onda') {
      /* Onda dupla (ref. nova): camada clara atras + camada de destaque na frente. */
      ctx.fillStyle = theme.accentSoft; ctx.globalAlpha = 0.42;
      ctx.beginPath(); ctx.moveTo(0, H - 210);
      ctx.bezierCurveTo(W * 0.3, H - 330, W * 0.6, H - 120, W, H - 230);
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = theme.accent; ctx.globalAlpha = 0.30;
      ctx.beginPath(); ctx.moveTo(0, H - 120);
      ctx.bezierCurveTo(W * 0.3, H - 250, W * 0.65, H - 30, W, H - 150);
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 0.22; ctx.fillStyle = theme.accentSoft;
      ctx.beginPath(); ctx.arc(W - 40, 30, 170, 0, Math.PI * 2); ctx.fill();
      ctx.restore(); return;
    } else if (kind === 'cantos') {
      /* Losangos arredondados nas bordas, como nas refs verde-petroleo/azul. */
      [[-30, -30], [40, 90], [-40, 190], [W + 30, H * 0.52], [W - 40, H * 0.62], [W + 20, H * 0.72]]
        .forEach(function (p) { diamond(ctx, p[0], p[1], 74, theme.accent, 0.5); });
    } else if (kind === 'arcos') {
      ctx.strokeStyle = theme.accentSoft; ctx.lineWidth = 7; ctx.globalAlpha = 0.65;
      [90, 140, 190].forEach(function (r) {
        ctx.beginPath(); ctx.arc(W / 2, 118, r, Math.PI, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(W / 2, H - 118, r, 0, Math.PI); ctx.stroke();
      });
      ctx.globalAlpha = 1;
    } else if (kind === 'grade') {
      drawDots(ctx, W - 190, 40, 5, 5, 36, 7, theme.accent, 0.5);
      drawDots(ctx, 30, H - 205, 5, 5, 36, 7, theme.accent, 0.5);
      ctx.strokeStyle = theme.accentSoft; ctx.lineWidth = 4; ctx.globalAlpha = 0.7;
      ctx.beginPath(); ctx.moveTo(44, 250); ctx.lineTo(150, 250); ctx.lineTo(150, 340); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(W - 44, H - 250); ctx.lineTo(W - 150, H - 250); ctx.lineTo(W - 150, H - 340); ctx.stroke();
      ctx.restore(); return;
    } else if (kind === 'brilhos') {
      drawSparkle(ctx, 90, 120, 26, theme.accentSoft, 0.85);
      drawSparkle(ctx, W - 90, 180, 18, theme.accentSoft, 0.85);
      drawSparkle(ctx, 70, H - 260, 18, theme.accentSoft, 0.85);
      drawSparkle(ctx, W - 80, H - 110, 26, theme.accentSoft, 0.85);
      drawBranch(ctx, -6, 300, 250, 0.55, theme.sub, false);
      drawBranch(ctx, W + 6, H - 180, 250, 0.55, theme.sub, true);
    }
    ctx.restore();
  }

  function drawCorners(ctx, x, y, w, h, color) {
    var len = 64, lw = 12, inset = 16;
    ctx.save();
    ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round';
    function corner(cx, cy, sx, sy) {
      ctx.beginPath();
      ctx.moveTo(cx + sx * len, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + sy * len);
      ctx.stroke();
    }
    corner(x - inset, y - inset, 1, 1); corner(x + w + inset, y - inset, -1, 1);
    corner(x - inset, y + h + inset, 1, -1); corner(x + w + inset, y + h + inset, -1, -1);
    ctx.restore();
  }

  /* Modelos de QR/painel vivem nos modulos js/qr-frames.js e js/layouts-base.js
     (carregados antes deste arquivo). Fallback minimo se nao carregarem. */
  var QR_MODELS = global.QR_CATALOG || global.QR_MODELS || [
    { id: 'classico', label: 'Clássico com Margem' }
  ];

  var PANEL_STYLES = global.PANEL_CATALOG || global.PANEL_STYLES || [
    { id: 'classico', label: 'Clássico (sem borda extra)' }
  ];
  function findPanelStyle(id) {
    for (var i = 0; i < PANEL_STYLES.length; i++) if (PANEL_STYLES[i].id === id) return PANEL_STYLES[i];
    return PANEL_STYLES[0];
  }

  /* Borda/faixa estrutural do painel, desenhada sobre o fundo (antes do pack). */
  function drawPanelStyle(ctx, styleId, theme) {
    var s = findPanelStyle(styleId).id;
    if (s === 'classico') return;
    ctx.save();
    if (s === 'faixa-superior') {
      ctx.fillStyle = theme.accent; ctx.fillRect(0, 0, W, 26);
      ctx.fillStyle = theme.accentSoft; ctx.fillRect(0, 26, W, 8);
    } else if (s === 'cartao-duplo') {
      ctx.strokeStyle = theme.ink; ctx.lineWidth = 5; ctx.globalAlpha = 0.85;
      roundRectPath(ctx, 44, 44, W - 88, H - 88, 18); ctx.stroke();
      ctx.strokeStyle = theme.accent; ctx.lineWidth = 3; ctx.globalAlpha = 0.95;
      roundRectPath(ctx, 58, 58, W - 116, H - 116, 12); ctx.stroke();
    } else if (s === 'moldura-minimalista') {
      ctx.strokeStyle = theme.ink; ctx.lineWidth = 2; ctx.globalAlpha = 0.45;
      roundRectPath(ctx, SAFE - 10, SAFE - 10, W - (SAFE - 10) * 2, H - (SAFE - 10) * 2, 6); ctx.stroke();
    } else if (s === 'selo-lateral') {
      ctx.fillStyle = theme.accent; ctx.fillRect(W - 24, 0, 24, H);
      ctx.fillStyle = theme.accentSoft; ctx.fillRect(W - 32, 0, 8, H);
      for (var y = 120; y < H; y += 180) diamond(ctx, W - 12, y, 9, '#FFFFFF', 0.9);
    } else if (s === 'editorial-borda') {
      ctx.fillStyle = theme.ink; ctx.fillRect(0, 0, 16, H);
      ctx.fillStyle = theme.accent; ctx.fillRect(26, 0, 6, H);
    } else if (s === 'editorial-classico') {
      ctx.strokeStyle = theme.ink; ctx.lineWidth = 3; ctx.globalAlpha = 0.75;
      roundRectPath(ctx, 40, 40, W - 80, H - 80, 4); ctx.stroke();
      ctx.strokeStyle = theme.accent; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.9;
      roundRectPath(ctx, 52, 52, W - 104, H - 104, 3); ctx.stroke();
      ctx.globalAlpha = 1; ctx.fillStyle = theme.accent;
      [[40, 40], [W - 40, 40], [40, H - 40], [W - 40, H - 40]].forEach(function (p) {
        ctx.fillRect(p[0] - 7, p[1] - 7, 14, 14);
      });
    } else if (s === 'borda-dupla-dourada') {
      ctx.strokeStyle = '#B08D57'; ctx.lineWidth = 10;
      roundRectPath(ctx, 38, 38, W - 76, H - 76, 14); ctx.stroke();
      ctx.strokeStyle = theme.accent; ctx.lineWidth = 3;
      roundRectPath(ctx, 54, 54, W - 108, H - 108, 10); ctx.stroke();
    } else if (s === 'bloco-assinatura') {
      ctx.fillStyle = theme.ink; ctx.fillRect(0, H - 54, W, 54);
      ctx.fillStyle = theme.accent; ctx.fillRect(0, H - 62, W, 8);
      ctx.fillStyle = '#FFFFFF';
      for (var bx = 90; bx < W; bx += 120) diamond(ctx, bx, H - 27, 10, '#FFFFFF', 0.9);
    } else if (s === 'cantoneira-geometrica') {
      ctx.strokeStyle = theme.accent; ctx.lineWidth = 10; ctx.lineCap = 'square';
      var gi = 40, gl = 130;
      ctx.beginPath();
      ctx.moveTo(gi, gi + gl); ctx.lineTo(gi, gi); ctx.lineTo(gi + gl, gi);
      ctx.moveTo(W - gi - gl, gi); ctx.lineTo(W - gi, gi); ctx.lineTo(W - gi, gi + gl);
      ctx.moveTo(W - gi, H - gi - gl); ctx.lineTo(W - gi, H - gi); ctx.lineTo(W - gi - gl, H - gi);
      ctx.moveTo(gi + gl, H - gi); ctx.lineTo(gi, H - gi); ctx.lineTo(gi, H - gi - gl);
      ctx.stroke();
      ctx.fillStyle = theme.accentSoft;
      [[gi, gi], [W - gi, gi], [gi, H - gi], [W - gi, H - gi]].forEach(function (p) {
        ctx.fillRect(p[0] - 8, p[1] - 8, 16, 16);
      });
    } else if (s === 'topo-arco-onda') {
      ctx.fillStyle = theme.accentSoft; ctx.globalAlpha = 0.55;
      ctx.beginPath(); ctx.ellipse(W / 2, -40, W * 0.62, 150, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.9; ctx.strokeStyle = theme.accent; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(W / 2, -40, W * 0.62, 150, 0, 0, Math.PI); ctx.stroke();
    } else if (s === 'moldura-poster-tag') {
      ctx.strokeStyle = theme.ink; ctx.lineWidth = 12;
      roundRectPath(ctx, 26, 26, W - 52, H - 52, 10); ctx.stroke();
      ctx.strokeStyle = theme.accent; ctx.lineWidth = 3;
      roundRectPath(ctx, 44, 44, W - 88, H - 88, 8); ctx.stroke();
      /* O selo "PIX • 10x15" e desenhado depois do pack/cabecalho, na margem segura do topo
         (drawPosterTag), para nao ser coberto por ícones/faixas da borda. */
    }
    ctx.restore();
  }
  function findQrModel(id) {
    for (var i = 0; i < QR_MODELS.length; i++) if (QR_MODELS[i].id === id) return QR_MODELS[i];
    return QR_MODELS[0];
  }

  function strokeCard(ctx, x, y, s, r, color, lw) {
    ctx.save();
    ctx.strokeStyle = color; ctx.lineWidth = lw;
    roundRectPath(ctx, x, y, s, s, r); ctx.stroke();
    ctx.restore();
  }

  /* Desenha a moldura do modelo ANTES do QR. Retorna o raio do card para o selo final. */
  function drawQrFrame(ctx, modelId, theme, cardX, cardY, cardSize) {
    var model = findQrModel(modelId).id;
    ctx.save();
    if (model === 'classico') {
      ctx.shadowColor = 'rgba(0,0,0,0.22)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 10;
      ctx.fillStyle = theme.card;
      roundRectPath(ctx, cardX, cardY, cardSize, cardSize, 40); ctx.fill();
      ctx.restore();
      drawCorners(ctx, cardX, cardY, cardSize, cardSize, theme.accent);
    } else if (model === 'cantos-selo') {
      ctx.shadowColor = 'rgba(0,0,0,0.20)'; ctx.shadowBlur = 28; ctx.shadowOffsetY = 8;
      ctx.fillStyle = theme.card;
      roundRectPath(ctx, cardX, cardY, cardSize, cardSize, 72); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
      strokeCard(ctx, cardX + 9, cardY + 9, cardSize - 18, 64, theme.accent, 14);
      ctx.restore();
    } else if (model === 'moldura-dupla') {
      /* Editorial: sombra dura deslocada + filetes duplos, cantos quase retos. */
      ctx.fillStyle = theme.accentSoft;
      roundRectPath(ctx, cardX + 18, cardY + 18, cardSize, cardSize, 8); ctx.fill();
      ctx.fillStyle = theme.card;
      roundRectPath(ctx, cardX, cardY, cardSize, cardSize, 8); ctx.fill();
      strokeCard(ctx, cardX + 3, cardY + 3, cardSize - 6, 6, theme.ink, 6);
      strokeCard(ctx, cardX + 20, cardY + 20, cardSize - 40, 4, theme.accent, 3);
      ctx.restore();
    } else if (model === 'card-flutuante') {
      ctx.shadowColor = 'rgba(0,0,0,0.32)'; ctx.shadowBlur = 58; ctx.shadowOffsetY = 24;
      ctx.fillStyle = theme.card;
      roundRectPath(ctx, cardX, cardY, cardSize, cardSize, 30); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      strokeCard(ctx, cardX + 2, cardY + 2, cardSize - 4, 28, theme.accent, 4);
      ctx.fillStyle = theme.accent;
      [[cardX, cardY], [cardX + cardSize, cardY], [cardX, cardY + cardSize], [cardX + cardSize, cardY + cardSize]]
        .forEach(function (p) { ctx.beginPath(); ctx.arc(p[0], p[1], 13, 0, Math.PI * 2); ctx.fill(); });
      ctx.restore();
    } else if (model === 'borda-fina') {
      /* Impressao leve: quase sem sombra, filetes finos duplos. */
      ctx.shadowColor = 'rgba(0,0,0,0.10)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
      ctx.fillStyle = theme.card;
      roundRectPath(ctx, cardX, cardY, cardSize, cardSize, 12); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      strokeCard(ctx, cardX + 10, cardY + 10, cardSize - 20, 8, theme.accent, 3);
      strokeCard(ctx, cardX + 18, cardY + 18, cardSize - 36, 6, theme.ink, 1.5);
      ctx.restore();
    } else if (model === 'faixa-assimetrica') {
      ctx.shadowColor = 'rgba(0,0,0,0.20)'; ctx.shadowBlur = 28; ctx.shadowOffsetY = 8;
      ctx.fillStyle = theme.card;
      roundRectPath(ctx, cardX, cardY, cardSize, cardSize, 24); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      /* Cunha diagonal so nas margens do card (a quiet zone branca do QR cobre o resto). */
      ctx.save();
      roundRectPath(ctx, cardX, cardY, cardSize, cardSize, 24); ctx.clip();
      ctx.fillStyle = theme.accent;
      ctx.beginPath();
      ctx.moveTo(cardX, cardY + 150); ctx.lineTo(cardX, cardY); ctx.lineTo(cardX + 150, cardY);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = theme.accentSoft;
      ctx.beginPath();
      ctx.moveTo(cardX + cardSize, cardY + cardSize - 150);
      ctx.lineTo(cardX + cardSize, cardY + cardSize);
      ctx.lineTo(cardX + cardSize - 150, cardY + cardSize);
      ctx.closePath(); ctx.fill();
      ctx.restore();
      strokeCard(ctx, cardX + 2, cardY + 2, cardSize - 4, 22, theme.accent, 3);
      ctx.restore();
    } else if (model === 'editorial-suave') {
      ctx.shadowColor = 'rgba(0,0,0,0.14)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 6;
      ctx.fillStyle = theme.card;
      roundRectPath(ctx, cardX, cardY, cardSize, cardSize, 20); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      strokeCard(ctx, cardX + 8, cardY + 8, cardSize - 16, 16, theme.ink, 2);
      strokeCard(ctx, cardX + 16, cardY + 16, cardSize - 32, 12, theme.accentSoft, 2);
      /* filetes de assinatura na margem inferior (abaixo da quiet zone) */
      ctx.strokeStyle = theme.accent; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cardX + 60, cardY + cardSize - 24); ctx.lineTo(cardX + cardSize - 60, cardY + cardSize - 24); ctx.stroke();
      ctx.restore();
    } else if (model === 'selo-canto') {
      ctx.shadowColor = 'rgba(0,0,0,0.22)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 9;
      ctx.fillStyle = theme.card;
      roundRectPath(ctx, cardX, cardY, cardSize, cardSize, 40); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      strokeCard(ctx, cardX + 6, cardY + 6, cardSize - 12, 35, theme.accent, 8);
      /* Selo FORA do canto superior direito, na diagonal e com folga real:
         nunca centrado sobre a borda/canto arredondado do card. */
      var sr = 26, sgap = 14;
      var sx = cardX + cardSize + sgap + sr, sy = cardY - sgap - sr;
      ctx.fillStyle = theme.accent;
      ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(sx, sy, sr - 8, 0, Math.PI * 2); ctx.stroke();
      diamond(ctx, sx, sy, 9, '#FFFFFF', 1);
      ctx.restore();
    } else if (model === 'cantos-marcados') {
      ctx.shadowColor = 'rgba(0,0,0,0.18)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 7;
      ctx.fillStyle = theme.card;
      roundRectPath(ctx, cardX, cardY, cardSize, cardSize, 18); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      /* Cantos grossos DENTRO do card, na margem branca (fora da quiet zone). */
      ctx.strokeStyle = theme.accent; ctx.lineWidth = 14; ctx.lineCap = 'round';
      var ci = 16, cl = 76;
      ctx.beginPath();
      ctx.moveTo(cardX + ci, cardY + ci + cl); ctx.lineTo(cardX + ci, cardY + ci); ctx.lineTo(cardX + ci + cl, cardY + ci);
      ctx.moveTo(cardX + cardSize - ci - cl, cardY + ci); ctx.lineTo(cardX + cardSize - ci, cardY + ci); ctx.lineTo(cardX + cardSize - ci, cardY + ci + cl);
      ctx.moveTo(cardX + cardSize - ci, cardY + cardSize - ci - cl); ctx.lineTo(cardX + cardSize - ci, cardY + cardSize - ci); ctx.lineTo(cardX + cardSize - ci - cl, cardY + cardSize - ci);
      ctx.moveTo(cardX + ci + cl, cardY + cardSize - ci); ctx.lineTo(cardX + ci, cardY + cardSize - ci); ctx.lineTo(cardX + ci, cardY + cardSize - ci - cl);
      ctx.stroke();
      ctx.restore();
    } else if (model === 'card-branco-limpo') {
      /* O mais economico para impressao: so o retangulo branco, sem sombra/borda. */
      ctx.fillStyle = theme.card;
      roundRectPath(ctx, cardX, cardY, cardSize, cardSize, 6); ctx.fill();
      ctx.restore();
    } else if (model === 'borda-dupla') {
      ctx.shadowColor = 'rgba(0,0,0,0.16)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
      ctx.fillStyle = theme.card;
      roundRectPath(ctx, cardX, cardY, cardSize, cardSize, 36); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      strokeCard(ctx, cardX + 10, cardY + 10, cardSize - 20, 30, theme.accent, 5);
      strokeCard(ctx, cardX + 20, cardY + 20, cardSize - 40, 24, theme.ink, 2);
      ctx.restore();
    } else if (model === 'badge-topo') {
      ctx.shadowColor = 'rgba(0,0,0,0.20)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 8;
      ctx.fillStyle = theme.card;
      roundRectPath(ctx, cardX, cardY, cardSize, cardSize, 36); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      strokeCard(ctx, cardX + 8, cardY + 8, cardSize - 16, 30, theme.accent, 6);
      /* Badge PIX centrado na borda superior (acima da quiet zone), com
         halo branco de 6 px separando o preenchimento do filete do card. */
      ctx.fillStyle = '#FFFFFF';
      roundRectPath(ctx, W / 2 - 84, cardY - 28, 168, 56, 28); ctx.fill();
      ctx.fillStyle = theme.accent;
      roundRectPath(ctx, W / 2 - 78, cardY - 22, 156, 44, 22); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 24px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('PIX', W / 2, cardY + 1);
      ctx.restore();
    } else if (model === 'moldura-suave') {
      ctx.shadowColor = 'rgba(0,0,0,0.15)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
      ctx.fillStyle = theme.card;
      roundRectPath(ctx, cardX, cardY, cardSize, cardSize, 56); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      strokeCard(ctx, cardX + 12, cardY + 12, cardSize - 24, 48, theme.accentSoft, 10);
      ctx.restore();
    } else if (model === 'cantos-finos') {
      /* Sem card: so a area branca do QR + cantos finos na cor do tema. */
      ctx.fillStyle = theme.card;
      roundRectPath(ctx, cardX, cardY, cardSize, cardSize, 10); ctx.fill();
      ctx.strokeStyle = theme.accent; ctx.lineWidth = 4; ctx.lineCap = 'round';
      var fi = 14, fl = 70;
      ctx.beginPath();
      ctx.moveTo(cardX + fi, cardY + fi + fl); ctx.lineTo(cardX + fi, cardY + fi); ctx.lineTo(cardX + fi + fl, cardY + fi);
      ctx.moveTo(cardX + cardSize - fi - fl, cardY + fi); ctx.lineTo(cardX + cardSize - fi, cardY + fi); ctx.lineTo(cardX + cardSize - fi, cardY + fi + fl);
      ctx.moveTo(cardX + cardSize - fi, cardY + cardSize - fi - fl); ctx.lineTo(cardX + cardSize - fi, cardY + cardSize - fi); ctx.lineTo(cardX + cardSize - fi - fl, cardY + cardSize - fi);
      ctx.moveTo(cardX + fi + fl, cardY + cardSize - fi); ctx.lineTo(cardX + fi, cardY + cardSize - fi); ctx.lineTo(cardX + fi, cardY + cardSize - fi - fl);
      ctx.stroke();
      ctx.restore();
    } else if (model === 'selo-redondo') {
      ctx.shadowColor = 'rgba(0,0,0,0.20)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 8;
      ctx.fillStyle = theme.card;
      roundRectPath(ctx, cardX, cardY, cardSize, cardSize, 36); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      strokeCard(ctx, cardX + 6, cardY + 6, cardSize - 12, 32, theme.accent, 7);
      ctx.restore();
      /* Selo redondo FORA do canto inferior direito, na diagonal e com
         folga real do card (nunca centrado sobre o canto arredondado). */
      var rr = 28, rgap = 12;
      var rcx = cardX + cardSize + rgap + rr, rcy = cardY + cardSize + rgap + rr;
      ctx.save();
      ctx.fillStyle = theme.accent;
      ctx.beginPath(); ctx.arc(rcx, rcy, rr, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(rcx, rcy, rr - 8, 0, Math.PI * 2); ctx.stroke();
      diamond(ctx, rcx, rcy, 10, '#FFFFFF', 1);
      ctx.restore();
    } else if (model === 'faixa-inferior') {
      ctx.shadowColor = 'rgba(0,0,0,0.20)'; ctx.shadowBlur = 28; ctx.shadowOffsetY = 8;
      ctx.fillStyle = theme.card;
      roundRectPath(ctx, cardX, cardY, cardSize, cardSize, 28); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      /* Faixa de assinatura na margem inferior do card (abaixo da quiet zone). */
      ctx.fillStyle = theme.accent;
      roundRectPath(ctx, cardX, cardY + cardSize - 28, cardSize, 28, 6); ctx.fill();
      for (var fx = cardX + 60; fx < cardX + cardSize - 30; fx += 90) {
        diamond(ctx, fx, cardY + cardSize - 14, 8, '#FFFFFF', 0.95);
      }
      ctx.restore();
    } else { /* faixa-lateral */
      ctx.shadowColor = 'rgba(0,0,0,0.22)'; ctx.shadowBlur = 34; ctx.shadowOffsetY = 10;
      ctx.fillStyle = theme.card;
      roundRectPath(ctx, cardX, cardY, cardSize, cardSize, 28); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      /* faixa vertical na margem esquerda do card (fora da quiet zone do QR) */
      ctx.fillStyle = theme.accent;
      roundRectPath(ctx, cardX, cardY, 28, cardSize, 6); ctx.fill();
      ctx.fillStyle = theme.pillText;
      ctx.font = '900 22px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var n = 7;
      for (var i = 0; i < n; i++) {
        var cy = cardY + (cardSize / n) * (i + 0.5);
        diamond(ctx, cardX + 14, cy, 8, theme.pillText, 1);
      }
      /* assinatura: filete inferior */
      ctx.fillStyle = theme.accent;
      ctx.fillRect(cardX + 28, cardY + cardSize - 16, cardSize - 28, 16);
      ctx.restore();
    }
    return model;
  }

  /* Decoracao pos-QR que outras molduras pedem (selo na borda, sem tocar a quiet zone).
     Halo branco de 8 px entre o preenchimento e o filete do card: folga real. */
  function drawQrPost(ctx, modelId, theme, cardX, cardY, cardSize) {
    if (findQrModel(modelId).id !== 'cantos-selo') return;
    var cx = cardX + cardSize / 2, cy = cardY + cardSize;
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(cx, cy, 40, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = theme.accent;
    ctx.beginPath(); ctx.arc(cx, cy, 32, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 18px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('PIX', cx, cy + 1);
    ctx.restore();
  }

  /* Desenha os modulos reais do QR (de uma string) com quiet zone de 4 modulos em branco. */
  function drawQrFromText(ctx, text, cx, cy, boxSize) {
    if (typeof global.qrcode !== 'function') throw new Error('Biblioteca de QR Code não carregada (vendor/).');
    var qr = global.qrcode(0, 'M'); /* tipo 0 = automatico */
    qr.addData(text, 'Byte');
    qr.make();
    var count = qr.getModuleCount();
    var quiet = 4;
    var totalModules = count + quiet * 2;
    var modulePx = Math.max(2, Math.floor(boxSize / totalModules));
    var qrPx = modulePx * totalModules;
    var x0 = Math.round(cx - qrPx / 2), y0 = Math.round(cy - qrPx / 2);

    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x0, y0, qrPx, qrPx); /* quiet zone */
    ctx.fillStyle = '#000000';
    for (var r = 0; r < count; r++) {
      for (var c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          ctx.fillRect(x0 + (c + quiet) * modulePx, y0 + (r + quiet) * modulePx, modulePx, modulePx);
        }
      }
    }
    ctx.restore();
    return { modules: count, qrPx: qrPx };
  }

  /* Encaixa QR puro enviado pelo usuario sobre fundo branco, com margem minima (quiet zone visual). */
  function drawQrFromImage(ctx, img, cx, cy, boxSize) {
    var pad = Math.round(boxSize * 0.06); /* >= ~24 px de respiro branco */
    var avail = boxSize - pad * 2;
    var scale = Math.min(avail / img.naturalWidth, avail / img.naturalHeight);
    var dw = Math.max(1, Math.round(img.naturalWidth * scale));
    var dh = Math.max(1, Math.round(img.naturalHeight * scale));
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(Math.round(cx - boxSize / 2), Math.round(cy - boxSize / 2), boxSize, boxSize);
    ctx.imageSmoothingEnabled = scale < 1;
    ctx.drawImage(img, Math.round(cx - dw / 2), Math.round(cy - dh / 2), dw, dh);
    ctx.restore();
  }

  function drawPlaceholder(ctx, cx, cy, boxSize, theme) {
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    var s = boxSize;
    ctx.fillRect(Math.round(cx - s / 2), Math.round(cy - s / 2), s, s);
    ctx.strokeStyle = theme.accent; ctx.lineWidth = 6;
    ctx.setLineDash([22, 16]);
    roundRectPath(ctx, cx - s / 2 + 10, cy - s / 2 + 10, s - 20, s - 20, 24);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = theme.sub;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var bodyFont = (global.PRESETS ? PRESETS.fonts.body : 'Arial');
    ctx.font = '700 40px ' + bodyFont;
    ctx.fillText('QR CODE', cx, cy - 26);
    ctx.font = '400 30px ' + bodyFont;
    ctx.fillText('preencha a chave ou envie um QR', cx, cy + 30);
    ctx.restore();
  }

  /* Packs locais (./assets/niche-packs/): PNGs COLORIDOS do manifest.json,
     desenhados como camada principal de decoracao, fora da area util do QR.
     Sem pack carregado/desativado, o ornamento procedural em Canvas e o fallback. */
  function packImageReady(img) {
    return !!(img && (img.naturalWidth || img.width));
  }

  /* Le ./assets/niche-packs/manifest.json via fetch; se o navegador bloquear
     (ex.: file:// sem servidor), usa o fallback embutido NICHE_PACK_MANIFEST_EMBEDDED
     (./assets/niche-packs/manifest.js, carregado como script classico). */
  var packManifestPromise = null;
  function loadPackManifest(url) {
    if (packManifestPromise) return packManifestPromise;
    var target = url || './assets/niche-packs/manifest.json';
    packManifestPromise = Promise.resolve()
      .then(function () {
        if (typeof fetch !== 'function') throw new Error('fetch indisponivel');
        return fetch(target);
      })
      .then(function (resp) {
        if (!resp || !resp.ok) throw new Error('manifest nao acessivel');
        return resp.json();
      })
      .catch(function () { return null; })
      .then(function (data) {
        if (data && data.itens) return data;
        return global.NICHE_PACK_MANIFEST_EMBEDDED || null;
      });
    return packManifestPromise;
  }

  function packFolderForNiche(nicheId) {
    return nicheId === 'assistencia' ? 'assistencia-tecnica' : nicheId;
  }

  /* Entradas do manifest para o nicho + variante de cor (com fallback p/ principal). */
  function pickPackEntries(manifest, nicheId, variant) {
    if (!manifest || !manifest.itens) return [];
    var folder = packFolderForNiche(nicheId);
    var list = manifest.itens.filter(function (e) { return e.nicho === folder && e.variante === variant; });
    if (!list.length) {
      list = manifest.itens.filter(function (e) { return e.nicho === folder && e.variante === 'principal'; });
    }
    return list;
  }

  function drawPackLayer(ctx, img, x, y, w, h, alpha) {
    if (!packImageReady(img)) return false;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, x, y, w, h);
    ctx.restore();
    return true;
  }

  function hasPackImages(state) {
    var raw = (state && state.packImages) || {};
    var keys = Object.keys(raw);
    for (var i = 0; i < keys.length; i++) if (packImageReady(raw[keys[i]])) return true;
    return false;
  }

  /* Camadas do pack colorido do nicho. Retorna { divider, any, mode, allowOrnament, allowDivider }:
     any=true quando qualquer PNG do pack foi desenhado; o modo (nenhum/cantos/divisoria/completo)
     e o cabecalho filtram quais posicoes entram, sem amarrar todos os enfeites juntos. */
  function drawPackLayers(ctx, state, theme) {
    var plan = decorPlan(state);
    var info = {
      divider: false, any: false, mode: plan.mode,
      allowOrnament: plan.allowOrnament, allowDivider: plan.allowDivider
    };
    var allowed = plan.allowed;
    if (!Object.keys(allowed).length) return info;
    /* app.js guarda as imagens pelo `tipo` do manifest (pt-BR); aceita tambem
       as chaves antigas em ingles para compatibilidade. */
    var raw = state.packImages || {};
    var pack = {
      motif: raw.motivo || raw.motif,
      corner: raw.cantoneira || raw.corner,
      divider: raw.divisoria || raw.divider,
      seal: raw.selo || raw.seal,
      faixa: raw.faixa,
      detalhe: raw.detalhe,
      faixaTopo: raw['faixa-topo'] || raw.faixatopo,
      cantoInf: raw.cantoinf || raw.cantoInf
    };
    /* Todas as posicoes ficam DENTRO da margem segura (SAFE..W-SAFE x SAFE..H-SAFE):
       nenhum PNG cruza as molduras externas (< SAFE) nem e cortado pela borda de 10x15.
       O clip no retangulo seguro e a garantia extra contra desenhos que vazam do PNG. */
    ctx.save();
    if (typeof ctx.rect === 'function' && typeof ctx.clip === 'function') {
      ctx.beginPath();
      ctx.rect(SAFE, SAFE, W - SAFE * 2, H - SAFE * 2);
      ctx.clip();
    }
    /* canto superior esquerdo (cantoneira), encostando na margem segura */
    if (allowed.corner) info.any = drawPackLayer(ctx, pack.corner, SAFE, SAFE, 300, 300, 0.55) || info.any;
    /* motivo no canto inferior direito, espelhado, terminando na margem segura */
    if (allowed.motif && packImageReady(pack.motif)) {
      ctx.save();
      ctx.translate(W - SAFE, H - SAFE);
      ctx.scale(-1, -1);
      ctx.globalAlpha = 0.50;
      ctx.drawImage(pack.motif, 0, 0, 330, 330);
      ctx.restore();
      info.any = true;
    }
    /* divisoria entre o titulo e o QR, terminando 8 px acima do card (cardY=500) */
    if (allowed.divider) {
      info.divider = drawPackLayer(ctx, pack.divider, Math.round(W / 2 - 310), 447, 620, 45, 0.95);
      info.any = info.divider || info.any;
    }
    /* selo discreto no rodape, canto direito, com 8 px de folga da margem segura */
    if (allowed.seal) info.any = drawPackLayer(ctx, pack.seal, W - SAFE - 100, H - SAFE - 100, 92, 92, 0.70) || info.any;
    /* detalhe tematico no canto superior direito, dentro da margem segura */
    if (allowed.detalhe) info.any = drawPackLayer(ctx, pack.detalhe, W - SAFE - 200, SAFE, 200, 200, 0.55) || info.any;
    /* faixa padronizada na faixa inferior, terminando na margem segura */
    if (allowed.faixa) info.any = drawPackLayer(ctx, pack.faixa, Math.round(W / 2 - 450), H - SAFE - 110, 900, 110, 0.50) || info.any;
    /* faixa superior do pack (nichos prioritarios), abaixo da margem segura e acima do titulo */
    if (allowed.faixaTopo) info.any = drawPackLayer(ctx, pack.faixaTopo, Math.round(W / 2 - 450), SAFE, 900, 72, 0.50) || info.any;
    /* cantoneira inferior (PNG ja espelhado no arquivo) no canto inferior direito */
    if (allowed.cantoInf) info.any = drawPackLayer(ctx, pack.cantoInf, W - SAFE - 300, H - SAFE - 300, 300, 300, 0.50) || info.any;
    ctx.restore();
    return info;
  }

  /*
   * state: { theme, nicheLabel, tagline, displayKey, holderName, bank, amountLabel,
   *          qrMode:'emv'|'upload', qrModel, payload, uploadImage, packImages? }
   * Desenha em ctx (canvas offscreen ou de pre-visualizacao). Retorna info do QR.
   */
  function drawPoster(ctx, state) {
    var theme = state.theme;
    var bodyFont = (global.PRESETS ? PRESETS.fonts.body : 'Arial, sans-serif');

    ctx.clearRect(0, 0, W, H);
    var grad = ctx.createLinearGradient(0, 0, W * 0.4, H);
    grad.addColorStop(0, theme.bg); grad.addColorStop(1, theme.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    drawPanelStyle(ctx, state.panelStyle, theme);

    /* Pack colorido do nicho e a decoracao principal; o ornamento procedural
       do Canvas so entra como fallback sem pack (ausente/desativado). O modo
       de pack e o estilo de cabecalho decidem quais posicoes aparecem. */
    var plan = decorPlan(state);
    var packInfo = drawPackLayers(ctx, state, theme);
    if (packInfo.allowOrnament && !packInfo.any && !hasPackImages(state)) {
      drawOrnament(ctx, theme);
    }

    /* Cabecalho / titulo: seis composicoes distintas, sem sobrepor icone e texto.
       Os cabecalhos fazem save/restore e restauram o textAlign anterior; fixar
       'center' aqui (e de novo no rodape) impede texto vazando alinhado a esquerda. */
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; setTracking(ctx, 0);
    var headerId = drawHeader(ctx, state, theme, bodyFont);
    if (findPanelStyle(state.panelStyle).id === 'moldura-poster-tag') {
      drawPosterTag(ctx, theme, headerId);
    }

    if (plan.allowDivider && !packInfo.divider) {
      /* Filete com losango central: separa o titulo do QR sem tocar o card. */
      ctx.save();
      ctx.strokeStyle = theme.accent; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(W / 2 - 270, 478); ctx.lineTo(W / 2 - 26, 478); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(W / 2 + 26, 478); ctx.lineTo(W / 2 + 270, 478); ctx.stroke();
      diamond(ctx, W / 2, 478, 15, theme.accent, 1);
      ctx.restore();
    }

    /* Cartao do QR conforme o modelo escolhido (quiet zone preservada em todos). */
    var qrBox = 620, cardPad = 42;
    var cardSize = qrBox + cardPad * 2;
    var cardX = Math.round(W / 2 - cardSize / 2);
    var cardY = 500;
    var qrCx = W / 2, qrCy = cardY + cardSize / 2;
    var qrModel = findQrModel(state.qrModel).id;

    drawQrFrame(ctx, qrModel, theme, cardX, cardY, cardSize);

    var qrInfo = null;
    if (state.qrMode === 'upload' && state.uploadImage) {
      drawQrFromImage(ctx, state.uploadImage, qrCx, qrCy, qrBox);
    } else if (state.qrMode !== 'upload' && state.payload) {
      qrInfo = drawQrFromText(ctx, state.payload, qrCx, qrCy, qrBox);
    } else {
      drawPlaceholder(ctx, qrCx, qrCy, qrBox, theme);
    }
    drawQrPost(ctx, qrModel, theme, cardX, cardY, cardSize);
    if (qrInfo) qrInfo.model = qrModel;

    /* Rodape em BLOCO ISOLADO (save/restore): chave em destaque, titular e selo
       discreto do banco (sem cor de marca). Nada do que cabecalhos, molduras,
       packs ou ornamentos fizeram com o contexto (textAlign, letterSpacing,
       transform via translate/scale/rotate) pode vazar para ca: o bloco comeca
       com a identidade e o estado padrao explicitos e termina restaurando tudo. */
    ctx.save();
    if (typeof ctx.setTransform === 'function') ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    try { ctx.letterSpacing = '0px'; } catch (e) { /* navegador sem suporte ignora */ }
    try { ctx.direction = 'ltr'; } catch (e) { /* navegador sem suporte ignora */ }
    var canvasW = (ctx.canvas && typeof ctx.canvas.width === 'number' && ctx.canvas.width > 0)
      ? ctx.canvas.width : W;
    var posterCx = canvasW / 2;
    var y = cardY + cardSize + 78;
    var footerLabel = state.amountLabel ? ('CHAVE PIX  •  ' + state.amountLabel) : 'CHAVE PIX';
    ctx.fillStyle = theme.sub;
    fitFont(ctx, footerLabel, W - SAFE * 2 - 80, 34, '700', bodyFont);
    ctx.fillText(footerLabel, posterCx, y);

    /* Chave dentro da pilula: largura medida com measureText, fonte reduzida ate
       caber, pilula limitada a margem segura e clip() na pilula — o texto nunca
       escapa para fora da caixa nem encosta nas bordas laterais. */
    var keyText = state.displayKey || '—';
    var keyPadX = 36;
    var maxKeyWidth = W - SAFE * 2 - 32;
    var keySize = fitFont(ctx, keyText, maxKeyWidth - keyPadX * 2, 62, '800', bodyFont);
    var keyTextW = ctx.measureText(keyText).width;
    while (keyTextW > maxKeyWidth - keyPadX * 2 && keySize > 12) {
      keySize -= 1;
      ctx.font = '800 ' + keySize + 'px ' + bodyFont;
      keyTextW = ctx.measureText(keyText).width;
    }
    var keyWidth = Math.min(maxKeyWidth, keyTextW + keyPadX * 2);
    var keyHeight = keySize + 44;
    var keyX = Math.round(posterCx - keyWidth / 2);
    var keyY = Math.round(y + 34);
    ctx.save();
    roundRectPath(ctx, keyX, keyY, Math.round(keyWidth), keyHeight, 22);
    if (typeof ctx.clip === 'function') ctx.clip();
    ctx.fillStyle = theme.pillBg;
    ctx.fillRect(keyX, keyY, Math.round(keyWidth), keyHeight);
    ctx.fillStyle = theme.pillText;
    ctx.font = '800 ' + keySize + 'px ' + bodyFont;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    try { ctx.letterSpacing = '0px'; } catch (e) { /* navegador sem suporte ignora */ }
    ctx.fillText(keyText, posterCx, keyY + keyHeight / 2 + 2);
    ctx.restore();

    var infoY = y + 34 + keyHeight + 52;
    ctx.fillStyle = theme.ink;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var nameText = (state.holderName || '').trim();
    if (nameText) {
      fitFont(ctx, nameText, W - SAFE * 2 - 40, 46, '700', bodyFont);
      ctx.fillText(nameText, posterCx, infoY);
    }

    var bank = (state.bank || '').trim().toUpperCase();
    if (bank) {
      var bankText = 'BANCO  •  ' + bank;
      var bankSize = fitFont(ctx, bankText, W - SAFE * 2 - 120, 30, '700', bodyFont);
      var bankWidth = ctx.measureText(bankText).width + 52;
      var bankHeight = bankSize + 26;
      var bankY = infoY + 54;
      if (bankY + bankHeight <= H - SAFE - 6) {
        ctx.save();
        ctx.strokeStyle = theme.bankText; ctx.lineWidth = 3; ctx.globalAlpha = 0.85;
        roundRectPath(ctx, posterCx - bankWidth / 2, bankY, bankWidth, bankHeight, bankHeight / 2);
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = theme.bankText;
        ctx.font = '700 ' + bankSize + 'px ' + bodyFont;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(bankText, posterCx, bankY + bankHeight / 2 + 1);
      }
    }
    ctx.restore(); /* fim do bloco isolado do rodape */

    return { width: W, height: H, qr: qrInfo, panelStyle: findPanelStyle(state.panelStyle).id };
  }

  function createPosterCanvas(state) {
    var canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    drawPoster(canvas.getContext('2d'), state);
    return canvas;
  }

  function canvasToPngDownload(canvas, filename) {
    return new Promise(function (resolve, reject) {
      if (typeof canvas.toBlob !== 'function') {
        try { triggerDownload(canvas.toDataURL('image/png'), filename); resolve(); }
        catch (err) { reject(err); }
        return;
      }
      try {
        canvas.toBlob(function (blob) {
          if (!blob) { reject(new Error('Falha ao gerar o PNG.')); return; }
          var url = URL.createObjectURL(blob);
          triggerDownload(url, filename);
          setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
          resolve();
        }, 'image/png');
      } catch (err) {
        reject(err); /* canvas "sujo" (ex.: origem file:// restrita) lanca SecurityError */
      }
    });
  }

  function downloadPng(state, filename) {
    if ((state.qrMode === 'upload' && !state.uploadImage) ||
        (state.qrMode !== 'upload' && !state.payload)) {
      return Promise.reject(new Error('QR Code ausente: preencha uma chave válida ou envie uma imagem de QR Code.'));
    }
    var hasPacks = !!(state.packImages && Object.keys(state.packImages).length);
    try {
      return canvasToPngDownload(createPosterCanvas(state), filename).catch(function (err) {
        /* Fallback automatico: sem os PNGs de pack (ornamento em Canvas), nunca sem exportar. */
        if (hasPacks) {
          var bare = {};
          Object.keys(state).forEach(function (k) { bare[k] = state[k]; });
          bare.packImages = null;
          return canvasToPngDownload(createPosterCanvas(bare), filename);
        }
        throw err;
      });
    } catch (err) {
      if (hasPacks) {
        var bareState = {};
        Object.keys(state).forEach(function (k) { bareState[k] = state[k]; });
        bareState.packImages = null;
        return canvasToPngDownload(createPosterCanvas(bareState), filename);
      }
      return Promise.reject(err);
    }
  }

  function triggerDownload(url, filename) {
    var a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
  }

  global.Render = {
    WIDTH: W, HEIGHT: H, SAFE: SAFE,
    QR_MODELS: QR_MODELS,
    findQrModel: findQrModel,
    PANEL_STYLES: PANEL_STYLES,
    findPanelStyle: findPanelStyle,
    HEADER_STYLES: HEADER_STYLES,
    findHeaderStyle: findHeaderStyle,
    PACK_MODES: PACK_MODES,
    findPackMode: findPackMode,
    drawPanelStyle: drawPanelStyle,
    drawPoster: drawPoster,
    createPosterCanvas: createPosterCanvas,
    downloadPng: downloadPng,
    /* expostos para testes */
    _drawQrFromText: drawQrFromText,
    _drawQrFromImage: drawQrFromImage,
    _drawQrFrame: drawQrFrame,
    _drawQrPost: drawQrPost,
    _drawPackLayers: drawPackLayers,
    _drawHeader: drawHeader,
    _drawPosterTag: drawPosterTag,
    _decorPlan: decorPlan,
    loadPackManifest: loadPackManifest,
    pickPackEntries: pickPackEntries,
    packFolderForNiche: packFolderForNiche
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.Render;
})(typeof window !== 'undefined' ? window : globalThis);
