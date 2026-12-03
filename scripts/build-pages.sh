#!/usr/bin/env bash
set -euo pipefail

output=${1:?Pass an empty output directory}
mkdir -p "$output"
output=$(cd "$output" && pwd)
if [[ -n "$(ls -A "$output")" ]]; then
  echo 'The output directory must be empty.' >&2
  exit 1
fi

scratch=$(mktemp -d)
trap 'rm -rf "$scratch"' EXIT
site_root=$(cd "$(dirname "$0")/.." && pwd)
git -C "$site_root" archive HEAD -- . ':!scripts' ':!.github' ':!README.md' ':!wrangler.apps.jsonc' ':!.gitignore' | tar -x -C "$output"

copy_game() {
  local repository=$1 directory=$2
  git clone --quiet --depth 1 "https://github.com/jub27/$repository.git" "$scratch/$repository"
  mkdir -p "$output/$directory"
  git -C "$scratch/$repository" archive HEAD -- . ':!.github' ':!README.md' ':!.nojekyll' | tar -x -C "$output/$directory"
}

python3 "$site_root/scripts/build-app-sites.py" --studio-aliases "$output"

copy_game baekyagwan-support baekyagwan
copy_game heroes-keep-out heroes-keep-out

curl --fail --silent --show-error --location --retry 3 \
  https://raw.githubusercontent.com/jub27/jub27.github.io/main/app-ads.txt -o "$output/app-ads.txt"
tr -d '\r' < "$output/app-ads.txt" | grep -Eq '^google\.com, *pub-[0-9]{16}, *DIRECT, *[0-9a-f]{16}$'

for file in CNAME index.html apps/index.html en/index.html en/apps/index.html \
  zh-hans/index.html zh-hans/apps/index.html zh-hans/apps/carscreen/index.html zh-hans/apps/carscreen/widgets.jpg \
  zh-hant/index.html zh-hant/apps/index.html \
  baekyagwan/support.html baekyagwan/privacy.html heroes-keep-out/support/index.html heroes-keep-out/privacy/index.html; do
  test -s "$output/$file"
done

# A scheduled build only deploys when the assembled public files change.
python3 - "$output" <<'PY'
from hashlib import sha256
from pathlib import Path
import sys

root = Path(sys.argv[1])
digest = sha256()
for path in sorted(root.rglob('*')):
    if path.is_file():
        digest.update(path.relative_to(root).as_posix().encode() + b'\0')
        digest.update(sha256(path.read_bytes()).digest())
(root / 'site-revision.txt').write_text(digest.hexdigest() + '\n')
PY
