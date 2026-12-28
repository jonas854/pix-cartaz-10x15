/* Pix EMV/BRCode: normalizacao de chave, payload e CRC16-CCITT. Sem dependencias. */
(function (global) {
  'use strict';

  function onlyDigits(s) { return String(s || '').replace(/\D/g, ''); }

  function stripAccents(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  /* Merchant Name/City do EMV: maiusculas, sem acento, espaco simples. */
  function normalizeEmvText(s, maxLen) {
    var clean = stripAccents(s || '')
      .toUpperCase()
      .replace(/[^A-Z0-9 ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return clean.slice(0, maxLen);
  }

  function validCpf(digits) {
    if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) return false;
    var sum = 0, i, r;
    for (i = 0; i < 9; i++) sum += Number(digits[i]) * (10 - i);
    r = (sum * 10) % 11; if (r === 10) r = 0;
    if (r !== Number(digits[9])) return false;
    sum = 0;
    for (i = 0; i < 10; i++) sum += Number(digits[i]) * (11 - i);
    r = (sum * 10) % 11; if (r === 10) r = 0;
    return r === Number(digits[10]);
  }

  function validCnpj(digits) {
    if (digits.length !== 14 || /^(\d)\1{13}$/.test(digits)) return false;
    function check(len, weights) {
      var sum = 0, i;
      for (i = 0; i < len; i++) sum += Number(digits[i]) * weights[i];
      var m = sum % 11;
      return (m < 2 ? 0 : 11 - m) === Number(digits[len]);
    }
    return check(12, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) &&
           check(13, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  }

  function formatCpf(d) {
    return d.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  }
  function formatCnpj(d) {
    return d.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
  }
  function formatPhone(d) {
    /* d com DDD, sem codigo do pais: 10 ou 11 digitos. */
    if (d.length === 11) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
    if (d.length === 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    return d;
  }

  /* Mascara visual enquanto digita (nao e a forma enviada ao EMV). */
  function maskKey(type, raw) {
    var d = onlyDigits(raw);
    if (type === 'cpf') {
      d = d.slice(0, 11);
      return d.replace(/(\d{3})(\d)/, '$1.$2')
              .replace(/(\d{3})(\d)/, '$1.$2')
              .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    }
    if (type === 'cnpj') {
      d = d.slice(0, 14);
      return d.replace(/(\d{2})(\d)/, '$1.$2')
              .replace(/(\d{3})(\d)/, '$1.$2')
              .replace(/(\d{3})(\d)/, '$1.$2')
              .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
    }
    if (type === 'telefone') {
      var hasPlus = String(raw || '').trim().indexOf('+') === 0;
      var dd = d;
      if (dd.indexOf('55') === 0 && dd.length > 11) dd = dd.slice(2);
      dd = dd.slice(0, 11);
      var out = formatPhone(dd);
      return hasPlus ? '+55 ' + out : out;
    }
    if (type === 'email') return String(raw || '').trim();
    if (type === 'aleatoria') return String(raw || '').trim().toLowerCase();
    return String(raw || '');
  }

  /*
   * Normaliza para o EMV e valida.
   * Retorna { ok, errors:{key}, emvKey, displayKey }
   */
  function normalizeKey(type, raw) {
    var value = String(raw || '').trim();
    var result = { ok: false, errors: {}, emvKey: '', displayKey: value };
    if (!value) { result.errors.key = 'Informe a chave Pix.'; return result; }

    if (type === 'cpf') {
      var cpf = onlyDigits(value);
      result.displayKey = cpf.length === 11 ? formatCpf(cpf) : value;
      if (!validCpf(cpf)) result.errors.key = 'CPF inválido (use 11 dígitos válidos).';
      else { result.ok = true; result.emvKey = cpf; }
      return result;
    }
    if (type === 'cnpj') {
      var cnpj = onlyDigits(value);
      result.displayKey = cnpj.length === 14 ? formatCnpj(cnpj) : value;
      if (!validCnpj(cnpj)) result.errors.key = 'CNPJ inválido (use 14 dígitos válidos).';
      else { result.ok = true; result.emvKey = cnpj; }
      return result;
    }
    if (type === 'telefone') {
      var tel = onlyDigits(value);
      if (tel.indexOf('55') === 0 && (tel.length === 12 || tel.length === 13)) tel = tel.slice(2);
      result.displayKey = formatPhone(tel);
      if (tel.length !== 10 && tel.length !== 11) {
        result.errors.key = 'Telefone inválido (DDD + número, 10 ou 11 dígitos).';
      } else if (tel.length === 11 && tel[2] !== '9') {
        result.errors.key = 'Celular com DDD deve ter 9 dígitos (11 no total).';
      } else { result.ok = true; result.emvKey = '+55' + tel; }
      return result;
    }
    if (type === 'email') {
      var email = value.toLowerCase();
      result.displayKey = email;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 77) {
        result.errors.key = 'E-mail inválido para chave Pix.';
      } else { result.ok = true; result.emvKey = email; }
      return result;
    }
    if (type === 'aleatoria') {
      var uuid = value.toLowerCase();
      result.displayKey = uuid;
      if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(uuid)) {
        result.errors.key = 'Chave aleatória inválida (formato UUID).';
      } else { result.ok = true; result.emvKey = uuid; }
      return result;
    }
    result.errors.key = 'Tipo de chave desconhecido.';
    return result;
  }

  function crc16Ccitt(str) {
    var crc = 0xFFFF, i, j, byte;
    for (i = 0; i < str.length; i++) {
      byte = str.charCodeAt(i) & 0xFF;
      crc ^= (byte << 8);
      for (j = 0; j < 8; j++) {
        crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) : (crc << 1);
        crc &= 0xFFFF;
      }
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
  }

  function tlv(id, value) {
    return id + String(value.length).padStart(2, '0') + value;
  }

  function parseAmount(raw) {
    if (raw === '' || raw === null || raw === undefined) return { ok: true, amount: '' };
    var n = String(raw).replace(/\s+/g, '').replace(',', '.');
    if (!/^\d+(\.\d{1,2})?$/.test(n)) return { ok: false, amount: '', error: 'Valor inválido (ex.: 25,90).' };
    var num = Number(n);
    if (!(num > 0) || num > 999999999) return { ok: false, amount: '', error: 'Valor deve ser maior que zero.' };
    return { ok: true, amount: num.toFixed(2) };
  }

  /*
   * opts: { keyType, keyRaw, name, city, amountRaw }
   * Retorna { ok, errors, payload, emvKey, displayKey, merchantName, merchantCity, amount }
   */
  function buildPayload(opts) {
    var out = { ok: false, errors: {}, payload: '', emvKey: '', displayKey: '',
                merchantName: '', merchantCity: '', amount: '' };

    var key = normalizeKey(opts.keyType, opts.keyRaw);
    if (key.errors.key) out.errors.key = key.errors.key;
    out.emvKey = key.emvKey; out.displayKey = key.displayKey;

    var name = normalizeEmvText(opts.name, 25);
    if (!name) out.errors.name = 'Informe o nome do titular / da loja.';
    out.merchantName = name;

    out.merchantCity = normalizeEmvText(opts.city || 'TEODORO SAMPAIO', 15) || 'TEODORO SAMPAIO';

    var amount = parseAmount(opts.amountRaw);
    if (!amount.ok) out.errors.amount = amount.error;
    out.amount = amount.amount;

    if (Object.keys(out.errors).length) return out;

    var merchantAccountInfo =
      tlv('00', 'br.gov.bcb.pix') +
      tlv('01', out.emvKey) +
      tlv('02', '***');

    var payload =
      tlv('00', '01') +
      tlv('01', '11') +
      tlv('26', merchantAccountInfo) +
      tlv('52', '0000') +
      tlv('53', '986') +
      (out.amount ? tlv('54', out.amount) : '') +
      tlv('58', 'BR') +
      tlv('59', out.merchantName) +
      tlv('60', out.merchantCity) +
      tlv('62', tlv('05', '***')) +
      '6304';
    payload += crc16Ccitt(payload);

    out.payload = payload;
    out.ok = true;
    return out;
  }

  var api = {
    onlyDigits: onlyDigits,
    stripAccents: stripAccents,
    normalizeEmvText: normalizeEmvText,
    normalizeKey: normalizeKey,
    maskKey: maskKey,
    formatPhone: formatPhone,
    crc16Ccitt: crc16Ccitt,
    parseAmount: parseAmount,
    buildPayload: buildPayload
  };
  global.PixEMV = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
