#!/usr/bin/env bash
# Repaints the language cards of the two-stripe flags (uk, pl) from the common pictures: scripts/card-art/flag-stripes.mjs.
# Usage: scripts/card-art/flag-stripes.sh <tools dir with flag-stripes.mjs + sharp>   (writes into game/public/cards)
set -euo pipefail
TOOLS="$1"; CARDS="$(cd "$(dirname "$0")/../../game/public/cards" && pwd)"
for g in uk pl; do
  node "$TOOLS/flag-stripes.mjs" "$CARDS/language-alphabet.webp" "$CARDS/language-alphabet-$g.webp" $g
  node "$TOOLS/flag-stripes.mjs" "$CARDS/language-bubbles.webp" "$CARDS/language-bubbles-$g.webp" $g
  node "$TOOLS/flag-stripes.mjs" "$CARDS/language-rhymes.webp" "$CARDS/language-rhymes-$g.webp" $g
  node "$TOOLS/flag-stripes.mjs" "$CARDS/language-chain.webp" "$CARDS/language-chain-$g.webp" $g '{"mode":"halves"}'
  node "$TOOLS/flag-stripes.mjs" "$CARDS/language-sentences.webp" "$CARDS/language-sentences-$g.webp" $g '{"mode":"halves"}'
  node "$TOOLS/flag-stripes.mjs" "$CARDS/language-wordsearch.webp" "$CARDS/language-wordsearch-$g.webp" $g '{"mode":"largest"}'
  node "$TOOLS/flag-stripes.mjs" "$CARDS/language-reading.webp" "$CARDS/language-reading-$g.webp" $g '{"keep":["cream"]}'
done
