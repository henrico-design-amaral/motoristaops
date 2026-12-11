#!/usr/bin/env bash
set -euo pipefail
for name in HOSTINGER_HOST HOSTINGER_USERNAME HOSTINGER_PASSWORD HOSTINGER_PORT HOSTINGER_PUBLIC_TARGET_DIR; do
  test -n "${!name:-}" || { echo "Missing secret: $name" >&2; exit 1; }
done
TARGET="${HOSTINGER_PUBLIC_TARGET_DIR%/}"
if [[ ! "$TARGET" =~ ^[A-Za-z0-9_./-]+$ ]] || [[ "$TARGET" == '/' || "$TARGET" == '.' || "$TARGET" == *'..'* || "${TARGET,,}" == *dashboard* || "${TARGET##*/}" != 'public_html' ]]; then
  echo 'Unsafe mobile target; refusing.' >&2; exit 1
fi
BASE=https://www.motoristaops.com.br/
STAGE=$(mktemp -d)
trap 'rm -rf "$STAGE"' EXIT
export STAGE
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
curl -4 -fsSL --retry 3 --max-time 75 "$BASE?mobile-preflight=$GITHUB_SHA" -o "$STAGE/desktop-before.html"
grep -qF 'name="motoristaops-desktop-release" content="v2-desktop-2026-12-05"' "$STAGE/desktop-before.html"
curl -4 -fsSL --retry 3 --max-time 75 "$BASE/release-manifest.json?mobile-preflight=$GITHUB_SHA" -o "$STAGE/remote-manifest.json"
python3 - <<'PY'
import json, os, re
from pathlib import Path
stage=Path(os.environ['STAGE'])
dist=Path('source/landing/dist')
live=json.loads((stage/'remote-manifest.json').read_text())
build=json.loads((dist/'release-manifest.json').read_text())
allowed={'mobile/index.html','assets/hallmark-mobile.css','assets/InstrumentSerif-Regular.ttf','assets/InstrumentSerif-Italic.ttf','assets/InstrumentSerif-OFL.txt','assets/motorista-icons.js'}
old={f['path']:f for f in live['files']}
new={f['path']:f for f in build['files']}
assert allowed<=new.keys(),'Missing approved mobile artifact'
html=(dist/'mobile/index.html').read_text()
css=(dist/'assets/hallmark-mobile.css').read_text()
assert 'mobile-oficial-2026-12-09-whatsapp-fleet-categories-20261210-r3' in html
assert 'href="/assets/hallmark-mobile.css?v=20261211-mobile-layout-r3"' in html,'Mobile stylesheet cache key must advance with the HTML release'
assert html.count('data-fleet-image-label')==10 and html.count('data-fleet-metric=')==20
assert 'class="fleet-mobile-examples"' not in html and 'class="fleet-disclaimer"' not in html and 'class="fleet-mobile-credit"' not in html
assert '<form' not in html and 'href="#orcamento"' not in html and 'service-detail-links' not in html
deps=set(re.findall(r'(?:src|href)="(/assets/[^"?]+)',html))
deps.update(re.findall(r'url\(["\']?(/assets/[^)"\'?]+)',html+css))
for url in deps:
    path=url.lstrip('/')
    if path not in allowed:
        assert path in old and path in new and old[path]['sha256']==new[path]['sha256'],f'Unchanged dependency differs from live manifest: {path}'
for path in allowed:old[path]=new[path]
live['files']=sorted(old.values(),key=lambda x:x['path'])
(stage/'release-manifest.json').write_text(json.dumps(live,ensure_ascii=False,indent=2)+'\n')
print('Mobile-only manifest prepared. All other manifest entries preserved.')
PY
lftp -u "$HOSTINGER_USERNAME,$HOSTINGER_PASSWORD" -p "$HOSTINGER_PORT" "sftp://$HOSTINGER_HOST" <<LFTP
set cmd:fail-exit yes
set sftp:auto-confirm yes
set net:max-retries 2
set net:timeout 25
cls -1 "$TARGET/mobile"
put source/landing/dist/assets/InstrumentSerif-Regular.ttf -o "$TARGET/assets/InstrumentSerif-Regular.ttf"
put source/landing/dist/assets/InstrumentSerif-Italic.ttf -o "$TARGET/assets/InstrumentSerif-Italic.ttf"
put source/landing/dist/assets/InstrumentSerif-OFL.txt -o "$TARGET/assets/InstrumentSerif-OFL.txt"
put source/landing/dist/assets/motorista-icons.js -o "$TARGET/assets/motorista-icons.js"
put source/landing/dist/assets/hallmark-mobile.css -o "$TARGET/assets/hallmark-mobile.css"
put source/landing/dist/mobile/index.html -o "$TARGET/mobile/index.html"
put "$STAGE/release-manifest.json" -o "$TARGET/release-manifest.json"
bye
LFTP
curl -4 -fsSL --retry 3 --max-time 75 -A "$UA" "$BASE?mobile-after=$GITHUB_SHA" -o "$STAGE/mobile-after.html"
curl -4 -fsSL --retry 3 --max-time 75 "$BASE?mobile-after=$GITHUB_SHA" -o "$STAGE/desktop-after.html"
cmp source/landing/dist/mobile/index.html "$STAGE/mobile-after.html"
cmp "$STAGE/desktop-before.html" "$STAGE/desktop-after.html"
cp "$STAGE/release-manifest.json" source/landing/dist/release-manifest.json
echo 'PASS: mobile HTML matches build; desktop response is byte-identical. Only approved mobile files and scoped manifest were uploaded.'
