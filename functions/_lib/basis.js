/* =========================================================
   GEMEINSAME HELFER FÜR DIE KASSE (Cloudflare Pages Functions)
   Shopdaten und Preisrechnung kommen aus denselben Dateien wie im Browser.
   Benötigte Einstellungen bei Cloudflare (Pages → Einstellungen):
     KV-Bindung   BESTELLUNGEN
     Geheimnis    STRIPE_SECRET_KEY      (eingeschränkter Schlüssel reicht)
     Geheimnis    STRIPE_WEBHOOK_SECRET  (whsec_…)
     Geheimnis    ADMIN_PASSWORT         (für /verwaltung)
   ========================================================= */
import "../../assets/js/daten.js";
import "../../assets/js/preise.js";

export const SHOP = globalThis.SHOP;
export const K = globalThis.TRAINERKARTE;
export const LAENDER = globalThis.LAENDER_CODES;
export const { trainerkartePruefen, trainerkarteFotoAnzahl, trainerkartePreis, trainerkarteBearbeitung } = globalThis;

export function json(daten, status = 200) {
  return new Response(JSON.stringify(daten), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
}
export const fehler = (status, meldung) => json({ fehler: meldung }, status);

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
export const eur = (x) => new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(x);
export const cent = (x) => Math.round(x * 100);
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/* Bestellnummer, z. B. FA-261210-7K3Q */
export function bestellNummer(jetzt = new Date()) {
  const d = jetzt.toISOString().slice(2, 10).replace(/-/g, "");
  const zeichen = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const zufall = crypto.getRandomValues(new Uint8Array(4));
  return `FA-${d}-${Array.from(zufall, (b) => zeichen[b % zeichen.length]).join("")}`;
}

/* Stripe-API ohne Zusatzpakete: Formular-Kodierung mit verschachtelten Feldern */
export function formular(daten, praefix = "", ziel = new URLSearchParams()) {
  for (const [schluessel, wert] of Object.entries(daten)) {
    if (wert === undefined || wert === null || wert === "") continue;
    const name = praefix ? `${praefix}[${schluessel}]` : schluessel;
    if (typeof wert === "object") formular(wert, name, ziel);
    else ziel.append(name, String(wert));
  }
  return ziel;
}
export async function stripe(env, pfad, daten) {
  const antwort = await fetch(`https://api.stripe.com/v1/${pfad}`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${env.STRIPE_SECRET_KEY}`,
      "content-type": "application/x-www-form-urlencoded"
    },
    body: formular(daten)
  });
  const ergebnis = await antwort.json();
  if (!antwort.ok) throw new Error((ergebnis.error && ergebnis.error.message) || `Stripe-Fehler ${antwort.status}`);
  return ergebnis;
}

/* Webhook-Signatur von Stripe prüfen (HMAC-SHA256, max. 5 Minuten alt) */
export async function stripeSignaturOk(rohtext, kopf, geheimnis, jetzt = Date.now()) {
  if (!kopf || !geheimnis) return false;
  let zeit = null;
  const signaturen = [];
  for (const teil of kopf.split(",")) {
    const [k, v] = teil.split("=");
    if (k === "t") zeit = parseInt(v, 10);
    if (k === "v1" && v) signaturen.push(v);
  }
  if (!zeit || !signaturen.length || Math.abs(jetzt / 1000 - zeit) > 300) return false;
  const kodierer = new TextEncoder();
  const schluessel = await crypto.subtle.importKey("raw", kodierer.encode(geheimnis), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", schluessel, kodierer.encode(`${zeit}.${rohtext}`));
  const hex = Array.from(new Uint8Array(mac), (b) => b.toString(16).padStart(2, "0")).join("");
  return signaturen.some((s) => gleich(s, hex));
}
export function gleich(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let unterschied = 0;
  for (let i = 0; i < a.length; i++) unterschied |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return unterschied === 0;
}

/* Kurzbeschreibung einer Karte für Übersicht und Stripe */
export function zusammenfassung(k) {
  const zeilen = [`Name: „${k.name}“`, `Sprache: ${k.sprache}`];
  if (k.modus === "fertig") zeilen.push("Eigenes Bild als Sammelkarte");
  else {
    zeilen.push(`Personen: ${k.personen}`);
    if (k.haustiere) zeilen.push(`Haustiere: ${k.haustiere}`);
    k.kreaturen.forEach((t, i) => zeilen.push(`Kreatur ${i + 1}: ${t}`));
    const hg = k.hintergrund === "eigen" ? `Eigener Wunsch (${k.hintergrundText})` : (K.hintergruende.find((h) => h.id === k.hintergrund) || {}).name;
    zeilen.push(`Hintergrund: ${hg}`);
    zeilen.push(`Ausschnitt: ${k.ausschnitt === "ganz" ? "Ganzkörper" : "Halbkörper"}`);
    if (k.szene) zeilen.push(`Szene: ${k.szene}`);
  }
  zeilen.push(`Exemplare: ${k.exemplare}`);
  if (k.jumbo) zeilen.push(`Jumbo-Karten: ${k.jumbo}`);
  return zeilen;
}
export function fotoRollen(k) {
  if (k.modus === "fertig") return ["Fertiges Bild"];
  return [
    ...Array.from({ length: k.personen }, (_, i) => `Person ${i + 1}`),
    ...Array.from({ length: k.haustiere }, (_, i) => `Haustier ${i + 1}`)
  ];
}

/* Bestellung speichern, mit Kurzinfos für die Liste in der Verwaltung */
export async function bestellungSpeichern(env, b) {
  await env.BESTELLUNGEN.put(`bestellung:${b.id}`, JSON.stringify(b), {
    metadata: { zeit: b.zeit, status: b.status, ablauf: b.ablauf, name: b.kunde.name, land: b.kunde.land, summe: b.summe }
  });
}
export const bestellungLaden = (env, id) => env.BESTELLUNGEN.get(`bestellung:${id}`, { type: "json" });

export const STATUS = {
  wartet_auf_zahlung: "Wartet auf Zahlung",
  zahlung_ausstehend: "Zahlung in Bearbeitung",
  bezahlt: "Bezahlt",
  zahlung_fehlgeschlagen: "Zahlung fehlgeschlagen",
  abgelaufen: "Nicht bezahlt (abgelaufen)"
};
export const ABLAUF = {
  neu: "Neu",
  entwurf: "Entwurf geschickt",
  freigegeben: "Freigegeben",
  versendet: "Versendet",
  storniert: "Storniert"
};
