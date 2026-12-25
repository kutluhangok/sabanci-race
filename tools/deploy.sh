#!/bin/sh
# Oyunu derleyip GitHub Pages'e (gh-pages dalı) gönderir. Yalnızca değişen dosyalar yüklenir.
set -e
cd "$(dirname "$0")/.."
npm run build
touch dist/.nojekyll
git fetch -q origin gh-pages
export GIT_INDEX_FILE="$(git rev-parse --absolute-git-dir)/site-index"
rm -f "$GIT_INDEX_FILE"
git --work-tree=dist add -A -- . ':(exclude,glob)**/.DS_Store'
c=$(git commit-tree "$(git write-tree)" -p FETCH_HEAD -m "Site yayını")
rm -f "$GIT_INDEX_FILE"
git push origin "$c:refs/heads/gh-pages"
