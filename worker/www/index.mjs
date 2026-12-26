// www.pertono.com → pertono.com, Pfad und Query bleiben. Ein eigener Worker,
// damit die Website selbst ohne Script ausgeliefert wird: Ein Script vor jeder
// Seite wäre eine Stelle mehr, an der sie ausfallen kann.
export default {
  fetch(request) {
    const url = new URL(request.url);
    return new Response(null, {
      status: 301,
      headers: {
        Location: `https://pertono.com${url.pathname}${url.search}`,
        "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
      },
    });
  },
};
