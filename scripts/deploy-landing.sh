#!/usr/bin/env bash
set -euo pipefail
for name in HOSTINGER_HOST HOSTINGER_USERNAME HOSTINGER_PASSWORD HOSTINGER_PORT HOSTINGER_PUBLIC_TARGET_DIR; do
  test -n "${!name:-}" || { echo "Missing secret: $name" >&2; exit 1; }
done
TARGET="${HOSTINGER_PUBLIC_TARGET_DIR%/}"
# Only the preconfigured public webroot may be touched. Never mirror-delete its root.
if [[ ! "$TARGET" =~ ^[A-Za-z0-9_./-]+$ ]] || [[ "$TARGET" == '/' || "$TARGET" == '.' || "$TARGET" == *'..'* || "${TARGET,,}" == *dashboard* || "${TARGET##*/}" != 'public_html' ]]; then
  echo 'Refusing an ambiguous or unsafe landing target.' >&2; exit 1
fi
test -s source/landing/dist/release-manifest.json
# Existing dashboard is read, never downloaded as a backup and never written.
dashboard_html="$(curl -4 -fsSL --retry 3 --retry-all-errors --retry-delay 3 --connect-timeout 30 --max-time 60 https://dashboard.motoristaops.com.br/)"
grep -qF 'Plano operacional' <<<"$dashboard_html"
# The desktop router may switch only after the V2 desktop document is live.
desktop_v2_html="$(curl -4 -fsSL --retry 3 --retry-all-errors --retry-delay 3 --connect-timeout 30 --max-time 60 "https://www.motoristaops.com.br/v2/index.html?cutover-preflight=$(date +%s)")"
grep -qF 'name="motoristaops-desktop-release" content="v2-desktop-2026-12-05"' <<<"$desktop_v2_html" || {
  echo 'Refusing to switch the desktop router: the approved V2 release is not live.' >&2
  exit 1
}
lftp -u "$HOSTINGER_USERNAME,$HOSTINGER_PASSWORD" -p "$HOSTINGER_PORT" "sftp://$HOSTINGER_HOST" <<LFTP
set cmd:fail-exit yes
set sftp:auto-confirm yes
set net:max-retries 2
set net:timeout 20
cls -1 "$TARGET"
mirror --reverse --verbose source/landing/dist/assets "$TARGET/assets"
# Publish language pages before exposing their links in the main page.
mirror --reverse --verbose source/landing/dist/en "$TARGET/en"
mirror --reverse --verbose source/landing/dist/es "$TARGET/es"
# Publish mobile before the root rewrite can point to it.
mirror --reverse --verbose source/landing/dist/mobile "$TARGET/mobile"
# PHP responder is not part of the public build manifest; deploy after static variants.
put source/landing/scripts/mobile-router.php -o "$TARGET/mobile/router.php"
# Additional service pages are additive; never delete other public directories.
mirror --reverse --verbose source/landing/dist/servicos "$TARGET/servicos"
# Legal pages must be published before the home links and sitemap become visible.
mirror --reverse --verbose source/landing/dist/privacidade "$TARGET/privacidade"
mirror --reverse --verbose source/landing/dist/termos-de-uso "$TARGET/termos-de-uso"
mirror --reverse --verbose source/landing/dist/cancelamento "$TARGET/cancelamento"
put source/landing/dist/robots.txt -o "$TARGET/robots.txt"
put source/landing/dist/sitemap.xml -o "$TARGET/sitemap.xml"
put source/landing/dist/404.html -o "$TARGET/404.html"
put source/landing/dist/.htaccess -o "$TARGET/.htaccess"
put source/landing/dist/release-manifest.json -o "$TARGET/release-manifest.json"
put -e source/landing/dist/index.html -o "$TARGET/index.html"
rm -f "$TARGET/.landing-incoming.html"
# Remove obsolete landing assets only after the replacement HTML is in place.
mirror --reverse --delete --verbose source/landing/dist/assets "$TARGET/assets"
rm -rf "$TARGET/landing-v3"
rm -rf "$TARGET/hero"
# Retire only the old landing staging files; other /temp tools remain isolated.
rm -f "$TARGET/temp/index.html" "$TARGET/temp/robots.txt" "$TARGET/temp/sitemap.xml" "$TARGET/temp/.htaccess"
rm -rf "$TARGET/temp/landing-v3" "$TARGET/temp/assets"
bye
LFTP
