/* =========================================================
   SHOP-LOGIK – Kopf/Fußzeile, Produktraster, Produktseite, Warenkorb
   Normalerweise muss hier nichts geändert werden.
   ========================================================= */

const NAV = [
  { href: "index.html", text: "Start" },
  { href: "produkte.html", text: "Karten" },
  { href: "ueber-uns.html", text: "Über Fayzaris Arena" },
  { href: "kontakt.html", text: "Kontakt" }
];

/* ---------- Lieferländer (ISO-Codes, Namen kommen automatisch auf Deutsch) ---------- */
const LAENDER_CODES = (
  "AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ " +
  "CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR " +
  "GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IM IN IQ IR IS IT JE JM JO JP " +
  "KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ " +
  "NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW " +
  "SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL TM TN TO TR TT TV TW TZ " +
  "UA UG US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW"
).split(" ");
const LAND_SCHLUESSEL = "lieferland";

function landLaden() {
  try {
    const c = localStorage.getItem(LAND_SCHLUESSEL);
    if (c && LAENDER_CODES.includes(c)) return c;
  } catch {}
  return "DE";
}
function landSpeichern(code) {
  try { localStorage.setItem(LAND_SCHLUESSEL, code); } catch {}
}
function laenderOptionen(aktiv) {
  let namen = null;
  try { namen = new Intl.DisplayNames(["de"], { type: "region" }); } catch {}
  const liste = LAENDER_CODES.map((c) => ({ c, n: (namen && namen.of(c)) || c }))
    .sort((a, b) => (a.c === "DE" ? -1 : b.c === "DE" ? 1 : a.n.localeCompare(b.n, "de")));
  return liste.map((l) => `<option value="${l.c}"${l.c === aktiv ? " selected" : ""}>${esc(l.n)}</option>`).join("");
}

/* ---------- Hilfsfunktionen ---------- */
const preisFormat = new Intl.NumberFormat("de-DE", { style: "currency", currency: SHOP.waehrung });
const preis = (wert) => preisFormat.format(wert);
const findeProdukt = (id) => PRODUKTE.find((p) => p.id === id);
const sichtbareProdukte = () => PRODUKTE.filter((p) => !p.versteckt);
const produktLink = (p) => p.link || `produkt.html?id=${encodeURIComponent(p.id)}`;
const preisText = (p) => (p.ab ? "ab " : "") + preis(p.preis);
function esc(s) {
  return String(s).replace(/[&<>"']/g, (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[z]));
}

/* Ohne Foto wird eine Karte in der Vitrine gezeichnet (Format 4:5, wie Instagram-Bilder) */
let bildZaehler = 0;
function produktBild(p) {
  if (p.bild) return `<img src="${esc(p.bild)}" alt="${esc(p.name)}" loading="lazy">`;
  const n = ++bildZaehler;
  const f = esc(p.farbe || "#c9c3e6");
  return `<svg viewBox="0 0 400 500" role="img" aria-label="${esc(p.name)} (Platzhalterbild)" preserveAspectRatio="xMidYMid slice">
    <defs>
      <radialGradient id="pb-licht-${n}" cx="50%" cy="0%" r="95%"><stop offset="0" stop-color="#ffffff"/><stop offset=".72" stop-color="#efeef2"/></radialGradient>
      <linearGradient id="pb-holo-${n}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#8ff3ff"/><stop offset=".25" stop-color="#c7a6ff"/><stop offset=".5" stop-color="#ffb1d8"/><stop offset=".75" stop-color="#ffe9a6"/><stop offset="1" stop-color="#a6ffd4"/>
      </linearGradient>
      <linearGradient id="pb-motiv-${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${f}"/><stop offset="1" stop-color="#3d2f63"/></linearGradient>
      <filter id="pb-schatten-${n}" x="-30%" y="-20%" width="160%" height="150%"><feDropShadow dx="0" dy="16" stdDeviation="13" flood-color="#241848" flood-opacity=".32"/></filter>
    </defs>
    <rect width="400" height="500" fill="url(#pb-licht-${n})"/>
    <rect x="95" y="103" width="210" height="293" rx="10" fill="#17141f" filter="url(#pb-schatten-${n})"/>
    <rect x="104.5" y="112.5" width="191" height="274" rx="6" fill="none" stroke="#fff" stroke-opacity=".25"/>
    <rect x="114" y="125" width="112" height="9" rx="2" fill="#fff" fill-opacity=".6"/>
    <rect x="114" y="144" width="172" height="129" rx="3" fill="url(#pb-motiv-${n})"/>
    <rect x="114" y="289" width="172" height="5" rx="2" fill="#fff" fill-opacity=".25"/>
    <rect x="114" y="302" width="140" height="5" rx="2" fill="#fff" fill-opacity=".25"/>
    <rect x="114" y="315" width="104" height="5" rx="2" fill="#fff" fill-opacity=".25"/>
    <rect x="114" y="368" width="62" height="4" rx="2" fill="#fff" fill-opacity=".55"/>
    <circle cx="281" cy="370" r="3" fill="#b8975a"/>
    <rect x="95" y="103" width="210" height="293" rx="10" fill="url(#pb-holo-${n})" fill-opacity=".3" style="mix-blend-mode:screen"/>
  </svg>`;
}

/* ---------- Holografische Karte: fängt das Licht, wenn man sie bewegt ---------- */
function baueHolo() {
  const ruhig = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("[data-holo]").forEach((karte) => {
    const flaeche = karte.closest("[data-holo-flaeche]") || karte;
    const setze = (e) => {
      const r = karte.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      karte.classList.add("bewegt", "beruehrt");
      karte.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
      karte.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
      if (!ruhig) {
        karte.style.setProperty("--rx", `${((0.5 - y) * 14).toFixed(2)}deg`);
        karte.style.setProperty("--ry", `${((x - 0.5) * 18).toFixed(2)}deg`);
      }
    };
    const zurueck = () => {
      karte.classList.remove("bewegt");
      karte.style.setProperty("--rx", "0deg");
      karte.style.setProperty("--ry", "0deg");
    };
    flaeche.addEventListener("pointermove", setze);
    flaeche.addEventListener("pointerleave", zurueck);
    flaeche.addEventListener("pointercancel", zurueck);
  });
}

function zeigeToast(text) {
  let t = document.querySelector(".toast");
  if (!t) {
    t = document.createElement("div");
    t.className = "toast";
    t.setAttribute("role", "status");
    document.body.appendChild(t);
  }
  t.textContent = text;
  t.classList.add("sichtbar");
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove("sichtbar"), 2500);
}

/* ---------- Fotos zu Bestellungen (im Browser gespeichert, IndexedDB) ---------- */
const FotoDB = {
  _db: null,
  oeffnen() {
    if (!this._db) {
      this._db = new Promise((ok, fehler) => {
        if (!window.indexedDB) return fehler(new Error("kein IndexedDB"));
        const anfrage = indexedDB.open("fayzaris", 1);
        anfrage.onupgradeneeded = () => anfrage.result.createObjectStore("fotos");
        anfrage.onsuccess = () => ok(anfrage.result);
        anfrage.onerror = () => fehler(anfrage.error);
      });
    }
    return this._db;
  },
  async _tx(modus, arbeit) {
    const db = await this.oeffnen();
    return new Promise((ok, fehler) => {
      const tx = db.transaction("fotos", modus);
      const ergebnis = arbeit(tx.objectStore("fotos"));
      tx.oncomplete = () => ok(ergebnis && "result" in ergebnis ? ergebnis.result : undefined);
      tx.onerror = () => fehler(tx.error);
      tx.onabort = () => fehler(tx.error);
    });
  },
  speichern(schluessel, blob) { return this._tx("readwrite", (s) => { s.put(blob, schluessel); }); },
  laden(schluessel) { return this._tx("readonly", (s) => s.get(schluessel)); },
  loeschen(praefix) { return this._tx("readwrite", (s) => { s.delete(IDBKeyRange.bound(praefix, praefix + "\uffff")); }); }
};

/* ---------- Warenkorb (im Browser gespeichert) ---------- */
const WK_SCHLUESSEL = "warenkorb";
let speicherFallback = [];

function wkLaden() {
  try { return JSON.parse(localStorage.getItem(WK_SCHLUESSEL)) || []; }
  catch { return speicherFallback; }
}
function wkSpeichern(posten) {
  speicherFallback = posten;
  try { localStorage.setItem(WK_SCHLUESSEL, JSON.stringify(posten)); } catch {}
  wkZahlAktualisieren();
}
function wkHinzufuegen(id, menge = 1, option = "") {
  const posten = wkLaden();
  const vorhanden = posten.find((x) => x.id === id && x.option === option);
  if (vorhanden) vorhanden.menge += menge;
  else posten.push({ id, menge, option });
  wkSpeichern(posten);
}
function wkAnzahl() { return wkLaden().reduce((s, x) => s + x.menge, 0); }
function wkZahlAktualisieren() {
  document.querySelectorAll(".warenkorb-zahl").forEach((el) => { el.textContent = wkAnzahl(); });
}

/* ---------- Kopf- und Fußzeile ---------- */
function baueLayout() {
  const seite = location.pathname.split("/").pop() || "index.html";

  const kopf = document.getElementById("kopf");
  if (kopf) {
    const stern = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0l1.9 6.1L16 8l-6.1 1.9L8 16l-1.9-6.1L0 8l6.1-1.9z"/></svg>`;
    kopf.outerHTML = `
      ${SHOP.ankuendigung ? `<div class="ankuendigung">${stern}<span>${esc(SHOP.ankuendigung)}</span></div>` : ""}
      <header class="kopf">
        <div class="container kopf__innen">
          <button class="menue-knopf" aria-label="Menü öffnen" aria-expanded="false" aria-controls="hauptnav">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h18"/></svg>
          </button>
          <nav class="nav" id="hauptnav" aria-label="Hauptmenü">
            ${NAV.map((n) => `<a href="${n.href}"${n.href === seite ? ' aria-current="page"' : ""}>${n.text}</a>`).join("")}
          </nav>
          <a class="logo" href="index.html">${esc(SHOP.marke || SHOP.name)}</a>
          <div class="kopf__aktionen">
            <a class="warenkorb-link" href="warenkorb.html" aria-label="Warenkorb">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M5.5 8h13l-1 12h-11l-1-12z"/><path d="M9 8a3 3 0 0 1 6 0"/></svg>
              <span class="text">Warenkorb</span>
              <span class="warenkorb-zahl">0</span>
            </a>
          </div>
        </div>
      </header>`;
    const knopf = document.querySelector(".menue-knopf");
    const nav = document.getElementById("hauptnav");
    knopf.addEventListener("click", () => {
      const offen = nav.classList.toggle("offen");
      knopf.setAttribute("aria-expanded", offen);
    });
  }

  const fuss = document.getElementById("fuss");
  if (fuss) {
    fuss.outerHTML = `
      <footer class="fuss">
        <div class="container">
          <div class="fuss__raster">
            <div>
              <h3>Shop</h3>
              <ul>
                <li><a href="produkte.html">Alle Karten</a></li>
                <li><a href="warenkorb.html">Warenkorb</a></li>
                <li><a href="versand-zahlung.html">Versand &amp; Zahlung</a></li>
              </ul>
            </div>
            <div>
              <h3>Info</h3>
              <ul>
                <li><a href="ueber-uns.html">Über Fayzaris Arena</a></li>
                <li><a href="kontakt.html">Kontakt</a></li>
                ${SHOP.instagram ? `<li><a href="${esc(SHOP.instagram)}" rel="noopener">Instagram</a></li>` : ""}
              </ul>
            </div>
            <div>
              <h3>Rechtliches</h3>
              <ul>
                <li><a href="impressum.html">Impressum</a></li>
                <li><a href="datenschutz.html">Datenschutz</a></li>
                <li><a href="agb.html">AGB</a></li>
                <li><a href="widerruf.html">Widerrufsbelehrung</a></li>
                <li><a class="widerruf-knopf" href="widerruf.html#widerrufen">Bestellung widerrufen</a></li>
              </ul>
            </div>
          </div>
          <div class="fuss__unten">Fayzaris-Arena · Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.</div>
        </div>
      </footer>`;
  }

  document.querySelectorAll("[data-shopname]").forEach((el) => { el.textContent = SHOP.name; });
  document.querySelectorAll("[data-shop-email]").forEach((el) => { el.textContent = SHOP.email; el.href = "mailto:" + SHOP.email; });
  document.querySelectorAll("[data-shop-telefon]").forEach((el) => { el.textContent = SHOP.telefon; });
  wkZahlAktualisieren();
}

/* ---------- Produktraster ---------- */
function produktKarte(p) {
  return `
    <a class="karte" href="${produktLink(p)}">
      <div class="karte__bild">${produktBild(p)}${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ""}</div>
      <h3 class="karte__name">${esc(p.name)}</h3>
      <div class="karte__preis">${preisText(p)}${p.preisAlt ? `<span class="preis-alt">${preis(p.preisAlt)}</span>` : ""}</div>
    </a>`;
}

function baueRaster() {
  document.querySelectorAll("[data-produkt-raster]").forEach((raster) => {
    const alle = sichtbareProdukte();
    const limit = parseInt(raster.dataset.limit, 10) || alle.length;
    const zeichne = (kat) => {
      const liste = alle.filter((p) => !kat || p.kategorie === kat).slice(0, limit);
      raster.innerHTML = liste.map(produktKarte).join("");
    };

    const filter = document.querySelector("[data-filter]");
    const kategorien = [...new Set(alle.map((p) => p.kategorie))];
    const wunsch = new URLSearchParams(location.search).get("kategorie");
    const start = filter && kategorien.includes(wunsch) ? wunsch : "";
    zeichne(start);

    if (filter) {
      filter.innerHTML = [`<button class="${start ? "" : "aktiv"}" data-kat="">Alle</button>`]
        .concat(kategorien.map((k) => `<button class="${k === start ? "aktiv" : ""}" data-kat="${esc(k)}">${esc(k)}</button>`)).join("");
      filter.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        filter.querySelectorAll("button").forEach((x) => x.classList.toggle("aktiv", x === b));
        zeichne(b.dataset.kat);
      });
    }
  });
}

/* ---------- Produktseite ---------- */
function baueProduktseite() {
  const ziel = document.querySelector("[data-produktseite]");
  if (!ziel) return;
  const id = new URLSearchParams(location.search).get("id");
  const p = findeProdukt(id) || sichtbareProdukte()[0];
  if (p.link) { location.replace(p.link); return; }
  document.title = `${p.name} – ${SHOP.name}`;

  ziel.innerHTML = `
    <nav class="brotkrumen" aria-label="Pfad"><a href="index.html">Start</a> / <a href="produkte.html">Karten</a> / ${esc(p.name)}</nav>
    <div class="produkt">
      <div class="produkt__bild">${produktBild(p)}</div>
      <div>
        <p class="leise">${esc(p.kategorie)}</p>
        <h1>${esc(p.name)}</h1>
        <div class="produkt__preis">${preis(p.preis)}${p.preisAlt ? `<span class="preis-alt">${preis(p.preisAlt)}</span>` : ""}</div>
        <p>${esc(p.kurz)}</p>
        ${p.optionen ? `
          <div class="feld">
            <label>${esc(p.optionen.name)}</label>
            <div class="optionen" data-optionen>
              ${p.optionen.werte.map((w, i) => `<button type="button" class="${i === 0 ? "aktiv" : ""}" data-wert="${esc(w)}">${esc(w)}</button>`).join("")}
            </div>
          </div>` : ""}
        <div class="feld">
          <label for="menge">Menge</label>
          <div class="menge">
            <button type="button" data-menge="-1" aria-label="Weniger">−</button>
            <input id="menge" type="number" min="1" value="1" inputmode="numeric">
            <button type="button" data-menge="1" aria-label="Mehr">+</button>
          </div>
        </div>
        <button class="btn" style="width:100%" data-in-warenkorb>In den Warenkorb</button>
        <p class="leise" style="font-size:.9rem;margin-top:.75rem">Gemäß § 19 UStG keine Umsatzsteuer · Versand nach Deutschland kostenlos, weltweit ${preis(SHOP.versandkosten)}</p>
        <div class="produkt__details">
          <details open><summary>Beschreibung</summary><p>Hier steht eine ausführliche Beschreibung: Material, Maße, Besonderheiten und Einsatzzweck des Produkts.</p></details>
          <details><summary>Versand &amp; Lieferzeit</summary><p>Versand nach Deutschland kostenlos, in alle anderen Länder ${preis(SHOP.versandkosten)}. Der Versand erfolgt von Montag bis Freitag. Bearbeitungszeit: fertige Artikel 1–3 Werktage, individuelle Produkte 3–9 Werktage je nach Auftragslage, digitale Produkte sofort nach Zahlungseingang per E-Mail. Dazu kommt die Versanddauer.</p></details>
          <details><summary>Widerruf</summary><p>Es gilt ein gesetzliches Widerrufsrecht von 14 Tagen. Für individuell angefertigte und digitale Produkte gelten Ausnahmen, Einzelheiten stehen in der <a href="widerruf.html">Widerrufsbelehrung</a>.</p></details>
        </div>
      </div>
    </div>
    <section class="abschnitt" style="padding-top:0">
      <h2>Das könnte dir auch gefallen</h2>
      <div class="produkt-raster">${sichtbareProdukte().filter((x) => x.id !== p.id).slice(0, 4).map(produktKarte).join("")}</div>
    </section>`;

  const optionen = ziel.querySelector("[data-optionen]");
  if (optionen) {
    optionen.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      optionen.querySelectorAll("button").forEach((x) => x.classList.toggle("aktiv", x === b));
    });
  }
  const mengeFeld = ziel.querySelector("#menge");
  ziel.querySelectorAll("[data-menge]").forEach((b) => b.addEventListener("click", () => {
    mengeFeld.value = Math.max(1, (parseInt(mengeFeld.value, 10) || 1) + parseInt(b.dataset.menge, 10));
  }));
  ziel.querySelector("[data-in-warenkorb]").addEventListener("click", () => {
    const menge = Math.max(1, parseInt(mengeFeld.value, 10) || 1);
    const option = optionen ? optionen.querySelector(".aktiv").dataset.wert : "";
    wkHinzufuegen(p.id, menge, option);
    zeigeToast(`${p.name} wurde in den Warenkorb gelegt.`);
  });
}

/* ---------- Warenkorbseite ---------- */
function baueWarenkorb() {
  const ziel = document.querySelector("[data-warenkorb]");
  if (!ziel) return;

  /* Konfigurierte Karten tragen ihren eigenen Preis und eine Kurzbeschreibung mit */
  const stueckpreis = (x) => (x.key && typeof x.preis === "number" ? x.preis : findeProdukt(x.id).preis);

  const zeichne = () => {
    const posten = wkLaden().filter((x) => findeProdukt(x.id));
    if (!posten.length) {
      ziel.innerHTML = `
        <div class="text-mitte" style="padding:3rem 0">
          <p class="leise">Dein Warenkorb ist leer.</p>
          <a class="btn" href="${produktLink(sichtbareProdukte()[0] || PRODUKTE[0])}">Karte gestalten</a>
        </div>`;
      return;
    }
    const land = landLaden();
    const zwischensumme = posten.reduce((s, x) => s + stueckpreis(x) * x.menge, 0);
    const versand = land === SHOP.versandFreiLand ? 0 : SHOP.versandkosten;

    ziel.innerHTML = `
      <div class="wk-layout">
        <ul class="wk-liste">
          ${posten.map((x, i) => {
            const p = findeProdukt(x.id);
            const link = produktLink(p);
            return `
              <li class="wk-posten">
                <a class="wk-posten__bild" href="${link}"${x.key && x.fotos && x.fotos.length ? ` data-foto="${esc(x.key)}/0"` : ""}>${produktBild(p)}</a>
                <div>
                  <a class="wk-posten__name" href="${link}">${esc(p.name)}</a>
                  ${x.option ? `<div class="leise" style="font-size:.9rem">${esc(p.optionen ? p.optionen.name : "Option")}: ${esc(x.option)}</div>` : ""}
                  ${x.zeilen && x.zeilen.length ? `<ul class="wk-posten__details">${x.zeilen.map((z) => `<li>${esc(z)}</li>`).join("")}</ul>` : ""}
                  <div class="wk-posten__aktionen">
                    ${x.key ? "" : `<div class="menge">
                      <button type="button" data-i="${i}" data-d="-1" aria-label="Weniger">−</button>
                      <input type="number" min="1" value="${x.menge}" data-i="${i}" aria-label="Menge" inputmode="numeric">
                      <button type="button" data-i="${i}" data-d="1" aria-label="Mehr">+</button>
                    </div>`}
                    <button class="link-knopf" data-entfernen="${i}">Entfernen</button>
                  </div>
                </div>
                <div class="wk-posten__preis">${preis(stueckpreis(x) * x.menge)}</div>
              </li>`;
          }).join("")}
        </ul>
        <aside class="wk-summe">
          <h2 style="font-size:1.3rem">Zusammenfassung</h2>
          <div class="feld" style="margin:1rem 0">
            <label for="land">Lieferland</label>
            <select id="land" data-land style="width:100%;font:inherit;padding:.6em;border:1px solid var(--farbe-rand);border-radius:var(--radius);background:var(--farbe-hintergrund);color:var(--farbe-text)">${laenderOptionen(land)}</select>
          </div>
          <div class="wk-zeile"><span>Zwischensumme</span><span>${preis(zwischensumme)}</span></div>
          <div class="wk-zeile"><span>Versand</span><span>${versand ? preis(versand) : "kostenlos"}</span></div>
          <div class="wk-zeile wk-zeile--gesamt"><span>Gesamt</span><span>${preis(zwischensumme + versand)}</span></div>
          <p class="leise" style="font-size:.85rem">Gemäß § 19 UStG keine Umsatzsteuer.</p>
          <div class="hinweis">Die Kasse ist noch nicht eingerichtet. Zahlungsarten werden später ergänzt.</div>
          <button class="btn" style="width:100%" disabled>Zur Kasse</button>
        </aside>
      </div>`;

    /* Hochgeladenes Foto als Vorschaubild zeigen */
    ziel.querySelectorAll("[data-foto]").forEach(async (el) => {
      try {
        const blob = await FotoDB.laden(el.dataset.foto);
        if (!blob) return;
        const img = document.createElement("img");
        img.alt = "Dein hochgeladenes Foto";
        img.src = URL.createObjectURL(blob);
        el.innerHTML = "";
        el.appendChild(img);
      } catch {}
    });
  };

  ziel.addEventListener("click", (e) => {
    const posten = wkLaden().filter((x) => findeProdukt(x.id));
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.entfernen !== undefined) {
      const weg = posten.splice(+b.dataset.entfernen, 1)[0];
      if (weg && weg.key) FotoDB.loeschen(weg.key + "/").catch(() => {});
    } else if (b.dataset.d) {
      const x = posten[+b.dataset.i];
      x.menge = Math.max(1, x.menge + parseInt(b.dataset.d, 10));
    } else return;
    wkSpeichern(posten);
    zeichne();
  });
  ziel.addEventListener("change", (e) => {
    if (e.target.matches("select[data-land]")) {
      if (LAENDER_CODES.includes(e.target.value)) landSpeichern(e.target.value);
      zeichne();
      return;
    }
    if (!e.target.matches("input[data-i]")) return;
    const posten = wkLaden().filter((x) => findeProdukt(x.id));
    posten[+e.target.dataset.i].menge = Math.max(1, parseInt(e.target.value, 10) || 1);
    wkSpeichern(posten);
    zeichne();
  });
  zeichne();
}

/* ---------- Formulare (Platzhalter, noch ohne Versand) ---------- */
function baueFormulare() {
  document.querySelectorAll("form[data-platzhalter]").forEach((f) => {
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      zeigeToast(f.dataset.platzhalter);
      f.reset();
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  baueLayout();
  baueHolo();
  baueRaster();
  baueProduktseite();
  baueWarenkorb();
  baueFormulare();
});
