/* /verwaltung/bestellung/<Nummer> – alle Angaben einer Bestellung mit Fotos; Bearbeitungsstand ändern */
import { esc, eur, STATUS, ABLAUF, K, bestellungLaden, bestellungSpeichern } from "../../_lib/basis.js";
import { seite } from "../../_lib/seite.js";

function laenderName(code) {
  try { return new Intl.DisplayNames(["de"], { type: "region" }).of(code) || code; } catch { return code; }
}

export async function onRequestGet({ env, params }) {
  const b = await bestellungLaden(env, params.id);
  if (!b) return seite("Nicht gefunden", `<h1>Bestellung nicht gefunden</h1><p><a href="/verwaltung">Zurück zur Liste</a></p>`);
  const k = b.kunde;
  const datum = new Date(b.zeit).toLocaleString("de-DE", { timeZone: "Europe/Berlin", dateStyle: "medium", timeStyle: "short" });

  const karten = b.posten.map((p, i) => `
    <div class="karte">
      <h2 style="margin-top:0">Karte ${i + 1}: „${esc(p.konfig.name)}“ <span class="leise">· ${eur(p.summe)} · Bearbeitung ${esc(p.bearbeitung)}</span></h2>
      <ul>${p.zeilen.map((z) => `<li>${esc(z)}</li>`).join("")}</ul>
      <details style="margin:.5rem 0"><summary class="leise">Preis-Aufschlüsselung</summary>
        <ul>${p.preiszeilen.map(([t, w]) => `<li>${esc(t)}: ${eur(w)}</li>`).join("")}</ul>
      </details>
      <div class="fotos">${p.fotos.map((f) => `
        <figure>
          <a href="/verwaltung/foto/${encodeURIComponent(f.id)}" target="_blank" rel="noopener"><img src="/verwaltung/foto/${encodeURIComponent(f.id)}" alt="${esc(f.rolle)}" loading="lazy"></a>
          <figcaption>${esc(f.rolle)} · <a href="/verwaltung/foto/${encodeURIComponent(f.id)}?download=1">Herunterladen</a></figcaption>
        </figure>`).join("")}</div>
    </div>`).join("");

  const knoepfe = Object.entries(ABLAUF).map(([wert, text]) =>
    `<button name="ablauf" value="${wert}" class="${b.ablauf === wert ? "aktiv" : ""}">${esc(text)}</button>`).join("");

  return seite(b.id, `
    <p><a href="/verwaltung">← Alle Bestellungen</a></p>
    <h1>${esc(b.id)}</h1>
    <div class="karte">
      <p><b>Zahlung:</b> <span class="marke ${b.status === "bezahlt" ? "bezahlt" : "offen"}">${esc(STATUS[b.status] || b.status)}</span>
        · <b>Gesamt:</b> ${eur(b.summe)} ${b.versand ? `<span class="leise">(inkl. Versand ${eur(b.versand)})</span>` : `<span class="leise">(Versand Deutschland ohne Zusatzkosten)</span>`}
        · <span class="leise">bestellt am ${esc(datum)}</span></p>
      <form method="post">${knoepfe}</form>
      <p class="leise" style="margin:.25rem 0 0">Fotos werden ${K.fotoAufbewahrungTage || 90} Tage nach dem Hochladen automatisch gelöscht. Bitte vorher herunterladen.</p>
    </div>
    <div class="karte">
      <h2 style="margin-top:0">Lieferadresse</h2>
      <p style="margin:0">${esc(k.name)}<br>${esc(k.strasse)}${k.zusatz ? `<br>${esc(k.zusatz)}` : ""}<br>${esc(k.plz)} ${esc(k.ort)}<br>${esc(laenderName(k.land))}</p>
      <p style="margin:.75rem 0 0"><a href="mailto:${esc(k.email)}?subject=${encodeURIComponent(`Deine Bestellung ${b.id}`)}">${esc(k.email)}</a>${k.telefon ? ` · ${esc(k.telefon)}` : ""}</p>
    </div>
    ${karten}`);
}

export async function onRequestPost({ env, params, request }) {
  const b = await bestellungLaden(env, params.id);
  if (!b) return new Response("Nicht gefunden", { status: 404 });
  const form = await request.formData();
  const ablauf = form.get("ablauf");
  if (ABLAUF[ablauf]) {
    b.ablauf = ablauf;
    b.ablaufGeaendert = new Date().toISOString();
    await bestellungSpeichern(env, b);
  }
  return Response.redirect(new URL(request.url).toString(), 303);
}
