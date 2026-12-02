#!/bin/sh
# Renders every scene of one video as its own clip, for dropping into an editor.
# Usage (from the project folder): sh scripts/clips.sh src/videos/my-video.ts
# Output: out/<id>/01-title.mp4, 02-chapter.mp4 ... (.mov with transparency when the video is transparent)
set -e
FILE="$1"
[ -n "$FILE" ] || { echo "Usage: sh scripts/clips.sh src/videos/<file>.ts"; exit 1; }
set -- $(node scripts/ranges.mts "$FILE" --id)
ID="$1"; EXT="$2"
mkdir -p "out/$ID"
npx remotion bundle src/index.ts --out-dir=build > /dev/null
node scripts/ranges.mts "$FILE" | while read NAME RANGE; do
  if [ "$EXT" = mov ]; then
    npx remotion render build "$ID" "out/$ID/$NAME.mov" --frames="$RANGE" --codec=prores --prores-profile=4444 --pixel-format=yuva444p10le --image-format=png --log=error
  else
    npx remotion render build "$ID" "out/$ID/$NAME.mp4" --frames="$RANGE" --log=error
  fi
  echo "out/$ID/$NAME.$EXT"
done
