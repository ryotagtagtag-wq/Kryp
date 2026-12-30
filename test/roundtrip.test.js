'use strict';

const { test } = require('node:test');
const assert = require('node:assert');
const { translate } = require('../src/translate.js');

function roundtrip(ja) {
  const jk = translate(ja, 'ja-kryp');
  const kj = translate(jk.result, 'kryp-ja');
  return { jk, kj };
}

test('roundtrip: これは何ですか', () => {
  const { kj } = roundtrip('これは何ですか');
  assert.strictEqual(kj.result, 'これは何ですか');
});

test('roundtrip: 今日の天気はどうですか', () => {
  const { kj } = roundtrip('今日の天気はどうですか');
  assert.strictEqual(kj.result, '今日の天気はどうですか');
});

test('roundtrip: 私は学校に行きません', () => {
  const { kj } = roundtrip('私は学校に行きません');
  assert.strictEqual(kj.result, '私は学校に行きません');
});

test('roundtrip: 雨なら家にいたい (bug #1: たい/ている collision)', () => {
  const { kj, jk } = roundtrip('雨なら家にいたい');
  assert.strictEqual(kj.result, '雨なら家にいたい');
  assert.ok(!jk.result.includes('いたいる'), 'たい形とている形が衝突してはいけない');
});

test('roundtrip: ありがとう、そして私は嬉しいです', () => {
  const { kj } = roundtrip('ありがとう、そして私は嬉しいです');
  assert.strictEqual(kj.result, 'ありがとう、そして私は嬉しいです');
});

test('roundtrip: 食べたくなかった (bug #2: 語尾分解順序)', () => {
  const { kj, jk } = roundtrip('食べたくなかった');
  assert.strictEqual(kj.result, '食べたくなかった');
  assert.ok(jk.result.includes('201010 1103 1100 1101'), '語尾は たい→ない→た の順であるべき');
});

test('roundtrip: 水をください', () => {
  const { kj } = roundtrip('水をください');
  assert.strictEqual(kj.result, '水をください');
});

test('roundtrip: 元気ですか', () => {
  const { kj } = roundtrip('元気ですか');
  assert.strictEqual(kj.result, '元気ですか');
});

test('unregistered word is emitted as 〔未登録：語〕 with warning', () => {
  const res = translate('ゾギャラ', 'ja-kryp');
  assert.ok(res.result.includes('〔未登録：ゾギャラ〕'));
  assert.ok(res.warnings && res.warnings.includes('ゾギャラ'));
});

test('english letters are treated as unregistered (bug #4)', () => {
  const res = translate('Kryp', 'ja-kryp');
  assert.ok(res.result.includes('〔未登録：Kryp〕'));
});

test('question is marked by か at sentence end', () => {
  const res = translate('元気ですか', 'ja-kryp');
  assert.ok(res.result.endsWith(' 1200'), '文末のかが付く');
});

test('da vs desu distinction (bug #5 fixed)', () => {
  const plain = roundtrip('元気だ');
  const polite = roundtrip('元気です');
  assert.strictEqual(plain.kj.result, '元気だ');
  assert.strictEqual(polite.kj.result, '元気です');
  assert.notEqual(plain.jk.result, polite.jk.result);
});

test('new daily vocabulary round-trips (filled empty slots)', () => {
  const words = [
    '時', '朝', '昼', '夜', '週', '月', '年', '人',
    '日', '週末', '食事', '言葉', '日本語', '英語'
  ];
  for (const w of words) {
    const { kj, jk } = roundtrip(w);
    assert.strictEqual(kj.result, w, w + ' round-trips');
    assert.ok(!jk.warnings || jk.warnings.length === 0, w + ' has no warning');
  }
});

test('code length by prefix', () => {
  const lex = require('../lexicon/lexicon.json');
  const byLen = {};
  for (const e of lex) {
    const L = e.code.length;
    byLen[L] = (byLen[L] || 0) + 1;
  }
  assert.ok(byLen[2] >= 1, 'Nul 2桁');
  assert.ok(byLen[4] >= 1, 'Zul 4桁');
  assert.ok(byLen[6] >= 1, 'Vek 6桁');
});
