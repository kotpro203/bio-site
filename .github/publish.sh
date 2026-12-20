#!/usr/bin/env bash
# Receive an archive on stdin. Keep server-owned media and dotfiles.
set -euo pipefail
umask 077
stage=$(mktemp -d)
trap 'rm -rf -- "$stage"' EXIT
tar --no-same-owner --no-same-permissions -xzf - -C "$stage"
for asset in index.html styles.css app.js robots.txt sitemap.xml; do
    test -s "$stage/$asset"
done
mkdir -p "$HOME/bio-backups"
backup=$(mktemp -d "$HOME/bio-backups/release.XXXXXXXX")
publish() {
    local site=$1
    local webroot=${WEBROOT:-/var/www}
    test -d "$webroot/$site"
    # Only retire files previously published by this workflow.
    local manifest="$HOME/bio-backups/$site.files"
    local rules="$backup/$site.rules"
    if [[ -f "$manifest" ]]; then
        sed 's|^|R /|' "$manifest" > "$rules"
    fi
    echo 'P *' >> "$rules"
    rsync -rltpc --filter="merge $rules" --delay-updates --delete-delay --chmod=D755,F644 \
        --backup --backup-dir="$backup/$site" \
        --exclude='.*' --exclude='*.mp3' --exclude='/cover.webp' \
        "$stage/" "$webroot/$site/"
    find "$stage" -type f -printf '%P\n' | grep -E '^[a-zA-Z0-9_./-]+$' > "$manifest.tmp"
    mv "$manifest.tmp" "$manifest"
}
publish 84.lu
for asset in track.mp3 cover.webp; do
    src="${WEBROOT:-/var/www}/84.lu/$asset"
    if [[ -f "$src" ]]; then
        install -m 644 "$src" "${WEBROOT:-/var/www}/bio.openrepo.me/$asset"
    fi
done
sed -i 's|https://84.lu/|https://bio.openrepo.me/|g' "$stage"/{index.html,sitemap.xml,robots.txt}
publish bio.openrepo.me
