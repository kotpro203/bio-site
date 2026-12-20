#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export HOME=$(mktemp -d)
trap 'rm -rf -- "$HOME"' EXIT
export WEBROOT="$HOME/sites"
mkdir "$HOME/bio-backups"
for site in 84.lu bio.openrepo.me; do
    mkdir -p "$WEBROOT/$site/.well-known"
    echo stale.js > "$HOME/bio-backups/$site.files"
    echo custom > "$WEBROOT/$site/custom.txt"
    echo stale > "$WEBROOT/$site/stale.js"
    echo ok > "$WEBROOT/$site/.well-known/test"
done
echo audio > "$WEBROOT/84.lu/track.mp3"
echo cover > "$WEBROOT/84.lu/cover.webp"
tar -czf - --exclude='.git*' . | bash .github/publish.sh
for site in 84.lu bio.openrepo.me; do
    dir="$WEBROOT/$site"
    test -s "$dir/custom.txt"
    test ! -e "$dir/stale.js"
    test -s "$dir/.well-known/test"
    test -s "$dir/cover.webp"
    test -s "$dir/track.mp3"
    grep -q "https://$site/" "$dir/index.html"
    test "$(stat -c %a "$dir/index.html")" = 644
done
test -s "$(find "$HOME/bio-backups" -name stale.js -print -quit)"
