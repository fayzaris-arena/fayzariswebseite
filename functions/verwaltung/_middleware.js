/* Schutz für /verwaltung: Passwortabfrage des Browsers (Benutzername egal, Passwort = ADMIN_PASSWORT) */
import { gleich } from "../_lib/basis.js";

export async function onRequest({ request, env, next }) {
  if (!env.ADMIN_PASSWORT || !env.BESTELLUNGEN) {
    return new Response("Die Verwaltung ist noch nicht eingerichtet.", { status: 503, headers: { "content-type": "text/plain; charset=utf-8" } });
  }
  const kopf = request.headers.get("authorization") || "";
  let passwort = "";
  if (kopf.startsWith("Basic ")) {
    try {
      const text = new TextDecoder().decode(Uint8Array.from(atob(kopf.slice(6)), (c) => c.charCodeAt(0)));
      passwort = text.slice(text.indexOf(":") + 1);
    } catch {}
  }
  if (!gleich(passwort, env.ADMIN_PASSWORT)) {
    return new Response("Bitte anmelden.", {
      status: 401,
      headers: { "www-authenticate": 'Basic realm="Fayzaris Verwaltung", charset="UTF-8"', "content-type": "text/plain; charset=utf-8" }
    });
  }
  /* Änderungen nur von der eigenen Seite aus */
  if (request.method !== "GET") {
    const herkunft = request.headers.get("origin");
    if (herkunft && herkunft !== new URL(request.url).origin) return new Response("Nicht erlaubt.", { status: 403 });
  }
  const antwort = await next();
  const neu = new Response(antwort.body, antwort);
  neu.headers.set("cache-control", "no-store");
  neu.headers.set("x-robots-tag", "noindex, nofollow");
  return neu;
}
