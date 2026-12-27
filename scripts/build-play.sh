#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
npm run release:check
./node_modules/.bin/cap sync android
(cd android && ./gradlew --no-daemon :app:lintRelease :app:bundleRelease)
aab=android/app/build/outputs/bundle/release/app-release.aab
java scripts/CheckBundle.java "$aab" dist --assets-only
if [[ -z "${UPLOAD_KEYSTORE:-}" || -z "${UPLOAD_ALIAS:-}" ]]; then
  echo "UNSIGNED. Sign locally with the existing Google Play upload key before uploading."
  exit 0
fi
: "${SIGNED_REFERENCE:?Set SIGNED_REFERENCE to a previously accepted Android bundle}"
output="android/app/build/outputs/bundle/release/SudokuMap-$(node -p 'require("./package.json").version').aab"
[[ ! -e "$output" ]] || { echo "Existing output preserved: $output"; exit 1; }
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
# jarsigner prompts locally. Never pass passwords on the command line.
jarsigner -keystore "$UPLOAD_KEYSTORE" -signedjar "$tmp/candidate.aab" "$aab" "$UPLOAD_ALIAS"
java scripts/CheckBundle.java "$tmp/candidate.aab" dist "$SIGNED_REFERENCE"
mv "$tmp/candidate.aab" "$output"
printf 'Verified output: %s\n' "$output"
