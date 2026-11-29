#!/usr/bin/env bash
# The source checkout keeps third-party browser libraries in their pinned upstream archive.
set -euo pipefail
cd "$(dirname "$0")/.."
[[ -f app/src/static/js/babel.min.js && -f app/src/static/css/font-awesome/fa-solid-900.woff2 ]] && exit 0
rev=6b025fc53bc7b9bef435d6b09bcd1da5a871c9cc
temp="$(mktemp -d)"
trap 'rm -rf "$temp"' EXIT
curl -fLsS --retry 2 "https://codeload.github.com/docker/getting-started-app/tar.gz/$rev" -o "$temp/app.tgz"
tar -xzf "$temp/app.tgz" -C "$temp"
static="$temp/getting-started-app-$rev/src/static"
cp "$static"/js/{babel.min.js,react-bootstrap.js,react-dom.production.min.js,react.production.min.js} app/src/static/js/
cp "$static/css/bootstrap.min.css" app/src/static/css/
cp -R "$static/css/font-awesome" app/src/static/css/
