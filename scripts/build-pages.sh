#!/usr/bin/env bash
set -euo pipefail

output=${1:?Pass an empty output directory}
mkdir -p "$output"
if [[ -n "$(ls -A "$output")" ]]; then
  echo 'The output directory must be empty.' >&2
  exit 1
fi

site_root=$(cd "$(dirname "$0")/.." && pwd)
cp "$site_root/CNAME" "$output/CNAME"

cat > "$output/index.html" <<'HTML'
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>MungGo Studio</title>
</head>
<body>
  <a id="studio" href="https://munggostudio.com/">Open MungGo Studio</a>
  <script>
    const destination = new URL('https://munggostudio.com/');
    const oldProjectPath = /^\/munggostudio(?:\/|$)/;
    destination.pathname = location.hostname === 'jub27.github.io'
      ? location.pathname.replace(oldProjectPath, '/')
      : location.pathname;
    destination.search = location.search;
    destination.hash = location.hash;
    document.getElementById('studio').href = destination.href;

    // A cached DNS entry may still send the official hostname to GitHub Pages.
    if (location.hostname !== destination.hostname) {
      location.replace(destination.href);
    }
  </script>
</body>
</html>
HTML

cp "$output/index.html" "$output/404.html"
