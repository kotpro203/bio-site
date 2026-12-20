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
    chmod 755 "$webroot/$site"
    # Only retire files previously published by this workflow.
    local manifest="$HOME/bio-backups/$site.files"
    local dest="$webroot/$site" path
    find "$stage" -type f -printf '%P\n' > "$manifest.tmp"
    while IFS= read -r path; do
        [[ "$path" =~ ^[a-zA-Z0-9_][a-zA-Z0-9_./-]*$ && "/$path" != */.* && "$path" != *.mp3 && "$path" != cover.webp ]] || return 1
        if [[ -f "$dest/$path" ]]; then
            if cmp -s "$dest/$path" "$stage/$path"; then
                chmod 644 "$dest/$path"
                continue
            fi
            install -D -m 600 "$dest/$path" "$backup/$site/$path"
        fi
        install -D -m 644 "$stage/$path" "$dest/$path"
    done < "$manifest.tmp"
    if [[ -f "$manifest" ]]; then
        while IFS= read -r path; do
            [[ "$path" =~ ^[a-zA-Z0-9_][a-zA-Z0-9_./-]*$ && "/$path" != */.* && "$path" != *.mp3 && "$path" != cover.webp ]] || continue
            if [[ ! -e "$stage/$path" && -f "$dest/$path" ]]; then
                install -D -m 600 "$dest/$path" "$backup/$site/$path"
                rm -- "$dest/$path"
            fi
        done < "$manifest"
    fi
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
