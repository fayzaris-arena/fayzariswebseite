/* /verwaltung/foto/<id> – zeigt ein Kundenfoto (nur nach Anmeldung, siehe _middleware.js) */
import { UUID } from "../../_lib/basis.js";

export async function onRequestGet({ env, params, request }) {
  if (!UUID.test(params.id)) return new Response("Nicht gefunden", { status: 404 });
  const { value, metadata } = await env.BESTELLUNGEN.getWithMetadata(`foto:${params.id}`, { type: "stream" });
  if (!value) return new Response("Foto nicht mehr vorhanden (automatisch gelöscht oder nie angekommen).", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  const typ = (metadata && metadata.typ) || "image/jpeg";
  const endung = typ === "image/png" ? "png" : typ === "image/webp" ? "webp" : "jpg";
  const herunterladen = new URL(request.url).searchParams.get("download") === "1";
  return new Response(value, {
    headers: {
      "content-type": typ,
      "content-disposition": `${herunterladen ? "attachment" : "inline"}; filename="foto-${params.id.slice(0, 8)}.${endung}"`
    }
  });
}
