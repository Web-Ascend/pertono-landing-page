// Worker für pertono.com. Die Seiten sind statische Assets und gehen an diesem
// Script vorbei; es läuft nur für die Pfade in wrangler.jsonc
// (run_worker_first): Einladungslinks und die Sprachpfade der Vorgänger-Site.
//
// static-Header (public/_headers) gelten nicht für Antworten, die hier
// entstehen — deshalb setzt redirect() die nötigen selbst.

// Dieselben Zeichen wie in der App: Gruppen aus Buchstaben und Ziffern.
const INVITE = /^\/einladung\/([A-Za-z0-9-]+)\/?$/;
const OLD_LOCALE = /^\/(de|en)(\/.*)?$/;

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);

    // Einladungslinks (pertono.com/einladung/<Code>) gehören der App. Ist sie
    // installiert und die Domain verifiziert (/.well-known/), fängt das
    // Betriebssystem den Link vorher ab; hier landet nur, wer keine App hat.
    // Der Code geht als Query weiter: Ein #-Fragment überlebt einen Redirect
    // nicht zuverlässig. 302, weil das Ziel vom Gerät abhängt und nicht
    // dauerhaft gecacht werden darf. no-referrer, damit der Code nicht
    // zusätzlich über den Referer-Header mitwandert.
    const invite = INVITE.exec(pathname);
    if (invite) return redirect(302, `https://app.pertono.com/?invite=${invite[1]}`, "no-referrer");

    // Alte Links der Vorgänger-Site landen auf der Startseite statt auf 404.
    if (OLD_LOCALE.test(pathname)) return redirect(301, "https://pertono.com/", "strict-origin-when-cross-origin");

    return env.ASSETS.fetch(request);
  },
};

function redirect(status, location, referrerPolicy) {
  return new Response(null, {
    status,
    headers: {
      Location: location,
      "Referrer-Policy": referrerPolicy,
      "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
      "X-Content-Type-Options": "nosniff",
      ...(status === 302 ? { "Cache-Control": "no-store" } : {}),
    },
  });
}
