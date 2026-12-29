# Kryp (Version 3)

Repository for the constructed language "Kryp". Current version is **Kryp-3**.

- Language name: Kryp (current version 3 / Kryp-3)
- Repository name: kryp
- Translator display name: Kryp Translator (Version 3)

## Overview

Kryp is a constructed language where words are represented as base-4 digit sequences. The leading marker (Nul/Zul/Vek/Tor) determines the word's length and usage, and each digit length has a syllable-based reading.

## Pronunciation

| Consonant (1st digit) | Vowel (2nd digit) | Reading Example |
|---|---|---|
| Nul = k | Nul = a | ka |
| Zul = s | Zul = i | si |
| Vek = t | Vek = u | tu |
| Tor = m | Tor = o | mo |

2 digits = 1 syllable. Example: Vek Tor is read "to", Nul Nul is read "ka", Vek Vek is read "tu".

See `docs/PRONUNCIATION.md` for details.

## Using the Translator

No dependencies, works on Node.js 18+.

```bash
# Japanese to Kryp
echo "これは何ですか" | node src/cli.js ja-kryp

# Kryp to Japanese
echo "Zul Vek Zul Tor ." | node src/cli.js kryp-ja
```

The CLI reads one sentence from standard input and writes the translation to standard output.

## Directory Structure

```
README.md          Language overview, pronunciation, translator usage (English)
SPEC.md            Grammar and word formation specification (authoritative)
lexicon/lexicon.json   Lexicon data (~140 entries)
src/translate.js       Japanese <-> Kryp translation logic
src/cli.js             Simple CLI reading from stdin
test/roundtrip.test.js Round-trip tests (node:test)
docs/PRONUNCIATION.md   Pronunciation table
```

## License

Apache License 2.0
