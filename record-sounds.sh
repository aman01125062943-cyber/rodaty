#!/bin/bash
# تسجيل أصوات «عالم حمزة» بصوت Achernar ثم تحويلها mp3
# يتشغّل عند الـmain agent (أداة speak عنده بس).
# ١) tools speak لكل نص في assets/sounds/text/
# ٢) ffmpeg يحوّل wav -> mp3 ويرمي الملف في assets/sounds/
set -u
cd "$(dirname "$0")"
STYLE='صوت أنثوي مصري ناعم، دافي وواثق، إيقاع تعليمي هادي وواضح للأطفال، نطق فصيح للحروف'
mkdir -p assets/sounds/_wav
for f in assets/sounds/text/*.txt; do
  key=$(basename "$f" .txt)
  [ -f "assets/sounds/$key.mp3" ] && { echo "skip $key"; continue; }
  echo "== $key"
  tools speak --voice Achernar --instructions "$STYLE" --text-file "$f" --json > "/tmp/$key.json" || { echo "FAIL $key"; continue; }
  src=$(jq -r '.path // .file_path // .audio_path // empty' "/tmp/$key.json")
  [ -z "$src" ] && { echo "no path in json for $key"; continue; }
  cp "$src" "assets/sounds/_wav/$key.wav"
  ffmpeg -loglevel error -y -i "assets/sounds/_wav/$key.wav" -codec:a libmp3lame -q:a 4 -ar 44100 "assets/sounds/$key.mp3"
done
echo "done: $(ls assets/sounds/*.mp3 2>/dev/null | wc -l) mp3"
