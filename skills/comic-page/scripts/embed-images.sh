#!/bin/sh
# Embeds page images so Chrome can record them when the HTML is opened from disk.
# Usage: sh embed-images.sh page.png [more.jpg ...] > images.js
printf 'window.COMIC_IMAGES = window.COMIC_IMAGES || {};\n'
for f in "$@"; do
  case "$f" in
    *.png|*.PNG) m=image/png ;;
    *.jpg|*.jpeg|*.JPG|*.JPEG) m=image/jpeg ;;
    *.webp|*.WEBP) m=image/webp ;;
    *.gif|*.GIF) m=image/gif ;;
    *) echo "embed-images.sh: skipping $f (not png/jpg/webp/gif)" >&2; continue ;;
  esac
  name=$(basename "$f" | sed 's/["\\]/_/g')
  printf 'window.COMIC_IMAGES["%s"] = "data:%s;base64,' "$name" "$m"
  base64 -i "$f" | tr -d '\n'
  printf '";\n'
done
