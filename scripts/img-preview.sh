#!/usr/bin/env bash
# A small preview of an image or a video, for Claude to look at instead of the original.
# Claude reads images only when the owner asks (CLAUDE.md, «Working economically»);
# then it opens what this script prints, never the full-size file.
#
#   scripts/img-preview.sh <image>...                 → one preview per image (longest side 1000 px)
#   scripts/img-preview.sh --sheet <video> [frames]   → one sheet with N frames of the video (default 6)
#   scripts/img-preview.sh --frame <video> <second>   → one frame at that second
#   IMG_PREVIEW_MAX=800 scripts/img-preview.sh …      → another longest side
#
# Previews go to $TMPDIR/claude-previews/ and the script prints their paths.
set -euo pipefail

MAX="${IMG_PREVIEW_MAX:-1000}"
OUT="${TMPDIR:-/tmp}"; OUT="${OUT%/}/claude-previews"
mkdir -p "$OUT"

name_for() { # <source> <suffix> → a preview path unique to the source
  local base hash
  base="$(basename "${1%.*}")"
  hash="$(printf '%s' "$(cd "$(dirname "$1")" && pwd)/$(basename "$1")" | shasum | cut -c1-8)"
  printf '%s/%s-%s%s.jpg' "$OUT" "$base" "$hash" "$2"
}

shrink() { # <source image> <target jpg>
  sips -s format jpeg -s formatOptions 70 -Z "$MAX" "$1" --out "$2" >/dev/null
}

case "${1:-}" in
  --sheet)
    video="${2:?video}"; n="${3:-6}"
    dur="$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$video")"
    target="$(name_for "$video" "-sheet$n")"
    cols=3; rows=$(( (n + cols - 1) / cols ))
    fps="$(awk -v n="$n" -v d="$dur" 'BEGIN { printf "%.4f", n / d }')"
    tile_w=$(( MAX / cols ))
    ffmpeg -v error -y -i "$video" -vf "fps=$fps,scale=$tile_w:-2,tile=${cols}x${rows}" -frames:v 1 -q:v 5 "$target"
    sips -Z "$MAX" "$target" >/dev/null   # a tall sheet of 9:16 frames still fits the limit
    echo "$target"
    ;;
  --frame)
    video="${2:?video}"; at="${3:?second}"
    target="$(name_for "$video" "-t$at")"
    ffmpeg -v error -y -ss "$at" -i "$video" -frames:v 1 -q:v 5 "$target"
    sips -Z "$MAX" "$target" >/dev/null
    echo "$target"
    ;;
  ""|-h|--help)
    sed -n '2,12p' "$0"; exit 0
    ;;
  *)
    for src in "$@"; do
      target="$(name_for "$src" "")"
      shrink "$src" "$target"
      echo "$target"
    done
    ;;
esac
