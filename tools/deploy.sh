#!/bin/sh
# Oyunu derleyip GitHub Pages'e (gh-pages dalı) gönderir. Yalnızca değişen dosyalar yüklenir.
set -e
cd "$(dirname "$0")/.."
# Eski çalışma klasörüyle güncel sitenin üzerine yazmayı önle.
dal=$(git branch --show-current)
surum=$(git rev-parse HEAD)
echo "Yayın adayı ${dal:-HEAD} $surum"
case "$dal" in
  main|development)
    uzak=$(git ls-remote --exit-code origin "refs/heads/$dal")
    if [ "${uzak%%[[:space:]]*}" != "$surum" ]; then
      echo "Yerel $dal ile GitHub sürümü farklı. Yayın durduruldu." >&2
      exit 1
    fi
    ;;
esac
if [ -n "$(git status --porcelain)" ]; then
  echo "Uyarı — Çalışma klasöründe commit dışı değişiklikler var." >&2
fi
npm run build
touch dist/.nojekyll
git fetch -q origin gh-pages
export GIT_INDEX_FILE="$(git rev-parse --absolute-git-dir)/site-index"
rm -f "$GIT_INDEX_FILE"
git --work-tree=dist add -A -- . ':(exclude,glob)**/.DS_Store'
t=$(git write-tree)
rm -f "$GIT_INDEX_FILE"
if [ "$t" = "$(git rev-parse 'FETCH_HEAD^{tree}')" ]; then echo "Site zaten güncel."; exit 0; fi
c=$(git commit-tree "$t" -p FETCH_HEAD -m "Site yayını")
git push origin "$c:refs/heads/gh-pages"
