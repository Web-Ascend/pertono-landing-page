# pertono-landing-page

> [!WARNING]
> **Vor der Veröffentlichung vervollständigen und prüfen lassen.** Die Angaben
> in **`src/data/legal.ts`** sind mit den belegbaren Daten aus den anderen
> Repos gefüllt (Impressum/Datenschutz der live lets-rave.com, pertono-Repo);
> die restlichen Platzhalter (`[ausfüllen]`) geben die Repos nicht her und
> dürfen nicht geraten werden. Die Rechtsseiten (`/datenschutz/`,
> `/impressum/`) tragen **dauerhaft** `<meta name="robots" content="noindex">`
> — sie sollen nie in einem Suchindex landen; die Play Console braucht nur
> Erreichbarkeit, keine Indexierung. Solange Felder offen sind oder die
> anwaltliche Prüfung aussteht, trägt zusätzlich **jede** Seite der Site
> `noindex` — auch Preise und Ratgeber.
>
> Noch offen:
>
> - [ ] **Text anwaltlich prüfen lassen** (dabei auch bestätigen lassen, dass
>       kein Datenschutzbeauftragter bestellt werden muss), danach
>       `legalReviewDone = true` setzen
>
> Alle Felder sind gefüllt (Quellen im Datei-Kommentar): Anbieter Jan Solga
> (Einzelunternehmer, Münster), Telefon, Registereintrag („nicht eingetragen"),
> USt-IdNr. („keine vorhanden", vom Inhaber bestätigt),
> § 18-MStV-Verantwortlicher, Aufsichtsbehörde LDI NRW, Auftragsverarbeiter
> Supabase, Firebase Cloud Messaging und Brevo (E-Mail-Versand über
> `send.pertono.com`), „Stand"-Datum.
>
> Das `noindex` verschwindet von selbst, sobald alle Felder gefüllt sind
> **und** `legalReviewDone = true` ist — es gibt keinen zweiten Schalter, der
> vergessen werden kann. Die Rechtsseiten bleiben immer `noindex`.

Die Website von [Pertono](https://pertono.com) — Vereinsverwaltung fürs Handy.
Statisch (Astro): Startseite mit den unterstützten Plattformen (Android, Web,
künftig iOS), Preise, Ratgeber und Vergleichsseiten, dazu Datenschutzerklärung
und Impressum unter stabilen URLs.

**Datenschutz-URL für die Google Play Console:** `https://pertono.com/datenschutz/`

Brand-Farben und die self-hosted Fonts (keine Google-Fonts-Requests — Pertono
verspricht EU-Datenhaltung) sind aus dem `pertono`-Repo übernommen. Die
Marketing-Site (Startseite, Preise, Blog, Vergleichsseiten) lebte früher als
`pertono/website` im Monorepo und ist hierher umgezogen — dieses Repo ist die
eine Site, die unter `pertono.com` live geht.

## Seiten

| URL | Inhalt |
| --- | --- |
| `/` | Startseite: Pitch, Funktionen, Plattformen |
| `/preise/` | Tarife (bis zum Start als vorläufig gekennzeichnet) |
| `/blog/` | Ratgeber-Artikel aus `src/content/blog/` |
| `/vergleich/…/` | Vergleichsseiten aus `src/content/vergleich/` |
| `/datenschutz/` | Datenschutzerklärung |
| `/impressum/` | Impressum nach § 5 DDG |

## Inhalte pflegen

Ratgeber und Vergleiche sind Astro-Content-Collections mit Schema-Validierung
(`src/content.config.ts`) — `npm run check` ist deshalb ein echter Check: eine
zu lange Meta-Description bricht den Build. Vergleichsseiten nennen einen
echten Wettbewerber, ihr Schema erzwingt darum `checkedOn`, das Datum der
letzten Prüfung der Aussagen — eine veraltete Vergleichsseite ist eine falsche
Behauptung über ein anderes Unternehmen. Beiträge mit `draft: true` erscheinen
in keinem Build.

## Plattform-Status pflegen

Die Karten auf der Startseite kommen aus **`src/data/platforms.ts`**. Bei einem
Launch dort den `status` auf `"live"` stellen und die `href` eintragen (der
Play-Store-Link für `com.webascend.pertono` ist schon hinterlegt; die
Web-App-URL folgt, sobald sie gehostet ist — z. B. auf Firebase Hosting).
Nicht-live-Plattformen zeigen „Bald verfügbar" bzw. „Geplant" ohne Link.

## Entwicklung

```sh
npm ci
npm run dev      # lokaler Dev-Server
npm run build    # statischer Build nach dist/
npm run preview  # dist/ lokal ansehen
```

## Prüfung im Pull Request

[`.github/workflows/pr-check.yml`](.github/workflows/pr-check.yml) führt bei
jedem Pull Request auf `main` `npm ci`, `npm run check` und `npm run build`
aus — dieselben Befehle in derselben Reihenfolge wie der Deploy, nur vor dem
Merge statt danach. Dazu die Tests des Workers und `worker/smoke.sh` gegen die
lokal laufende Fassung. Der Job hat weder Secrets noch ein Environment und lädt
nichts hoch, ist also auch für einen Pull Request aus einem Fork unbedenklich.
Seine Wirkung hängt an einem Ruleset für `main`, das es noch nicht gibt
(Stand Audit 2026-10-22: `main` ungeschützt, ein direkter Push deployt sofort):
erst mit *Pull Request erforderlich*, dem Job `check` als *Required Status
Check* und verbotenem Force-Push kommt kein Branch mehr nach `main`, dessen
Build bricht. Einrichtung unter *Settings → Rules → Rulesets*.

## Deployment: Cloudflare Worker

Der Workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)
baut bei jedem Push auf `main` die Site und deployt sie mit `wrangler`:

| Worker | Route | Aufgabe |
| --- | --- | --- |
| `pertono-website` ([`worker/wrangler.jsonc`](worker/wrangler.jsonc)) | `pertono.com/*` | `dist/` als statische Assets; [`worker/index.mjs`](worker/index.mjs) läuft nur für `/einladung/…` und die alten Sprachpfade |
| `pertono-www` ([`worker/www/`](worker/www/)) | `www.pertono.com/*` | 301 auf `pertono.com` |

**Header stehen in [`public/_headers`](public/_headers)** und nur dort.
Weiterleitungen setzen ihre selbst, denn `_headers` gilt nicht für Antworten aus
einem Script.

Der Job mit dem Cloudflare-Token installiert nur `wrangler` aus der eigenen
Lockfile in `worker/`, nicht die Pakete des Astro-Builds. Danach prüft
[`worker/smoke.sh`](worker/smoke.sh) erst die workers.dev-Adresse, dann
`pertono.com`: Seiten Byte für Byte wie gebaut, jeder Security-Header genau
einmal, 404, Deeplinks. Lokal geht dasselbe mit:

```sh
npm run build
cd worker && npm ci --ignore-scripts && npx wrangler dev
./smoke.sh http://localhost:8787   # in einem zweiten Terminal
```

### Einmalige Einrichtung

1. **Zone `pertono.com` bei Cloudflare:** SSL/TLS auf „Full (strict)“, „Always
   Use HTTPS“ an. **Aus** bleiben „Email Address Obfuscation“ (ersetzt die
   Adressen im Impressum), „Web Analytics“ mit automatischer Einbindung und
   „Rocket Loader“ (schreiben Skripte in die Seiten, die die CSP blockt). Der
   Deploy merkt es, wenn eine davon an ist.
2. **DNS:** `pertono.com` und `www` mit Proxy (orange Wolke). Ohne Proxy
   greifen die Routen nicht.
3. **Environment `production`** (*Settings → Environments*), *Deployment
   branches* nur `main` (das Repo ist öffentlich), mit den Secrets:

   | Secret | Inhalt |
   | --- | --- |
   | `CLOUDFLARE_API_TOKEN` | API-Token mit „Workers Scripts: Edit“ (Konto) und „Workers Routes: Edit“ (nur Zone `pertono.com`). Fehlt er, wird der Deploy mit einem Hinweis übersprungen. |
   | `CLOUDFLARE_ACCOUNT_ID` | Konto-ID aus dem Cloudflare-Dashboard |

4. **Erster Deploy**, solange die DNS-Einträge noch ohne Proxy laufen:
   Workflow von Hand starten, „Live-Domain prüfen“ **aus**. Die Site unter der
   workers.dev-Adresse ansehen, die Einträge auf Proxy stellen, den Workflow
   noch einmal mit der Prüfung laufen lassen.

**Zurück auf den vorigen Stand:** Dashboard → Workers → `pertono-website` →
Deployments → „Rollback“, oder den Commit auf `main` zurücknehmen.

## App-Deeplinks (Einladungslinks)

Die Einladungsmail der App verlinkt auf `https://pertono.com/einladung/<Code>`.
Dieser Pfad gehört der App, nicht der Landing Page:

- **App installiert:** Android (und später iOS) fängt den Link auf
  Betriebssystem-Ebene ab und öffnet die App direkt — der Server wird nie
  erreicht. Das setzt die Domain-Verifizierung über die beiden Dateien in
  [`public/.well-known/`](public/.well-known/) voraus.
- **Keine App:** [`worker/index.mjs`](worker/index.mjs) leitet mit `302` auf `https://app.pertono.com/?invite=<Code>` weiter (Code als
  Query, weil ein `#`-Fragment einen Redirect nicht zuverlässig überlebt); die
  Web-App löst den Code dort ein.

Den Content-Type der endungslosen `apple-app-site-association` setzt
`public/_headers`. Der Deploy **prüft im Anschluss gegen die Live-Site**, dass
beide Dateien erreichbar sind, den richtigen Content-Type haben und der Redirect
den Code trägt. Ein grüner Deploy mit totem Deeplink ist damit ausgeschlossen.

**Zwei Werte müssen noch eingetragen werden** (Platzhalter im Code, CI warnt
solange sie stehen):

| Datei | Platzhalter | Wert |
| --- | --- | --- |
| `public/.well-known/assetlinks.json` | `REPLACE_WITH_PLAY_APP_SIGNING_SHA256_FINGERPRINT` | SHA-256 des **Play-App-Signing**-Zertifikats (Play Console → *Einrichtung → App-Integrität → App-Signatur*), Format `AB:CD:…` |
| `public/.well-known/apple-app-site-association` | `REPLACE_WITH_APPLE_TEAM_ID` | Apple **Team ID** (10 Zeichen); die AASA ist bis dahin vorbereitet, aber dormant |

Bis der Fingerprint stimmt, schlägt Androids Verifizierung bewusst geschlossen
fehl — der Link öffnet dann im Browser, was ohnehin der Fallback ist.

## Danach: Google Play Console

Sobald die Identitätsfelder gefüllt sind, `legalReviewDone = true` gesetzt ist
und die Seite live ist: `https://pertono.com/datenschutz/` als Datenschutz-URL
im Play Console App-Content eintragen. Das dauerhafte `noindex` der
Rechtsseiten stört dabei nicht — die URL muss nur öffentlich erreichbar sein.
