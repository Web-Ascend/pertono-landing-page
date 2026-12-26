import assert from "node:assert/strict";
import test from "node:test";
import worker from "./index.mjs";
import www from "./www/index.mjs";

const env = { ASSETS: { fetch: async () => new Response("Asset", { status: 404 }) } };
const get = (path) => worker.fetch(new Request(`https://pertono.com${path}`), env);

test("ein Einladungslink geht mit Code in die Web-App", async () => {
  for (const path of ["/einladung/ABCD-2345-EFGH", "/einladung/ABCD-2345-EFGH/", "/einladung/ABCD-2345-EFGH?utm=x"]) {
    const r = await get(path);
    assert.equal(r.status, 302, path);
    assert.equal(r.headers.get("Location"), "https://app.pertono.com/?invite=ABCD-2345-EFGH");
    assert.equal(r.headers.get("Referrer-Policy"), "no-referrer");
    assert.equal(r.headers.get("Cache-Control"), "no-store");
  }
});

test("was kein Code ist, wird nicht weitergeleitet", async () => {
  for (const path of ["/einladung/", "/einladung", "/einladung/a%20b", "/einladung/a/b", "/einladung/x&invite=y", "/einladung/%0d%0aX:1"]) {
    const r = await get(path);
    assert.equal(r.status, 404, path);
    assert.equal(r.headers.get("Location"), null, path);
  }
});

test("die alten Sprachpfade führen auf die Startseite", async () => {
  for (const path of ["/de", "/de/", "/en/", "/en/preise/"]) {
    const r = await get(path);
    assert.equal(r.status, 301, path);
    assert.equal(r.headers.get("Location"), "https://pertono.com/");
  }
  assert.equal((await get("/dein-verein/")).status, 404);
});

test("www behält Pfad und Query", () => {
  const r = www.fetch(new Request("https://www.pertono.com/preise/?a=1%202"));
  assert.equal(r.status, 301);
  assert.equal(r.headers.get("Location"), "https://pertono.com/preise/?a=1%202");
  // Ein Pfad mit doppeltem Schrägstrich darf nicht auf einen fremden Host zeigen.
  assert.equal(www.fetch(new Request("https://www.pertono.com//evil.example/")).headers.get("Location"), "https://pertono.com//evil.example/");
});
