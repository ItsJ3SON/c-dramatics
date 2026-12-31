#!/bin/sh
# Builds a copy that can be opened from a folder or hosted anywhere:
# relative links, no stage door, no /admin page. For showing people
# before anything goes live. Output: ../preview/
set -e
here=$(cd "$(dirname "$0")" && pwd)
root=$(dirname "$here")
out="$root/preview"

cp -r "$root/site" "$root/.site-live"
node "$here/build.mjs" --relative >/dev/null

rm -rf "$out"; mkdir -p "$out/mt"
for f in "$root"/site/*.html; do
  case $(basename "$f") in admin.html) continue;; esac
  cp "$f" "$out/"
done
cp "$root"/site/mt/*.html "$out/mt/"
cp "$root/site/styles.css" "$root/site/script.js" "$out/"
cp -r "$root/site/assets" "$out/"

rm -rf "$root/site"; mv "$root/.site-live" "$root/site"
node "$here/build.mjs" >/dev/null
echo "preview built: $(find "$out" -type f | wc -l | tr -d ' ') files"
