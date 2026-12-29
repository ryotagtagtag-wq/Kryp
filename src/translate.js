'use strict';

const fs = require('node:fs');
const path = require('node:path');

const LEXICON_PATH = path.join(__dirname, '..', 'lexicon', 'lexicon.json');

// Digit -> prefix
const PREFIX_BY_DIGIT = { '0': 'Nul', '1': 'Zul', '2': 'Vek', '3': 'Tor' };
// Prefix -> word length in digits
const LENGTH_BY_PREFIX = { Nul: 2, Zul: 4, Vek: 6, Tor: 8 };

// Suffix combination order (stem -> tai -> nai -> masu -> ta)
const SUFFIX_ORDER = ['たい', 'ない', 'ます', 'た'];

function loadLexicon() {
  const raw = fs.readFileSync(LEXICON_PATH, 'utf8');
  return JSON.parse(raw);
}

function buildMaps(lexicon) {
  const byCode = new Map(); // code -> entry
  const byJa = new Map(); // ja -> entry (direct surface)
  const surfaceToConj = new Map(); // surface -> { code, suffixCodes[] }
  const conjToSurface = new Map(); // code + '|' + suffixCodes.join('|') -> surface

  const suffixCodeByJa = new Map();
  const jaBySuffixCode = new Map();

  for (const entry of lexicon) {
    byCode.set(entry.code, entry);
    if (entry.pos === 'particle' || entry.pos === 'noun' || entry.pos === 'verb' ||
        entry.pos === 'i-adjective' || entry.pos === 'na-adjective' ||
        entry.pos === 'adverb' || entry.pos === 'greeting' ||
        entry.pos === 'pronoun' || entry.pos === 'question-word') {
      // direct content surface
      if (!byJa.has(entry.ja) || entry.ja.length > byJa.get(entry.ja).ja.length) {
        byJa.set(entry.ja, entry);
      }
    }
    if (entry.pos === 'suffix' || entry.pos === 'sentence-final') {
      suffixCodeByJa.set(entry.ja, entry.code);
      jaBySuffixCode.set(entry.code, entry.ja);
    }
  }

  // Register single suffixes and dictionary forms into conjugation tables
  for (const entry of lexicon) {
    if (entry.pos === 'verb') {
      const f = entry.forms || {};
      registerConj(entry.code, f.dictionary || entry.ja, []);
      if (f.nai) registerConj(entry.code, f.nai, [suffixCodeByJa.get('ない')]);
      if (f.ta) registerConj(entry.code, f.ta, [suffixCodeByJa.get('た')]);
      if (f.te) registerConj(entry.code, f.te, [suffixCodeByJa.get('て')]);
      if (f.tai) registerConj(entry.code, f.tai, [suffixCodeByJa.get('たい')]);
    }
    // direct surface -> own code (for particles/content)
    surfaceToConj.set(entry.ja, { code: entry.code, suffixCodes: [] });
    conjToSurface.set(entry.code + '|', entry.ja);
  }

  // Multi-suffix conjugation extras (stem -> tai -> nai -> masu -> ta)
  // tai + nai
  for (const entry of lexicon) {
    if (entry.pos !== 'verb') continue;
    const f = entry.forms || {};
    if (!f.tai) continue;
    const stem = verbStem(entry.ja, f.dictionary || entry.ja);
    const taiNai = stem + 'たくない';
    const taiNaiTa = stem + 'たくなかった';
    const naiCode = suffixCodeByJa.get('ない');
    const taiCode = suffixCodeByJa.get('たい');
    const taCode = suffixCodeByJa.get('た');
    const masuCode = suffixCodeByJa.get('ます');
    registerConj(entry.code, taiNai, [taiCode, naiCode]);
    registerConj(entry.code, taiNaiTa, [taiCode, naiCode, taCode]);
    // nai + masu -> ません
    const naiMasu = stem + 'ません';
    registerConj(entry.code, naiMasu, [naiCode, masuCode]);
  }

  // Manual extras for forms not derivable generically
  const extras = [
    { surface: '行きません', code: '201001', suffixes: ['1100', '1102'] }, // 行く + ない + ます
    { surface: 'いらっしゃい', code: '205013', suffixes: [] },
  ];
  for (const e of extras) {
    registerConj(e.code, e.surface, e.suffixes.map(s => suffixCodeByJa.get(s)));
  }

  return { byCode, byJa, surfaceToConj, conjToSurface, suffixCodeByJa, jaBySuffixCode };

  function registerConj(code, surface, suffixCodes) {
    if (!surface) return;
    // keep longest surface per code
    const prev = surfaceToConj.get(surface);
    if (!prev || prev.suffixCodes.length < suffixCodes.length) {
      surfaceToConj.set(surface, { code, suffixCodes });
    }
    conjToSurface.set(code + '|' + suffixCodes.join('|'), surface);
  }
}

// Approximate verb stem: strip final u/vowel row. Handles ichidan (ru) and common godan.
function verbStem(dictionary, form) {
  // ichidan: ends in 'る' with preceding i/e vowel sound -> strip 'る'
  if (dictionary.endsWith('る') && dictionary.length >= 2) {
    const before = dictionary[dictionary.length - 2];
    if (before === 'い' || before === 'え') {
      return dictionary.slice(0, -1);
    }
  }
  // godan i-stem approximations
  const godanI = {
    行く: '行き', 話す: '話し', 待つ: '待ち', 会う: '会い', 知る: '知り',
    思う: '思い', 使う: '使い', 書く: '書き', 読む: '読み', 聞く: '聞き',
    遊ぶ: '遊び', 働く: '働き', 買う: '買い', 売る: '売り', 作る: '作り',
    壊れる: '壊れ', 来る: '来', する: 'し',
  };
  if (godanI[dictionary]) return godanI[dictionary];
  // fallback: strip last char
  return dictionary.slice(0, -1);
}

function tokenizeJa(text, surfaceToConj) {
  const tokens = [];
  let i = 0;
  const punct = new Set(['、', '。', '？', '?', '！', '!', ',', '.', ' ', '\t']);
  while (i < text.length) {
    if (punct.has(text[i])) {
      tokens.push(text[i]);
      i++;
      continue;
    }
    let bestLen = 0;
    for (let len = text.length - i; len >= 1; len--) {
      if (surfaceToConj.has(text.slice(i, i + len))) {
        bestLen = len;
        break;
      }
    }
    if (bestLen > 0) {
      tokens.push(text.slice(i, i + bestLen));
      i += bestLen;
    } else {
      // group consecutive unregistered chars
      let j = i;
      while (j < text.length && !punct.has(text[j])) {
        let any = false;
        for (let len = text.length - j; len >= 1; len--) {
          if (surfaceToConj.has(text.slice(j, j + len))) { any = true; break; }
        }
        if (any) break;
        j++;
      }
      tokens.push('〔未登録：' + text.slice(i, j) + '〕');
      i = j;
    }
  }
  return tokens;
}

function translateJaToKryp(text, maps) {
  const { surfaceToConj, byCode, jaBySuffixCode } = maps;
  const tokens = tokenizeJa(text, surfaceToConj);
  const warnings = [];
  const parts = [];
  for (const tok of tokens) {
    if (tok.startsWith('〔未登録：') && tok.endsWith('〕')) {
      parts.push(tok);
      warnings.push(tok.slice(5, -1));
      continue;
    }
    const conj = surfaceToConj.get(tok);
    if (!conj) { parts.push(tok); continue; }
    parts.push(conj.code);
    for (const sc of conj.suffixCodes) parts.push(sc);
  }
  return { result: parts.join(' '), warnings };
}

function tokenizeKryp(text) {
  const tokens = [];
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (ch === ' ' || ch === '｜' || ch === '\t' || ch === '\n' || ch === '\r') { i++; continue; }
    if (PREFIX_BY_DIGIT[ch]) {
      const len = LENGTH_BY_PREFIX[PREFIX_BY_DIGIT[ch]];
      const code = text.slice(i, i + len);
      if (code.length === len) {
        tokens.push({ type: 'code', value: code });
        i += len;
        continue;
      }
    }
    // literal punctuation / other char passed through
    tokens.push({ type: 'literal', value: ch });
    i++;
  }
  return tokens;
}

function renderConj(entry, suffixCodes, jaBySuffixCode) {
  if (suffixCodes.length === 0) return entry.ja;
  const key = entry.code + '|' + suffixCodes.join('|');
  // handled by caller via conjToSurface map; here we only render simple adj + suffix
  let out = entry.ja;
  for (const sc of suffixCodes) out += jaBySuffixCode.get(sc) || '';
  return out;
}

function translateKrypToJa(text, maps) {
  const { byCode, conjToSurface, jaBySuffixCode } = maps;
  const codes = tokenizeKryp(text);
  const out = [];
  let i = 0;
  while (i < codes.length) {
    const tok = codes[i];
    if (tok.type === 'literal') { out.push(tok.value); i++; continue; }
    const code = tok.value;
    const entry = byCode.get(code);
    if (!entry) { out.push('〔未登録：' + code + '〕'); i++; continue; }
    // gather following suffix codes (Zul Zul ** = suffixes, Zul Vek ** = sentence-final)
    const suffixCodes = [];
    let j = i + 1;
    while (j < codes.length) {
      const tj = codes[j];
      if (tj.type !== 'code') break;
      const e2 = byCode.get(tj.value);
      if (!e2) break;
      if (e2.pos === 'suffix' || e2.pos === 'sentence-final') {
        suffixCodes.push(tj.value);
        j++;
      } else {
        break;
      }
    }
    let surface;
    if (entry.pos === 'verb' && suffixCodes.length > 0) {
      const key = entry.code + '|' + suffixCodes.join('|');
      surface = conjToSurface.get(key) || renderConj(entry, suffixCodes, jaBySuffixCode);
    } else {
      surface = renderConj(entry, suffixCodes, jaBySuffixCode);
    }
    out.push(surface);
    i = j;
  }
  // join: content words directly, particles attach after. Japanese reconstruction:
  return out.join('');
}

function detectDirection(text) {
  const kryp = /^[0-3｜\s\.]*$/.test(text.replace(/[0-3｜\s\.]/g, '')) && /[0-3]/.test(text);
  const hasJapanese = /[\u3040-\u30ff\u3400-\u9faf]/.test(text);
  if (hasJapanese && !kryp) return 'ja-kryp';
  if (kryp) return 'kryp-ja';
  return 'ja-kryp';
}

function translate(text, direction) {
  const lexicon = loadLexicon();
  const maps = buildMaps(lexicon);
  const dir = direction || detectDirection(text);
  if (dir === 'ja-kryp') {
    return translateJaToKryp(text, maps);
  } else {
    const res = translateKrypToJa(text, maps);
    return { result: res, warnings: [] };
  }
}

module.exports = { translate, loadLexicon, buildMaps, detectDirection };
