# Kryp（版 3）

人工言語「Kryp」のリポジトリです。現行版は **Kryp-3** です。

## 概要

Kryp は、4進数の桁列で語を表す人工言語です。先頭の記号（Nul/Zul/Vek/Tor）が語の桁数と用途を決め、桁数ごとに音節を持つ読みを持ちます。

- 言語名：Kryp（現行版 3 / Kryp-3）
- リポジトリ名：kryp
- 翻訳器の表示名：Kryp 翻訳機（版 3）

## 読み方

| 子音（1桁目） | 母音（2桁目） | 読みの例 |
|---|---|---|
| Nul = k | Nul = a | ka |
| Zul = s | Zul = i | si |
| Vek = t | Vek = u | tu |
| Tor = m | Tor = o | ko |

2桁＝1音節。例：Vek Tor は「to」、Nul Nul は「ka」。
詳しくは `docs/PRONUNCIATION.md` を参照してください。

## 翻訳器の使い方

Node.js 18+ 依存ライブラリなしで動作します。

```bash
# 日本語 → Kryp
echo "これは何ですか" | node src/cli.js ja-kryp

# Kryp → 日本語
echo "Zul Vek Zul Tor ." | node src/cli.js kryp-ja
```

CLI は標準入力から1文を読み、翻訳結果を標準出力に出力します。

## ディレクトリ構成

```
README.md        言語の概要、読み方、翻訳器の使い方（日本語）
SPEC.md          文法と語形成の仕様（正本）
lexicon/lexicon.json   語彙データ（約140語）
src/translate.js       日本語⇄Kryp の翻訳ロジック
src/cli.js             標準入力から訳す簡易CLI
test/roundtrip.test.js  往復テスト（node:test）
docs/PRONUNCIATION.md   読み方の表
```

## ライセンス

未定
