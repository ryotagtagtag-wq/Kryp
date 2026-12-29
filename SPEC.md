# Kryp Grammar and Word Formation Specification (Authoritative)

版：3（Current version: 3 / Kryp-3）

## 1. Word Length and Usage

| Prefix | Digits | Word Count | Usage |
|---|---|---|---|
| Nul | 2 digits | 4 | Particles (wa, ga, o, no, ni, de, to, mo, e) |
| Zul | 4 digits | 64 | Suffixes, sentence-final forms, pronouns, question words, yes/no |
| Vek | 6 digits | 1024 | Content words (nouns, verbs, adjectives, time, greetings) |
| Tor | 8 digits | 16384 | Reserved (technical terms, proper nouns; unused for now) |

- Word separators are spaces or `｜`. Sentence separator is `.`.
- Each word is a base-4 digit sequence, where Nul=0, Zul=1, Vek=2, Tor=3.

## 2. Zul 4-Digit Internal Structure

| Prefix | Usage |
|---|---|
| Zul Nul ** | Particles (ni, de, to, mo, e, kara, made, yori) |
| Zul Zul ** | Suffixes (nai, ta, masu, tai, te, desu, teiru, kudasai) |
| Zul Vek ** | Sentence-final (ka, ne, yo), yes, no |
| Zul Tor ** | Pronouns and question words (watashi, anata, kore, nani, doko, itsu, naze, dou) |

## 3. Suffix Combination Order

Stem → tai → nai → masu → ta, in that order.

Example: 食べたくなかった = 食べる + たい + ない + た

## 4. Pronunciation

2 digits = 1 syllable. The first digit is a consonant, the second digit is a vowel.

| Digit | Consonant | Vowel |
|---|---|---|
| Nul (0) | k | a |
| Zul (1) | s | i |
| Vek (2) | t | u |
| Tor (3) | m | o |

Example: Vek Tor = to, Nul Nul = ka, Vek Vek = tu

Notation has two stages: "formal reading (the word itself)" and "conversation reading (syllables)".

## 5. Word Order

Subject → Object → Verb. Questions use sentence-final "ka". Negation and tense are expressed with suffixes.

## 6. Unresolved Matters

- "desu" is polite form only. Distinction from "da" is not yet implemented; keep as an unresolved item in SPEC.md.
