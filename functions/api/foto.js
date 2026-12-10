/* POST /api/foto – nimmt ein (im Browser verkleinertes) Kundenfoto an und speichert es.
   Fotos werden nach TRAINERKARTE.fotoAufbewahrungTage automatisch gelöscht. */
import { K, json, fehler } from "../_lib/basis.js";

const MAX_BYTES = 8 * 1024 * 1024;

export async function onRequestPost({ request, env }) {
  if (!env.BESTELLUNGEN) return fehler(503, "Die Kasse ist noch nicht eingerichtet. Bitte versuch es später noch einmal.");
  const typ = (request.headers.get("content-type") || "").split(";")[0].trim();
  if (!/^image\/(jpeg|png|webp)$/.test(typ)) return fehler(415, "Bitte nur Fotos als JPG oder PNG hochladen.");
  const laenge = parseInt(request.headers.get("content-length") || "0", 10);
  if (laenge > MAX_BYTES) return fehler(413, "Das Foto ist zu groß.");
  const daten = await request.arrayBuffer();
  if (!daten.byteLength || daten.byteLength > MAX_BYTES) return fehler(413, "Das Foto ist leer oder zu groß.");

  const id = crypto.randomUUID();
  await env.BESTELLUNGEN.put(`foto:${id}`, daten, {
    expirationTtl: (K.fotoAufbewahrungTage || 90) * 86400,
    metadata: { typ, groesse: daten.byteLength, zeit: new Date().toISOString() }
  });
  return json({ id });
}
