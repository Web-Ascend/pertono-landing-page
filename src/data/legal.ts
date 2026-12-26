/**
 * Die eine Stelle für alle Identitäts- und Pflichtangaben von Impressum und
 * Datenschutzerklärung.
 *
 * Quellen der ausgefüllten Werte — nichts hier ist erfunden:
 *  - Anbieter, Anschrift, Telefon: Impressum der live geschalteten
 *    lets-rave.com (gleicher Inhaber, Repo lets-rave_landing-page).
 *  - Aufsichtsbehörde (LDI NRW): Datenschutzerklärung von lets-rave.com.
 *  - Auftragsverarbeiter Supabase/Brevo: pertono-Repo (README,
 *    docs/architecture.md, supabase/functions/).
 *  - Die BEIDEN Push-Wege: app/lib/src/core/push/ (firebase_bootstrap.dart,
 *    web_push_registrar.dart) und supabase/functions/_shared/push/ (fcm.ts,
 *    web_push.ts) im pertono-Repo. Sie haben verschiedene Empfänger und
 *    verschiedene Rechtsfolgen und stehen deshalb getrennt unten.
 *  - Webspace: die Deploy-Workflows beider Repos.
 *
 * Ein TODO-Feld bleibt leer, solange die Quellen es nicht hergeben — eine
 * plausibel aussehende falsche Angabe ist gefährlicher als eine
 * offensichtlich leere.
 *
 * Die Rechtsseiten (/datenschutz/, /impressum/) tragen ihr noindex DAUERHAFT
 * und unabhängig von dieser Datei — sie sollen nie in einem Suchindex landen
 * (die Play Console braucht nur Erreichbarkeit, keine Indexierung). Das Gate
 * hier unten konsumiert das BaseLayout für JEDE Seite der Site — Startseite,
 * Preise, Ratgeber, Vergleiche: solange ein TODO offen oder `reviewDone`
 * false ist, bleibt alles auf noindex (eine öffentliche Preisseite mit
 * unfertigem Impressum gehört genauso wenig in den Index wie die Startseite).
 * Es gibt keinen zweiten Schalter, der vergessen werden kann.
 */

/** Sichtbarer Platzhalter, identisch zu den Quelltexten im pertono-Repo. */
export const TODO = "[ausfüllen]";

/**
 * True, seit die Texte gegen den Ist-Zustand der Site geprüft sind — nicht
 * anwaltlich, sondern gegen den Code: Audit vom 16.09.2026 ergab keine
 * Formulare, kein Fetch, keine externen Skripte, keine Cookies und keinen
 * Web-Storage in src/ (einzige externe Verweise: der Play-Store-Link und das
 * schema.org-Vokabular im JSON-LD). Seit 27.10.2026 kommt genau ein externes
 * Skript dazu: das selbst betriebene Plausible (insights.pertono.com) im
 * BaseLayout. Abschnitt 7 der Datenschutzerklärung beschreibt diesen Zustand. Die anwaltliche Prüfung folgt im
 * Kanzlei-Mandat und ist auf Entscheidung des Inhabers bewusst kein
 * Index-Blocker mehr. Wer der Site eine neue Datenverarbeitung hinzufügt
 * (Formular, Analytics, externes Embed), stellt hier zurück auf false,
 * bis die Datenschutzerklärung sie beschreibt.
 */
export const reviewDone = true;

/** Anbieter- und Pflichtangaben (§ 5 DDG, Art. 13 DSGVO). */
export const provider = {
  companyName: "Jan Solga (Einzelunternehmer)",
  street: "Kettelerstraße 42",
  zipCity: "48147 Münster",
  country: "Deutschland",
  /** Einzelunternehmen — Inhaber und vertretungsberechtigt in einer Person. */
  representative: "Jan Solga (Inhaber)",
  email: "support@pertono.com",
  phone: "+49 1522 6886 187",
  /** Einzelunternehmen ohne Handelsregistereintrag (kein e.K.). */
  registerEntry: "Als Einzelunternehmen nicht im Handelsregister eingetragen.",
  /** Vom Inhaber bestätigt: Einzelunternehmer ohne USt-IdNr. */
  vatId: "Keine Umsatzsteuer-Identifikationsnummer nach § 27a UStG vorhanden.",
  /** Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV. */
  contentResponsible: "Jan Solga, Kettelerstraße 42, 48147 Münster",
  /**
   * Einzelunternehmen, keine Beschäftigten im Sinne von Art. 37 DSGVO /
   * § 38 BDSG — von der anwaltlichen Prüfung bestätigen lassen.
   */
  dataProtectionOfficer: "Nicht bestellt, da gesetzlich nicht erforderlich.",
  /** Zuständig für NRW (Sitz des Anbieters: Münster). */
  supervisoryAuthority:
    "Landesbeauftragte für Datenschutz und Informationsfreiheit Nordrhein-Westfalen (LDI NRW), www.ldi.nrw.de",
};

/** Auftragsverarbeiter aus Abschnitt "Speicherort" der Datenschutzerklärung. */
export const processors = {
  /** Datenbank, Auth und Speicher laufen auf Supabase (siehe pertono-Repo).
      Die Rolle ("Hosting" usw.) hängt die Datenschutz-Seite selbst an. */
  hosting: "Supabase",
  /**
   * Firebase Cloud Messaging existiert im Produkt NUR auf Android:
   * `firebaseBelongsOn` in app/lib/src/core/push/firebase_bootstrap.dart gibt
   * überall sonst false zurück, und `cloudMessagingProvider` liefert dort null
   * — der Web-Build und iOS legen also gar kein Gerätetoken an.
   */
  pushAndroid: "Google (Firebase Cloud Messaging)",
  /**
   * Der zweite, völlig getrennte Push-Weg: im Browser die Web-Push-Schnittstelle
   * (RFC 8291/8292), ohne Firebase und ohne Google-JavaScript auf der Seite.
   * Welcher Push-Dienst zustellt, entscheidet der Browser — siehe
   * supabase/functions/_shared/push/web_push.ts und DECISIONS.md §4.
   */
  pushWeb: "der Push-Dienst des jeweiligen Browsers (Google, Mozilla oder Apple)",
  /**
   * Brevo (Brevo SAS, Paris — EU-Anbieter mit EU-Datenhaltung). Account und
   * Versand-Subdomain send.pertono.com sind eingerichtet (DKIM/SPF/DMARC
   * in der DNS-Zone von pertono.com); das Backend stellt von MockEmailSender auf Brevo um.
   */
  email: "Brevo",
  /**
   * Cloudflare Turnstile, die Sicherheitsprüfung vor der Code-Anforderung.
   * Geladen nur auf der Anmeldeseite der App, im Browser direkt und auf
   * Android in einer WebView, und nur in Builds mit TURNSTILE_SITE_KEY
   * (pertono-Repo: app/lib/src/core/captcha/, app/web/turnstile.js). Seit dem
   * Web-Deploy vom 06.10.2026 ist der Key gesetzt. Einordnung und offene
   * Fragen: pertono-Repo, docs/auftragsverarbeitung.md (A.1, C.12).
   */
  captcha: "Cloudflare, Inc. (USA)",
  /**
   * Auslieferung von pertono.com, app.pertono.com und help.pertono.com über
   * Cloudflare Workers, und die DNS der Domain. Belegt durch die Workflows
   * "Deploy to Cloudflare" hier und in pertono-help und "Deploy web to
   * Cloudflare" im pertono-Repo. Bis dahin lag alles auf dem Webspace von
   * Checkdomain. Vereinsdaten laufen nicht über diesen Weg: Die App spricht
   * direkt mit Supabase.
   */
  webHost: "Cloudflare, Inc. (USA)",
  /**
   * Server der Besucherstatistik insights.pertono.com: Plausible Community
   * Edition, selbst betrieben (Antwort von /api/health nennt postgres und
   * clickhouse, davor Caddy). Die IP 178.104.124.198 liegt laut RIPE im Netz
   * CLOUD-NBG1 der Hetzner Online GmbH, Land DE — geprüft am 25.10.2026.
   * Eingebunden in der Web-App (pertono-Repo: app/web/index.html) und seit
   * 27.10.2026 auf dieser Website (src/layouts/BaseLayout.astro), nicht in
   * der Android-App.
   */
  analyticsHost: "Hetzner Online GmbH (Rechenzentrum Nürnberg, Deutschland)",
};

/**
 * Angaben zum Speicherort und zur Drittlandsübermittlung, die weder das
 * pertono-Repo noch dieses Repo hergeben: beides sind Konsolen- bzw.
 * Vertragstatsachen (Supabase-Dashboard, Google-Vertragsunterlagen).
 *
 * Sie stehen hier als sichtbarer Platzhalter, aus demselben Grund wie die
 * Anbieterangaben oben: eine plausibel klingende, aber ungeprüfte Aussage über
 * einen Speicherort ist gefährlicher als eine offensichtlich offene Stelle —
 * eine Datenschutzerklärung, die etwas Falsches behauptet, ist schlechter als
 * eine mit einer markierten Lücke.
 */
export const dataLocation = {
  /**
   * Aus dem Supabase-Dashboard des Projekts "pertono" abgelesen am
   * 16.09.2026: Region eu-west-1.
   */
  supabaseRegion: "eu-west-1 (AWS-Region Irland, EU)",
  /**
   * Google LLC ist unter dem EU-US Data Privacy Framework zertifiziert
   * (dataprivacyframework.gov, Participant 5780); die Zertifizierung umfasst
   * laut firebase.google.com/support/privacy auch Firebase Cloud Messaging.
   * Ergänzend gelten die Standardvertragsklauseln der Firebase Data
   * Processing and Security Terms (firebase.google.com/terms/
   * data-processing-terms), die mit der Nutzung von Firebase einbezogen
   * sind. Beides geprüft am 16.09.2026.
   */
  googleTransferBasis:
    "das EU-US Data Privacy Framework, unter dem Google zertifiziert ist, " +
    "ergänzt um die EU-Standardvertragsklauseln in Googles " +
    "Datenverarbeitungsbedingungen für Firebase",
  /**
   * Cloudflare gibt an, unter dem EU-US Data Privacy Framework zertifiziert
   * zu sein und daneben die EU-Standardvertragsklauseln in seinem DPA zu
   * verwenden (Cloudflare Trust Hub, „GDPR“). Vorgabe des Inhabers vom
   * 07.10.2026; die anwaltliche Prüfung steht wie für den ganzen Text aus.
   */
  cloudflareTransferBasis:
    "das EU-US Data Privacy Framework, unter dem Cloudflare zertifiziert ist, " +
    "ergänzt um die EU-Standardvertragsklauseln",
};

/** "Stand"-Datum der Datenschutzerklärung. */
export const lastUpdated = "26. Dezember 2026";

const allValues = [
  ...Object.values(provider),
  ...Object.values(processors),
  ...Object.values(dataLocation),
  lastUpdated,
];

/** True, solange mindestens ein Pflichtfeld noch den Platzhalter trägt. */
export const hasOpenTodos = allValues.includes(TODO);

/**
 * Vom BASELAYOUT für jede Seite konsumiert: noindex, bis alles vollständig
 * UND geprüft ist. Die Rechtsseiten und die 404 setzen ihr dauerhaftes
 * noindex zusätzlich selbst.
 */
export const noindex = hasOpenTodos || !reviewDone;
