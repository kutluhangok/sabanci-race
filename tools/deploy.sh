#!/bin/sh
# Oyunu derleyip GitHub Pages'e (gh-pages dalı) gönderir.
set -e
cd "$(dirname "$0")/.."
npm run build
url=$(git remote get-url origin)
touch dist/.nojekyll
cd dist
rm -rf .git
git init -q -b gh-pages
git add -A
git commit -qm "Site yayını"
git push -f "$url" gh-pages
rm -rf .git
