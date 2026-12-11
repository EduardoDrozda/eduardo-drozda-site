#!/usr/bin/env bash
# Converte a foto animada (GIF) em vídeo leve + pôster estático.
# Uso: scripts/convert-media.sh [entrada.gif]
set -euo pipefail
cd "$(dirname "$0")/.."
SRC="${1:-media-src/eduardo-vhs.gif}"
OUT="public/images/profile"
mkdir -p "$OUT"
# Largura 400px, altura par (exigência do H.264).
SCALE="scale=400:-2:flags=lanczos"
ffmpeg -loglevel error -y -i "$SRC" -vf "$SCALE,format=yuv420p" -c:v libx264 -preset slow -crf 20 -movflags +faststart -an "$OUT/eduardo-vhs.mp4"
ffmpeg -loglevel error -y -i "$SRC" -vf "$SCALE,format=yuv420p" -c:v libvpx-vp9 -b:v 0 -crf 32 -row-mt 1 -an "$OUT/eduardo-vhs.webm"
ffmpeg -loglevel error -y -i "$SRC" -vf "select=eq(n\,0),$SCALE" -frames:v 1 -c:v libwebp -quality 85 "$OUT/eduardo-vhs-poster.webp"
ls -la "$OUT"
