#!/usr/bin/env bash
# Prüft eine ausgelieferte Fassung von pertono.com von außen gegen dist/:
#   worker/smoke.sh https://pertono.com
#   worker/smoke.sh http://localhost:8787      (cd worker && npx wrangler dev)
set -uo pipefail
URL="${1:?Adresse fehlt}"
DIST="$(cd "$(dirname "$0")/../dist" && pwd)"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
req() { code=$(curl -s -o "$TMP/b" -D "$TMP/h" -w '%{http_code}' --max-time 20 "$URL$1"); tr -d '\r' < "$TMP/h" > "$TMP/hl"; }
header() { awk -v n="$1" 'BEGIN{FS=": "} tolower($1)==n{sub(/^[^:]*: /,"");print}' "$TMP/hl"; }
bad() { problems="$problems
  - $1"; }

check() {
  problems=""
  # Byte für Byte wie gebaut. Zonen-Funktionen von Cloudflare schreiben sonst
  # in die Seite hinein: „Email Address Obfuscation“ ersetzt die Adressen im
  # Impressum, Web Analytics hängt ein Skript an, das die CSP dann blockt.
  while read -r page file; do
    req "$page"
    [ "$code" = "200" ] || { bad "$page: HTTP $code statt 200"; continue; }
    cmp -s "$TMP/b" "$DIST/$file" || bad "$page: nicht identisch mit dist/$file — verändert eine Zonen-Funktion die Seite?"
  done <<'PAGES'
/ index.html
/preise/ preise/index.html
/impressum/ impressum/index.html
/datenschutz/ datenschutz/index.html
/robots.txt robots.txt
/.well-known/assetlinks.json .well-known/assetlinks.json
/.well-known/apple-app-site-association .well-known/apple-app-site-association
PAGES

  # Jeder Security-Header genau einmal: Zwei gleichnamige sind eine Policy, die
  # der Browser schneidet oder ignoriert.
  req /
  for h in strict-transport-security content-security-policy x-frame-options x-content-type-options referrer-policy permissions-policy; do
    n=$(grep -ci "^$h:" "$TMP/hl" || true)
    [ "$n" = "1" ] || bad "/: Header $h ${n}-mal statt einmal"
  done

  req /gibt-es-nicht;  [ "$code" = "404" ] || bad "404-Seite: HTTP $code"
  req /_headers;       [ "$code" = "404" ] || bad "/_headers ist abrufbar"

  # Deeplinks: richtiger Content-Type, sonst ignorieren Android und iOS sie.
  for f in assetlinks.json apple-app-site-association; do
    req "/.well-known/$f"
    case "$(header content-type)" in application/json*) ;; *) bad "$f: Content-Type $(header content-type)";; esac
  done
  req /einladung/TESTCODE-1234
  [ "$code" = "302" ] || bad "Einladungslink: HTTP $code statt 302"
  [ "$(header location)" = "https://app.pertono.com/?invite=TESTCODE-1234" ] || bad "Einladungslink zeigt auf '$(header location)'"
  [ "$(header referrer-policy)" = "no-referrer" ] || bad "Einladungslink ohne no-referrer"
}

# Ein frischer Deploy ist nicht überall sofort da.
for attempt in 1 2 3 4 5; do
  check
  [ -z "$problems" ] && { echo "✓ $URL: Seiten, Header, 404 und Deeplinks wie erwartet"; break; }
  [ "$attempt" = 5 ] && { echo "::error::Rauchtest fehlgeschlagen ($URL)"; echo "$problems"; exit 1; }
  echo "Versuch $attempt:$problems"; sleep $((attempt * 5))
done

grep -q REPLACE_WITH "$DIST/.well-known/assetlinks.json" && echo "::warning::assetlinks.json trägt noch den Platzhalter — App Links verifizieren erst mit dem SHA-256 des Play-App-Signing-Zertifikats."
grep -q REPLACE_WITH "$DIST/.well-known/apple-app-site-association" && echo "::warning::apple-app-site-association trägt noch den Platzhalter — Universal Links greifen erst mit der Apple Team ID."
exit 0
