/* =========================================================
   KASSE (kasse.html) und DANKE-SEITE (danke.html)
   Ablauf: Adresse eingeben → „Zahlungspflichtig bestellen“ → Fotos hochladen
   → Bestellung anlegen (/api/bestellung) → weiter zur Bezahlseite von Stripe.
   ========================================================= */
(function () {
  const K = typeof TRAINERKARTE !== "undefined" ? TRAINERKARTE : null;

  /* ---------- Danke-Seite: Warenkorb und gespeicherte Fotos leeren ---------- */
  const danke = document.querySelector("[data-danke]");
  if (danke) {
    const nr = new URLSearchParams(location.search).get("bestellung") || "";
    const feld = danke.querySelector("[data-bestellnummer]");
    if (feld && /^FA-[0-9A-Z-]{6,20}$/.test(nr)) feld.textContent = nr;
    if (K) { const t = danke.querySelector("[data-tk-entwurf-danke]"); if (t) t.textContent = K.entwurf; }
    const alt = wkLaden();
    alt.filter((x) => x.key).forEach((x) => FotoDB.loeschen(x.key + "/").catch(() => {}));
    wkSpeichern(alt.filter((x) => !x.key));
    return;
  }

  const ziel = document.querySelector("[data-kasse]");
  if (!ziel || !K) return;

  const feld = (id, text, attribute = "", pflicht = true) => `
    <div class="kasse-feld">
      <label for="${id}">${text}${pflicht ? "" : ' <span class="leise">(freiwillig)</span>'}</label>
      <input id="${id}" name="${id}" ${attribute}${pflicht ? " required" : ""}>
    </div>`;

  function posten() {
    return wkLaden().filter((x) => findeProdukt(x.id));
  }

  function zeichne() {
    const alle = posten();
    if (!alle.length) {
      ziel.innerHTML = `
        <div class="text-mitte" style="padding:3rem 0">
          <p class="leise">Dein Warenkorb ist leer.</p>
          <a class="btn" href="${produktLink(sichtbareProdukte()[0] || PRODUKTE[0])}">Karte gestalten</a>
        </div>`;
      return;
    }
    const ungueltig = alle.filter((x) => !x.konfig || trainerkartePruefen(x.konfig, K) || (x.fotos || []).length !== trainerkarteFotoAnzahl(x.konfig));
    const land = landLaden();
    const karten = alle.filter((x) => !ungueltig.includes(x));
    const preise = karten.map((x) => trainerkartePreis(x.konfig, K));
    const zwischensumme = Math.round(preise.reduce((s, p) => s + p.summe, 0) * 100) / 100;
    const versand = land === SHOP.versandFreiLand ? 0 : SHOP.versandkosten;
    const stufe = Math.max(0, ...karten.map((x) => K.bearbeitung.findIndex((b) => b.text === trainerkarteBearbeitung(x.konfig, K))));
    const abgebrochen = new URLSearchParams(location.search).get("abgebrochen") === "1";

    ziel.innerHTML = `
      ${abgebrochen ? `<div class="hinweis">Die Zahlung wurde abgebrochen. Es wurde nichts berechnet. Du kannst es einfach noch einmal versuchen.</div>` : ""}
      ${ungueltig.length ? `<div class="hinweis">${ungueltig.length === 1 ? "Eine Karte" : `${ungueltig.length} Karten`} im Warenkorb ${ungueltig.length === 1 ? "ist" : "sind"} unvollständig, zum Beispiel aus einer älteren Version der Seite. Bitte im <a href="warenkorb.html">Warenkorb</a> entfernen und neu gestalten.</div>` : ""}
      <div class="wk-layout">
        <form class="formular kasse-formular" id="kasse-formular" autocomplete="on">
          <h2>Lieferadresse</h2>
          ${feld("name", "Vor- und Nachname", 'autocomplete="name" maxlength="100"')}
          ${feld("email", "E-Mail", 'type="email" autocomplete="email" maxlength="200"')}
          <p class="leise kasse-hinweis">An diese Adresse schicke ich dir den Entwurf.</p>
          ${feld("strasse", "Straße und Hausnummer", 'autocomplete="address-line1" maxlength="120"')}
          ${feld("zusatz", "Adresszusatz", 'autocomplete="address-line2" maxlength="120"', false)}
          <div class="kasse-reihe">
            ${feld("plz", "PLZ", 'autocomplete="postal-code" maxlength="20"')}
            ${feld("ort", "Ort", 'autocomplete="address-level2" maxlength="80"')}
          </div>
          <div class="kasse-feld">
            <label for="land">Land</label>
            <select id="land" name="land" autocomplete="country" required>${laenderOptionen(land)}</select>
          </div>
          ${feld("telefon", "Telefon", 'type="tel" autocomplete="tel" maxlength="40"', false)}
        </form>

        <aside class="wk-summe">
          <h2 style="font-size:1.3rem">Deine Bestellung</h2>
          <ul class="kasse-posten">
            ${karten.map((x, i) => `
              <li>
                <div class="kasse-posten__kopf"><span>${x.konfig.modus === "fertig" ? "Sammelkarte aus deinem Bild" : "Anime-Trainerkarte"} „${esc(x.konfig.name)}“</span><span>${preis(preise[i].summe)}</span></div>
                <ul class="wk-posten__details">${(x.zeilen || []).filter((z) => !z.startsWith("Name:")).map((z) => `<li>${esc(z)}</li>`).join("")}</ul>
              </li>`).join("")}
          </ul>
          <div class="wk-zeile"><span>Zwischensumme</span><span>${preis(zwischensumme)}</span></div>
          <div class="wk-zeile"><span>Versand</span><span>${versand ? preis(versand) : "ohne Zusatzkosten"}</span></div>
          <div class="wk-zeile wk-zeile--gesamt"><span>Gesamt</span><span>${preis(zwischensumme + versand)}</span></div>
          <p class="leise kasse-klein">Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.</p>
          <p class="kasse-klein"><b>Lieferzeit:</b> ${esc(K.bearbeitung[stufe].text)} Bearbeitung nach Freigabe deines Entwurfs, dazu ${land === "DE" ? `${esc(K.versanddauer.de)} Versand innerhalb Deutschlands` : `${esc(K.versanddauer.ausland)} Versand ins Ausland`}.</p>
          <p class="kasse-klein">Deine Karten werden nach deinen Vorgaben angefertigt. Ein Widerrufsrecht besteht dafür nicht (§ 312g Abs. 2 Nr. 1 BGB). Es gelten unsere <a href="agb.html" target="_blank" rel="noopener">AGB</a>. Hinweise zum Datenschutz findest du in der <a href="datenschutz.html" target="_blank" rel="noopener">Datenschutzerklärung</a>.</p>
          <button class="btn" type="submit" form="kasse-formular" style="width:100%"${karten.length ? "" : " disabled"}>Zahlungspflichtig bestellen</button>
          <p class="leise kasse-klein" style="margin-top:.75rem">Danach geht es zur sicheren Bezahlseite von Stripe. Dort wählst du die Zahlungsart, zum Beispiel Karte, Klarna oder Apple Pay.</p>
          <p class="kasse-status" data-status aria-live="polite"></p>
        </aside>
      </div>`;

    const form = ziel.querySelector("#kasse-formular");
    const gemerkt = (() => { try { return JSON.parse(sessionStorage.getItem("kasse-adresse")) || {}; } catch { return {}; } })();
    ["name", "email", "strasse", "zusatz", "plz", "ort", "telefon"].forEach((n) => { if (gemerkt[n]) form.elements[n].value = gemerkt[n]; });

    form.elements.land.addEventListener("change", (e) => {
      if (LAENDER_CODES.includes(e.target.value)) landSpeichern(e.target.value);
      merken(form);
      zeichne();
    });
    form.addEventListener("input", () => merken(form));
    form.addEventListener("submit", (e) => { e.preventDefault(); bestellen(form, karten); });
  }

  function merken(form) {
    const daten = {};
    ["name", "email", "strasse", "zusatz", "plz", "ort", "telefon"].forEach((n) => { daten[n] = form.elements[n].value; });
    try { sessionStorage.setItem("kasse-adresse", JSON.stringify(daten)); } catch {}
  }

  async function bestellen(form, karten) {
    if (!form.reportValidity()) return;
    const knopf = ziel.querySelector('button[type="submit"]');
    const status = ziel.querySelector("[data-status]");
    const zeige = (text) => { status.textContent = text; };
    knopf.disabled = true;

    const wert = (n) => form.elements[n].value.trim();
    const kunde = {
      name: wert("name"), email: wert("email"), strasse: wert("strasse"), zusatz: wert("zusatz"),
      plz: wert("plz"), ort: wert("ort"), land: form.elements.land.value, telefon: wert("telefon")
    };

    try {
      const gesamt = karten.reduce((s, x) => s + x.fotos.length, 0);
      let fertig = 0;
      const liste = [];
      for (const x of karten) {
        const ids = [];
        for (let i = 0; i < x.fotos.length; i++) {
          zeige(`Fotos werden hochgeladen (${fertig + 1} von ${gesamt}) …`);
          const blob = await FotoDB.laden(`${x.key}/${i}`);
          if (!blob) throw new Error(`Ein Foto von „${x.konfig.name}“ fehlt. Bitte die Karte im Warenkorb entfernen und neu gestalten.`);
          const antwort = await fetch("/api/foto", { method: "POST", headers: { "content-type": blob.type || "image/jpeg" }, body: blob });
          const daten = await antwort.json().catch(() => ({}));
          if (!antwort.ok || !daten.id) throw new Error(daten.fehler || "Ein Foto konnte nicht hochgeladen werden. Bitte versuch es noch einmal.");
          ids.push(daten.id);
          fertig++;
        }
        liste.push({ konfig: x.konfig, fotos: ids });
      }
      zeige("Bestellung wird angelegt …");
      const antwort = await fetch("/api/bestellung", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kunde, posten: liste })
      });
      const daten = await antwort.json().catch(() => ({}));
      if (!antwort.ok || !daten.url) throw new Error(daten.fehler || "Die Bestellung konnte nicht angelegt werden. Bitte versuch es noch einmal.");
      zeige("Weiter zur Bezahlung …");
      location.href = daten.url;
    } catch (fehler) {
      zeige(fehler.message || "Da ist etwas schiefgelaufen. Bitte versuch es noch einmal.");
      knopf.disabled = false;
    }
  }

  zeichne();
})();
