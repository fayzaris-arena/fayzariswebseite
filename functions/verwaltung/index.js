/* GET /verwaltung – Liste aller Bestellungen, neueste zuerst */
import { esc, eur, STATUS, ABLAUF } from "../_lib/basis.js";
import { seite } from "../_lib/seite.js";

export async function onRequestGet({ env, request }) {
  const nurBezahlt = new URL(request.url).searchParams.get("alle") !== "1";
  const eintraege = [];
  let cursor;
  do {
    const liste = await env.BESTELLUNGEN.list({ prefix: "bestellung:", cursor });
    eintraege.push(...liste.keys);
    cursor = liste.list_complete ? null : liste.cursor;
  } while (cursor);

  const zeilen = eintraege
    .map((e) => ({ id: e.name.slice("bestellung:".length), ...(e.metadata || {}) }))
    .filter((b) => !nurBezahlt || b.status === "bezahlt" || b.status === "zahlung_ausstehend")
    .sort((a, b) => String(b.zeit).localeCompare(String(a.zeit)));

  const tabelle = zeilen.length ? `
    <table>
      <thead><tr><th>Datum</th><th>Bestellung</th><th>Kunde</th><th class="verstecken-klein">Land</th><th>Zahlung</th><th>Bearbeitung</th><th class="zahl">Summe</th></tr></thead>
      <tbody>${zeilen.map((b) => `
        <tr>
          <td>${esc(new Date(b.zeit).toLocaleString("de-DE", { timeZone: "Europe/Berlin", dateStyle: "short", timeStyle: "short" }))}</td>
          <td><a href="/verwaltung/bestellung/${encodeURIComponent(b.id)}">${esc(b.id)}</a></td>
          <td>${esc(b.name)}</td>
          <td class="verstecken-klein">${esc(b.land)}</td>
          <td><span class="marke ${b.status === "bezahlt" ? "bezahlt" : "offen"}">${esc(STATUS[b.status] || b.status)}</span></td>
          <td>${esc(ABLAUF[b.ablauf] || b.ablauf || "")}</td>
          <td class="zahl">${typeof b.summe === "number" ? eur(b.summe) : ""}</td>
        </tr>`).join("")}</tbody>
    </table>` : `<div class="karte">Noch keine ${nurBezahlt ? "bezahlten " : ""}Bestellungen.</div>`;

  return seite("Bestellungen", `
    <h1>Bestellungen</h1>
    <p class="leise">${nurBezahlt
      ? `Es werden nur bezahlte Bestellungen gezeigt. <a href="/verwaltung?alle=1">Alle anzeigen (auch abgebrochene)</a>`
      : `Alle Bestellungen, auch nicht bezahlte. <a href="/verwaltung">Nur bezahlte anzeigen</a>`}</p>
    ${tabelle}`);
}
