#!/usr/bin/env bash
# build.sh -- the guide deck of BDLT PDF Viewer, from this folder.
#   ./build.sh          build/welcome.pdf and build/deck.pdf, copied to ../../public/welcome.pdf (the slide
#                       shown at the start, 2.1) and ../../public/guide.pdf (the guide, loaded on demand)
#   ./build.sh media    first makes the two live figures and the cover again, then the deck
#   ./build.sh check    the deck, then media/check-posters.py (each poster against its figure) and
#                       check.mjs (both live figures operated inside the presenter)
# Needs the repository bdlt-beamer-media (BDLT_REPO=/path) with its TeX set-up, and Python 3.
# "media" and "check" also need Node with Playwright (npm install playwright). Ghostscript and qpdf
# are used where they are installed, to make the posters and the finished files a little smaller.
set -euo pipefail
cd "$(dirname "$0")"
R="${BDLT_REPO:-$HOME/Projects/bdlt-beamer-media}"
PUBLIC="${PUBLIC:-../../public}"
# the figures sit as widgets do in the theme repository: they load its bdltplots/ as ../../bdltplots and its
# widgets/lib/ as ../lib. Two links to them (git ignores both), so that the build needs nothing set up by hand.
[ -d "$R/bdltplots" ] && ln -sfn "$R/bdltplots" bdltplots
[ -d "$R/widgets/lib" ] && ln -sfn "$R/widgets/lib" media/lib
if [ "${1:-}" = media ]; then
  python3 media/style/make-latin-style.py "$R"
  node media/make-cover.mjs
  for b in media/*/build.sh; do bash "$b"; done
fi
# both figures in one file for the deck: Source Sans and D3 once (media/figures/make-figures.py)
python3 media/figures/make-figures.py
python3 "$R/tools/inline-widget.py" media/figures/guide-figures.src.html -o media/figures/guide-figures.html
python3 make-icons.py
# the release this guide describes, for the title slide: the one written in the app itself
V="$(sed -n "s/.*const APP_RELEASE = '\([0-9.]*\)'.*/\1/p" "$PUBLIC/index.html" 2>/dev/null | head -1)"
printf '%%%% guide-version.tex -- written by build.sh from public/index.html; do not edit.\n\\def\\guideversion{%s}\n' "$V" > guide-version.tex
python3 "$R/tools/bdlt-deck.py" build deck.tex
python3 "$R/tools/bdlt-deck.py" build welcome.tex --no-handout
# qpdf, where it is installed, packs the finished files a little tighter (about 3 kB each); the pages stay the same
if command -v qpdf >/dev/null 2>&1; then
  for f in build/deck.pdf build/welcome.pdf; do
    qpdf --object-streams=generate --recompress-flate --compression-level=9 "$f" "$f.tmp" && mv "$f.tmp" "$f"
  done
fi
python3 "$R/tools/check-media.py" build/deck.pdf | tail -1
if [ -d "$PUBLIC" ]; then
  cp build/deck.pdf "$PUBLIC/guide.pdf"; cp build/welcome.pdf "$PUBLIC/welcome.pdf"
  ls -l "$PUBLIC/welcome.pdf" "$PUBLIC/guide.pdf"
fi
if [ "${1:-}" = check ]; then
  for b in media/*/build.sh; do bash "$b" fresh; done      # each poster made again, and a picture of each figure
  python3 media/check-posters.py                            # the posters are up to date and look like the figures
  PUBLIC="$PUBLIC" node check.mjs
fi
