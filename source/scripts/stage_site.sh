#!/bin/sh
# Copy the built app and its source into a clone of the GitHub Pages repository.
# Usage (from the project folder): sh scripts/stage_site.sh <clone folder>
set -e
T="$1"
[ -n "$T" ] && [ -d "$T" ] || { echo "usage: sh scripts/stage_site.sh <clone folder>"; exit 1; }
cd "$(dirname "$0")/.."
# Replace everything except the repository's own history.
find "$T" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -r pwa/. "$T"/
touch "$T/.nojekyll"   # serve every file as is
S="$T/source"
mkdir -p "$S/data" "$S/build" "$S/scripts" "$S/tests"
cp data/realdata.py data/gov_tn.py "$S/data/"
cp build/p1-head.html build/p3-js1.js build/p4-js2.js build/p4b-civic.js build/p4c-learn.js build/p4d-home.js build/p4e-maps.js build/p5pwa.js build/p6pwa.js "$S/build/"
cp scripts/build_pwa.py scripts/make_sheet.py scripts/make_icons.py scripts/stage_site.sh "$S/scripts/"
cp dist/SOURCE.md "$S/"
cp tests/check_v5.py tests/check_v6.py tests/check_v7.py tests/check_single_file.py tests/check_subpath.py "$S/tests/"
# The old one-file name sends people to the online app.
cp site/get-involved-chattanooga-app-full-test.html "$T/"
echo "staged $(find "$T" -type f ! -path '*/.git/*' | wc -l) files in $T"
