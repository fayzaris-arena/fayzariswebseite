/* =========================================================
   KONFIGURATOR – Anime-Trainerkarte (trainerkarte.html)
   Ein Schritt nach dem anderen, Preis läuft live mit.
   Preise, Hintergründe und Fotos stehen in daten.js → TRAINERKARTE.
   ========================================================= */
(function () {
  const ziel = document.querySelector("[data-konfigurator]");
  if (!ziel || typeof TRAINERKARTE === "undefined") return;

  const K = TRAINERKARTE;
  const P = K.preise;
  const E = K.exemplare;
  const ruhig = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rund = (x) => Math.round(x * 100) / 100;

  /* Texte und Preise auf der Seite aus daten.js füllen */
  const fuelle = (sel, text) => document.querySelectorAll(sel).forEach((el) => { el.textContent = text; });
  fuelle("[data-tk-name]", K.name);
  fuelle("[data-tk-ab]", preis(P.grund));
  fuelle("[data-tk-kurz]", K.kurz);
  fuelle("[data-tk-entwurf]", K.entwurf);
  fuelle("[data-tk-lieferzeit]", K.lieferzeit);
  fuelle("[data-tk-versand]", preis(SHOP.versandkosten));
  fuelle("[data-tk-effekt]", K.effekttext);
  fuelle("[data-tk-ganz]", preis(P.ganzkoerper));
  fuelle("[data-tk-jumbo-groesse]", K.jumboGroesse);

  const SPRACHEN = { de: "Deutsch", en: "Englisch", andere: "Andere Sprache" };

  /* ---------- Zustand ---------- */
  const leer = () => ({
    name: "",
    sprache: "",
    spracheText: "",
    modus: "",              // "gestalten" oder "fertig"
    schritt: 0,
    weitest: 0,
    personen: 0,
    haustiere: 0,
    kreaturen: 0,
    fotos: { person: [], tier: [], fertig: [] },
    kreaturTexte: [],
    hintergrund: "",
    hintergrundText: "",
    szene: "",
    ausschnitt: "halb",
    mehrere: false,
    exemplare: 1,
    jumbo: false,
    jumboAnzahl: 1,
    einverstanden: false,
    fertigHinweis: "",
    fertigImKorb: false
  });
  let z = leer();

  const figuren = () => z.personen + z.haustiere + z.kreaturen;
  const freiePlaetze = () => K.maxFiguren - figuren();
  const anzahl = () => (z.mehrere ? z.exemplare : 1);
  const jumbos = () => (z.jumbo ? z.jumboAnzahl : 0);
  function bearbeitungszeit() {
    const karten = anzahl() + jumbos();
    let text = K.bearbeitung[0].text;
    K.bearbeitung.forEach((b) => { if (karten >= b.abKarten) text = b.text; });
    return text;
  }

  function reihenfolge() {
    if (z.modus === "fertig") return ["grund", "fertig", "extras", "uebersicht"];
    return ["grund", "personen", "begleiter", "hintergrund", "szene", "extras", "uebersicht"];
  }

  /* ---------- Preis ---------- */
  function staffel(n) {
    /* Preis für Exemplar 2 bis n, aufgeteilt nach Stufen */
    const teile = [];
    E.stufen.forEach((s, i) => {
      const bis = i + 1 < E.stufen.length ? E.stufen[i + 1].ab - 1 : Infinity;
      const von = s.ab;
      const menge = Math.max(0, Math.min(n, bis) - von + 1);
      if (menge) teile.push({ von, bis: Math.min(n, bis), menge, preis: s.preis });
    });
    return teile;
  }
  function berechne() {
    const zeilen = [];
    if (z.modus === "fertig") {
      zeilen.push(["Dein Bild als Sammelkarte", P.fertigesBild]);
    } else {
      const n = Math.max(1, figuren());
      zeilen.push(["Karte mit 1 Figur", P.grund]);
      if (n > 1) zeilen.push([`${n - 1} weitere Figur${n > 2 ? "en" : ""} à ${preis(P.proFigur)}`, (n - 1) * P.proFigur]);
      if (z.hintergrund === "eigen") zeilen.push(["Eigener Hintergrund-Wunsch", P.eigenerHintergrund]);
      if (z.ausschnitt === "ganz") zeilen.push(["Ganzkörper", P.ganzkoerper]);
    }
    staffel(anzahl()).forEach((t) => {
      const bereich = t.von === t.bis ? `${t.von}.` : `${t.von}.–${t.bis}.`;
      zeilen.push([`Exemplar ${bereich} (${t.menge} × ${preis(t.preis)})`, t.menge * t.preis]);
    });
    if (jumbos()) zeilen.push([`${jumbos()} Jumbo-Karte${jumbos() > 1 ? "n" : ""} à ${preis(P.jumbo)}`, jumbos() * P.jumbo]);
    return { zeilen, summe: rund(zeilen.reduce((s, x) => s + x[1], 0)) };
  }

  /* ---------- Prüfen, ob ein Schritt fertig ist ---------- */
  function alleFotos(art, n) {
    for (let i = 0; i < n; i++) if (!z.fotos[art][i]) return false;
    return true;
  }
  function fehlt(schritt) {
    switch (schritt) {
      case "grund":
        if (!z.name.trim()) return "Gib den Namen für die Karte ein.";
        if (!z.sprache) return "Wähle die Sprache der Karte.";
        if (z.sprache === "andere" && z.spracheText.trim().length < 2) return "Schreib, welche Sprache du möchtest.";
        return z.modus ? "" : "Wähle, ob du schon ein fertiges Bild hast.";
      case "personen":
        if (!z.personen) return "Wähle die Anzahl der Personen.";
        return alleFotos("person", z.personen) ? "" : "Lade für jede Person ein Foto hoch.";
      case "begleiter":
        if (!alleFotos("tier", z.haustiere)) return "Lade für jedes Haustier ein Foto hoch.";
        for (let i = 0; i < z.kreaturen; i++) {
          if ((z.kreaturTexte[i] || "").trim().length < 2) return "Beschreibe jede Kreatur kurz.";
        }
        return "";
      case "hintergrund":
        if (!z.hintergrund) return "Wähle einen Hintergrund.";
        if (z.hintergrund === "eigen" && z.hintergrundText.trim().length < 3) return "Beschreibe deinen Wunsch-Hintergrund.";
        return "";
      case "fertig": return alleFotos("fertig", 1) ? "" : "Lade dein Bild hoch.";
      case "extras":
        if (z.mehrere && !(z.exemplare >= 2 && z.exemplare <= E.max)) return `Gib eine Anzahl zwischen 2 und ${E.max} ein.`;
        if (z.jumbo && !(z.jumboAnzahl >= 1 && z.jumboAnzahl <= K.jumboMax)) return `Gib eine Jumbo-Anzahl zwischen 1 und ${K.jumboMax} ein.`;
        return "";
      case "uebersicht": return z.einverstanden ? "" : "Bitte bestätige das Häkchen oben.";
      default: return "";
    }
  }

  /* ---------- Kurztext für erledigte Schritte ---------- */
  const mehrzahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
  const spracheName = () => (z.sprache === "andere" ? z.spracheText.trim() : SPRACHEN[z.sprache] || "");
  function hintergrundName() {
    if (z.hintergrund === "eigen") return "Eigener Wunsch";
    const h = K.hintergruende.find((x) => x.id === z.hintergrund);
    return h ? h.name : "";
  }
  function kurz(schritt) {
    switch (schritt) {
      case "grund": return `„${z.name.trim()}“, ${spracheName()}, ${z.modus === "fertig" ? "eigenes Bild" : "gestalten lassen"}`;
      case "personen": return mehrzahl(z.personen, "Person", "Personen");
      case "begleiter": {
        const teile = [];
        if (z.haustiere) teile.push(mehrzahl(z.haustiere, "Haustier", "Haustiere"));
        if (z.kreaturen) teile.push(mehrzahl(z.kreaturen, "Kreatur", "Kreaturen"));
        return teile.length ? teile.join(", ") : "Keine Begleiter";
      }
      case "hintergrund": return hintergrundName();
      case "szene": return (z.ausschnitt === "ganz" ? "Ganzkörper" : "Halbkörper") + (z.szene.trim() ? ", Szene beschrieben" : "");
      case "fertig": return "Bild hochgeladen";
      case "extras": return `${mehrzahl(anzahl(), "Karte", "Karten")}${jumbos() ? ` + ${mehrzahl(jumbos(), "Jumbo", "Jumbos")}` : ""}`;
      default: return "";
    }
  }

  /* ---------- Bausteine ---------- */
  const TITEL = {
    grund: "Name und Sprache deiner Karte",
    personen: "Wie viele Personen sollen auf die Karte?",
    begleiter: "Soll eine Fantasie-Kreatur, ein Haustier oder beides dabei sein?",
    hintergrund: "Welcher Hintergrund passt?",
    szene: "Wie soll das Bild aussehen?",
    fertig: "Lade dein fertiges Bild hoch",
    extras: "Anzahl und Extras",
    uebersicht: "Deine Karte im Überblick"
  };

  function wahlKnopf(aktion, wert, text, aktiv, zusatz = "") {
    return `<button type="button" class="${aktiv ? "aktiv" : ""}" data-aktion="${aktion}" data-wert="${esc(wert)}" aria-pressed="${aktiv}">${text}${zusatz ? ` <span class="leise">${zusatz}</span>` : ""}</button>`;
  }

  function uploadBox(art, i, beschriftung) {
    const f = z.fotos[art][i];
    const id = `foto-${art}-${i}`;
    if (f) {
      return `
        <div class="upload upload--voll">
          <img src="${f.url}" alt="${esc(beschriftung)}: dein Foto">
          <span class="upload__name">${esc(beschriftung)}</span>
          <label class="upload__aendern" for="${id}">Ändern</label>
          <input id="${id}" type="file" accept="image/*" data-foto-art="${art}" data-foto-i="${i}" class="nur-technik">
        </div>`;
    }
    return `
      <label class="upload" for="${id}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V5M7.5 9.5 12 5l4.5 4.5M5 19h14"/></svg>
        <span><b>${esc(beschriftung)}</b><br>Foto hochladen</span>
        <input id="${id}" type="file" accept="image/*" data-foto-art="${art}" data-foto-i="${i}" class="nur-technik">
      </label>`;
  }

  function zaehler(feld, wert, max, beschriftung) {
    const plus = wert < max && freiePlaetze() > 0;
    return `
      <div class="zaehler">
        <span class="zaehler__name">${beschriftung}</span>
        <div class="menge">
          <button type="button" data-aktion="zaehler" data-feld="${feld}" data-d="-1" aria-label="${beschriftung}: weniger"${wert <= 0 ? " disabled" : ""}>−</button>
          <output aria-live="polite">${wert}</output>
          <button type="button" data-aktion="zaehler" data-feld="${feld}" data-d="1" aria-label="${beschriftung}: mehr"${plus ? "" : " disabled"}>+</button>
        </div>
      </div>`;
  }

  const KI_HINWEIS = `Für den Entwurf werden deine Fotos mit einem KI-Programm bearbeitet. Mehr dazu in der <a href="datenschutz.html">Datenschutzerklärung</a>.`;

  function inhalt(schritt) {
    switch (schritt) {
      case "grund":
        return `
          <label class="konfig__feld konfig__feld--erstes">
            <span>Name auf der Karte</span>
            <input type="text" maxlength="${K.nameMax}" data-text="name" value="${esc(z.name)}" placeholder="z. B. dein Name oder Spitzname" autocomplete="off">
          </label>
          <div class="konfig__gruppe">
            <span class="konfig__label">Sprache der Karte</span>
            <div class="optionen">
              ${Object.entries(SPRACHEN).map(([w, t]) => wahlKnopf("sprache", w, t, z.sprache === w)).join("")}
            </div>
            ${z.sprache === "andere" ? `
              <label class="konfig__feld">
                <span class="nur-technik">Welche Sprache?</span>
                <input type="text" maxlength="40" data-text="sprache" value="${esc(z.spracheText)}" placeholder="Welche Sprache? z. B. Türkisch">
              </label>` : ""}
          </div>
          <div class="konfig__gruppe">
            <span class="konfig__label">Hast du schon ein fertiges Bild für deine Karte?</span>
            <div class="optionen optionen--gross">
              ${wahlKnopf("modus", "gestalten", "Nein, Karte gestalten lassen", z.modus === "gestalten", `ab ${preis(P.grund)}`)}
              ${wahlKnopf("modus", "fertig", "Ja, mein Bild als physische Sammelkarte mit Holo-Effekt machen lassen", z.modus === "fertig", preis(P.fertigesBild))}
            </div>
          </div>`;

      case "personen":
        return `
          <div class="optionen">
            ${[1, 2, 3].slice(0, K.maxPersonen).map((n) => wahlKnopf("personen", n, String(n), z.personen === n)).join("")}
          </div>
          ${z.personen ? `
            <p class="konfig__tipp">Helles Foto, auf dem das Gesicht gut zu sehen ist.</p>
            <div class="upload-raster">${Array.from({ length: z.personen }, (_, i) => uploadBox("person", i, `Person ${i + 1}`)).join("")}</div>
            <p class="konfig__tipp konfig__tipp--klein">${KI_HINWEIS}</p>` : ""}`;

      case "begleiter":
        return `
          <p class="konfig__tipp">Bis zu ${K.maxFiguren} Figuren passen gut auf eine Karte. Noch frei: <b>${freiePlaetze()}</b>. Jede weitere Figur kostet ${preis(P.proFigur)}.</p>
          ${zaehler("haustiere", z.haustiere, K.maxHaustiere, "Haustiere")}
          ${z.haustiere ? `<div class="upload-raster">${Array.from({ length: z.haustiere }, (_, i) => uploadBox("tier", i, `Haustier ${i + 1}`)).join("")}</div>` : ""}
          ${zaehler("kreaturen", z.kreaturen, K.maxKreaturen, "Fantasie-Kreaturen")}
          ${z.kreaturen ? `<div class="konfig__felder">${Array.from({ length: z.kreaturen }, (_, i) => `
            <label class="konfig__feld">
              <span>Kreatur ${i + 1}</span>
              <input type="text" maxlength="160" data-text="kreatur" data-i="${i}" value="${esc(z.kreaturTexte[i] || "")}" placeholder="Name der Kreatur? z. B. kleiner Feuerdrache namens Blaze">
            </label>`).join("")}</div>` : ""}`;

      case "hintergrund":
        return `
          <div class="hg-raster">
            ${K.hintergruende.map((h) => `
              <button type="button" class="hg-kachel${z.hintergrund === h.id ? " aktiv" : ""}" data-aktion="hg" data-wert="${esc(h.id)}" aria-pressed="${z.hintergrund === h.id}">
                <span class="hg-kachel__bild" style="${h.bild ? `background-image:url('${esc(h.bild)}')` : `background:${esc(h.farben)}`}"></span>
                <span class="hg-kachel__name">${esc(h.name)}</span>
              </button>`).join("")}
            <button type="button" class="hg-kachel hg-kachel--eigen${z.hintergrund === "eigen" ? " aktiv" : ""}" data-aktion="hg" data-wert="eigen" aria-pressed="${z.hintergrund === "eigen"}">
              <span class="hg-kachel__bild"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></span>
              <span class="hg-kachel__name">Keiner davon? Eigener Wunsch <span class="leise">+${preis(P.eigenerHintergrund)}</span></span>
            </button>
          </div>
          ${z.hintergrund === "eigen" ? `
            <label class="konfig__feld">
              <span>Beschreibe deinen Wunsch-Hintergrund</span>
              <textarea rows="3" maxlength="600" data-text="hintergrund" placeholder="Beispiel: Ein Leuchtturm am Meer bei Sonnenuntergang.">${esc(z.hintergrundText)}</textarea>
            </label>` : ""}`;

      case "szene":
        return `
          <div class="optionen">
            ${wahlKnopf("ausschnitt", "halb", "Halbkörper", z.ausschnitt === "halb")}
            ${wahlKnopf("ausschnitt", "ganz", "Ganzkörper", z.ausschnitt === "ganz", `+${preis(P.ganzkoerper)}`)}
          </div>
          <p class="konfig__tipp">Beschreibe die Szene. Das ist freiwillig: Tippe einen Vorschlag an oder schreib selbst.</p>
          <div class="chips">
            ${K.szenen.map((s) => `<button type="button" data-aktion="szene-vorschlag" data-wert="${esc(s.text)}">${esc(s.name)}</button>`).join("")}
          </div>
          <label class="konfig__feld">
            <span class="nur-technik">Beschreibe die Szene</span>
            <textarea rows="3" maxlength="600" data-text="szene" placeholder="Beispiel-Szene: Die Person soll stolz im Wald stehen, mit grüner Mütze und Pfadfinderkleidung.">${esc(z.szene)}</textarea>
          </label>`;

      case "fertig":
        return `
          <p class="konfig__tipp">Hochformat, am besten mindestens 750 × 1050 Pixel. Daraus mache ich deine Sammelkarte mit Holo-Effekt, von Hand.</p>
          <div class="upload-raster upload-raster--eins">${uploadBox("fertig", 0, "Dein Bild")}</div>
          ${z.fertigHinweis ? `<p class="konfig__warnung">${esc(z.fertigHinweis)}</p>` : ""}`;

      case "extras":
        return `
          <div class="konfig__gruppe konfig__gruppe--erste">
            <span class="konfig__label">Möchtest du von derselben Karte mehrere handgemachte Exemplare?</span>
            <div class="optionen">
              ${wahlKnopf("mehrere", "nein", "Nein, 1 Karte", !z.mehrere)}
              ${wahlKnopf("mehrere", "ja", "Ja, mehrere", z.mehrere)}
            </div>
            ${z.mehrere ? `
              <div class="zaehler">
                <label class="zaehler__name" for="exemplare">Karten insgesamt</label>
                <div class="menge">
                  <button type="button" data-aktion="exemplare" data-d="-1" aria-label="Eine Karte weniger"${z.exemplare <= 2 ? " disabled" : ""}>−</button>
                  <input id="exemplare" type="number" min="2" max="${E.max}" inputmode="numeric" data-text="exemplare" value="${z.exemplare}">
                  <button type="button" data-aktion="exemplare" data-d="1" aria-label="Eine Karte mehr"${z.exemplare >= E.max ? " disabled" : ""}>+</button>
                </div>
              </div>
              <table class="konfig__staffel">
                <caption>Preis je weiteres Exemplar</caption>
                <tbody>${E.stufen.map((s, i) => {
                  const bis = i + 1 < E.stufen.length ? E.stufen[i + 1].ab - 1 : null;
                  return `<tr><td>${bis ? `${s.ab}.–${bis}. Karte` : `ab der ${s.ab}. Karte`}</td><td>je ${preis(s.preis)}</td></tr>`;
                }).join("")}</tbody>
              </table>
              <p class="konfig__tipp">Jede Karte wird einzeln von Hand gemacht, auch bei 900 Stück.</p>` : ""}
          </div>
          <div class="konfig__gruppe">
            <span class="konfig__label">Zusätzlich als Jumbo-Karte (${esc(K.jumboGroesse)})?</span>
            <div class="optionen">
              ${wahlKnopf("jumbo", "nein", "Nein", !z.jumbo)}
              ${wahlKnopf("jumbo", "ja", "Ja", z.jumbo, `je ${preis(P.jumbo)}`)}
            </div>
            ${z.jumbo ? `
              <div class="zaehler">
                <label class="zaehler__name" for="jumbo-anzahl">Jumbo-Karten</label>
                <div class="menge">
                  <button type="button" data-aktion="jumbo-anzahl" data-d="-1" aria-label="Eine Jumbo-Karte weniger"${z.jumboAnzahl <= 1 ? " disabled" : ""}>−</button>
                  <input id="jumbo-anzahl" type="number" min="1" max="${K.jumboMax}" inputmode="numeric" data-text="jumbo" value="${z.jumboAnzahl}">
                  <button type="button" data-aktion="jumbo-anzahl" data-d="1" aria-label="Eine Jumbo-Karte mehr"${z.jumboAnzahl >= K.jumboMax ? " disabled" : ""}>+</button>
                </div>
              </div>
              <p class="konfig__tipp">Jede Jumbo-Karte kostet ${preis(P.jumbo)}, ohne Mengenrabatt.</p>` : ""}
          </div>`;

      case "uebersicht": {
        const b = berechne();
        const einverstaendnis = z.modus === "fertig"
          ? "Ich habe die Rechte an dem Bild und darf es als Karte anfertigen lassen."
          : "Ich habe das Einverständnis aller abgebildeten Personen (bei Kindern das der Eltern), ihre Fotos für diese Karte zu verwenden.";
        return `
          <ul class="konfig__liste">${zusammenfassung().map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
          <table class="konfig__preise">
            <tbody>${b.zeilen.map(([t, w]) => `<tr><td>${esc(t)}</td><td>${preis(w)}</td></tr>`).join("")}</tbody>
            <tfoot><tr><td>Gesamt</td><td>${preis(b.summe)}</td></tr></tfoot>
          </table>
          <p class="konfig__tipp">${esc(K.entwurf)}</p>
          <p class="konfig__tipp"><b>Lieferzeit:</b> ${esc(bearbeitungszeit())} Bearbeitung nach deiner Freigabe, dazu der Versand: Deutschland ${esc(K.versanddauer.de)}, Ausland ${esc(K.versanddauer.ausland)}.</p>
          <label class="konfig__haken">
            <input type="checkbox" data-aktion="einverstanden"${z.einverstanden ? " checked" : ""}>
            <span>${einverstaendnis}</span>
          </label>`;
      }
      default: return "";
    }
  }

  function zusammenfassung() {
    const zeilen = [`Name: „${z.name.trim()}“`, `Sprache: ${spracheName()}`];
    if (z.modus === "fertig") zeilen.push("Eigenes Bild als Sammelkarte");
    else {
      zeilen.push(`Personen: ${z.personen}`);
      if (z.haustiere) zeilen.push(`Haustiere: ${z.haustiere}`);
      for (let i = 0; i < z.kreaturen; i++) zeilen.push(`Kreatur ${i + 1}: ${(z.kreaturTexte[i] || "").trim()}`);
      zeilen.push(`Hintergrund: ${hintergrundName()}${z.hintergrund === "eigen" ? ` (${z.hintergrundText.trim()})` : ""}`);
      zeilen.push(`Ausschnitt: ${z.ausschnitt === "ganz" ? "Ganzkörper" : "Halbkörper"}`);
      if (z.szene.trim()) zeilen.push(`Szene: ${z.szene.trim()}`);
    }
    zeilen.push(`Exemplare: ${anzahl()}`);
    if (jumbos()) zeilen.push(`Jumbo-Karten: ${jumbos()}`);
    return zeilen;
  }

  /* ---------- Zeichnen ---------- */
  function zeichne(fokusSchritt) {
    if (z.fertigImKorb) return zeichneErfolg();
    const r = reihenfolge();
    const b = berechne();

    const schritte = r.map((schritt, i) => {
      if (i > z.schritt) return "";
      const offen = i === z.schritt;
      const letzter = schritt === "uebersicht";
      return `
        <li class="konfig-schritt${offen ? " konfig-schritt--offen" : " konfig-schritt--erledigt"}" data-schritt="${schritt}" id="schritt-${schritt}">
          <div class="konfig-schritt__kopf">
            <span class="konfig-schritt__nr" aria-hidden="true">${offen ? i + 1 : "✓"}</span>
            <h3 tabindex="-1">${TITEL[schritt]}</h3>
            ${offen ? "" : `<span class="konfig-schritt__wahl">${esc(kurz(schritt))}</span><button type="button" class="link-knopf" data-aktion="aendern" data-i="${i}">Ändern<span class="nur-technik">: ${TITEL[schritt]}</span></button>`}
          </div>
          ${offen ? `
            <div class="konfig-schritt__inhalt">
              ${inhalt(schritt)}
              <div class="konfig-schritt__weiter">
                <button type="button" class="btn" data-aktion="${letzter ? "warenkorb" : "weiter"}"${fehlt(schritt) ? " disabled" : ""}>${letzter ? "In den Warenkorb" : "Weiter"}</button>
                <span class="konfig__fehlt" aria-live="polite">${esc(fehlt(schritt))}</span>
              </div>
            </div>` : ""}
        </li>`;
    }).join("");

    ziel.innerHTML = `
      ${z.modus ? `<p class="konfig__fortschritt">Schritt ${z.schritt + 1} von ${r.length}</p>` : ""}
      <ol class="konfig__schritte">${schritte}</ol>
      <p class="konfig__wunsch">Hast du einen ganz speziellen Wunsch, den du hier nicht ausdrücken kannst? <a href="kontakt.html">Schreib direkt an Fayzaris-Arena</a>.</p>
      <div class="konfig__preisleiste" aria-live="polite">
        <span>Dein Preis</span>
        <strong data-summe>${preis(b.summe)}</strong>
        <span class="konfig__versand">Deutschland: kein extra Versand<br>Ausland: zzgl. <a href="versand-zahlung.html">Versandkosten</a></span>
      </div>`;

    if (fokusSchritt) {
      const el = document.getElementById(`schritt-${fokusSchritt}`);
      if (el) {
        el.scrollIntoView({ block: "start", behavior: ruhig ? "auto" : "smooth" });
        const h = el.querySelector("h3");
        if (h) h.focus({ preventScroll: true });
      }
    }
  }

  /* Nur Knopf, Hinweis und Preis auffrischen (beim Tippen, ohne neu zu zeichnen) */
  function auffrischen() {
    const schritt = reihenfolge()[z.schritt];
    const offen = ziel.querySelector(".konfig-schritt--offen");
    if (offen) {
      const knopf = offen.querySelector(".konfig-schritt__weiter .btn");
      const text = offen.querySelector(".konfig__fehlt");
      const f = fehlt(schritt);
      if (knopf) knopf.disabled = !!f;
      if (text) text.textContent = f;
    }
    const summe = ziel.querySelector("[data-summe]");
    if (summe) summe.textContent = preis(berechne().summe);
  }

  function zeichneErfolg() {
    ziel.innerHTML = `
      <div class="konfig-erfolg" tabindex="-1">
        <h3>Deine Karte liegt im Warenkorb.</h3>
        <p class="leise">${esc(z.modus === "gestalten" ? K.entwurf : "Daraus mache ich deine Sammelkarte mit Holo-Effekt, von Hand.")}</p>
        <div class="knoepfe">
          <a class="btn" href="warenkorb.html">Zum Warenkorb</a>
          <button type="button" class="btn btn--rahmen" data-aktion="neu">Noch eine Karte gestalten</button>
        </div>
      </div>`;
    const box = ziel.querySelector(".konfig-erfolg");
    box.scrollIntoView({ block: "center", behavior: ruhig ? "auto" : "smooth" });
    box.focus({ preventScroll: true });
  }

  /* ---------- Fotos verkleinern (spart Speicher und Upload-Zeit) ---------- */
  function ladeBild(datei) {
    return new Promise((ok, fehler) => {
      const url = URL.createObjectURL(datei);
      const img = new Image();
      img.onload = () => { ok(img); setTimeout(() => URL.revokeObjectURL(url), 1000); };
      img.onerror = () => { URL.revokeObjectURL(url); fehler(new Error("format")); };
      img.src = url;
    });
  }
  async function bildVerarbeiten(datei, maxKante, qualitaet) {
    if (!datei.type || !datei.type.startsWith("image/")) throw new Error("typ");
    if (datei.size > 30 * 1024 * 1024) throw new Error("gross");
    let quelle;
    try { quelle = await createImageBitmap(datei, { imageOrientation: "from-image" }); }
    catch { quelle = await ladeBild(datei); }
    const breite = quelle.width, hoehe = quelle.height;
    const f = Math.min(1, maxKante / Math.max(breite, hoehe));
    const c = document.createElement("canvas");
    c.width = Math.round(breite * f);
    c.height = Math.round(hoehe * f);
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(quelle, 0, 0, c.width, c.height);
    if (quelle.close) quelle.close();
    const blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", qualitaet));
    if (!blob) throw new Error("fehler");
    return { blob, url: URL.createObjectURL(blob), breite, hoehe };
  }

  async function fotoGewaehlt(input) {
    const datei = input.files && input.files[0];
    if (!datei) return;
    const art = input.dataset.fotoArt;
    const i = parseInt(input.dataset.fotoI, 10);
    const box = input.closest(".upload");
    if (box) box.classList.add("upload--laedt");
    try {
      const fertig = art === "fertig";
      const foto = await bildVerarbeiten(datei, fertig ? 3000 : 2048, fertig ? 0.92 : 0.85);
      const alt = z.fotos[art][i];
      if (alt) URL.revokeObjectURL(alt.url);
      z.fotos[art][i] = foto;
      if (fertig) {
        const kurzeSeite = Math.min(foto.breite, foto.hoehe), langeSeite = Math.max(foto.breite, foto.hoehe);
        z.fertigHinweis = kurzeSeite < 750 || langeSeite < 1050
          ? `Dein Bild ist recht klein (${foto.breite} × ${foto.hoehe} Pixel). Für ein scharfes Ergebnis sind mindestens 750 × 1050 Pixel besser.`
          : (foto.breite > foto.hoehe ? "Dein Bild ist im Querformat. Die Karte ist Hochformat, ich schneide es passend zu." : "");
      }
      zeichne();
    } catch (fehler) {
      if (box) box.classList.remove("upload--laedt");
      const grund = fehler && fehler.message;
      zeigeToast(grund === "gross" ? "Das Foto ist zu groß (max. 30 MB)."
        : grund === "typ" ? "Bitte ein Foto auswählen (JPG oder PNG)."
        : "Dieses Foto kann dein Browser nicht öffnen. Bitte als JPG oder PNG hochladen.");
      input.value = "";
    }
  }

  /* ---------- Anzahl ändern ---------- */
  function setzeAnzahl(feld, neu) {
    const max = { personen: K.maxPersonen, haustiere: K.maxHaustiere, kreaturen: K.maxKreaturen }[feld];
    z[feld] = Math.max(0, Math.min(max, neu));
    /* Gesamtgrenze: zuerst Kreaturen, dann Haustiere kürzen */
    let zuViel = figuren() - K.maxFiguren;
    if (zuViel > 0) {
      for (const f of ["kreaturen", "haustiere"]) {
        if (f === feld) continue;
        const weg = Math.min(z[f], zuViel);
        z[f] -= weg;
        zuViel -= weg;
      }
      if (zuViel > 0) z[feld] -= zuViel;
      zeigeToast(`Bis zu ${K.maxFiguren} Figuren passen gut auf eine Karte. Die Begleiter wurden angepasst.`);
    }
  }
  const exemplareKlemmen = (n) => Math.max(2, Math.min(E.max, Number.isFinite(n) ? Math.round(n) : 2));

  /* ---------- Weiter ---------- */
  function weiter() {
    const r = reihenfolge();
    if (fehlt(r[z.schritt])) return;
    let naechster = z.schritt + 1;
    /* Wer einen früheren Schritt geändert hat, springt bis zur ersten offenen Stelle */
    while (naechster < z.weitest && naechster < r.length - 1 && !fehlt(r[naechster])) naechster++;
    z.schritt = Math.min(naechster, r.length - 1);
    z.weitest = Math.max(z.weitest, z.schritt);
    zeichne(r[z.schritt]);
  }

  async function inDenWarenkorb() {
    if (fehlt("uebersicht")) return;
    const knopf = ziel.querySelector('[data-aktion="warenkorb"]');
    if (knopf) { knopf.disabled = true; knopf.textContent = "Wird gespeichert …"; }

    const schluessel = "k" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const fotos = [];
    if (z.modus === "fertig") fotos.push(["Fertiges Bild", z.fotos.fertig[0]]);
    else {
      for (let i = 0; i < z.personen; i++) fotos.push([`Person ${i + 1}`, z.fotos.person[i]]);
      for (let i = 0; i < z.haustiere; i++) fotos.push([`Haustier ${i + 1}`, z.fotos.tier[i]]);
    }
    try {
      for (let i = 0; i < fotos.length; i++) await FotoDB.speichern(`${schluessel}/${i}`, fotos[i][1].blob);
    } catch {
      zeigeToast("Die Fotos konnten nicht gespeichert werden. Bitte versuch es noch einmal oder in einem anderen Browser.");
      if (knopf) { knopf.disabled = false; knopf.textContent = "In den Warenkorb"; }
      return;
    }

    const posten = wkLaden();
    posten.push({
      id: K.id,
      menge: 1,
      option: "",
      key: schluessel,
      preis: berechne().summe,
      zeilen: zusammenfassung(),
      fotos: fotos.map((f) => f[0]),
      konfig: {
        name: z.name.trim(),
        sprache: z.sprache === "andere" ? z.spracheText.trim() : z.sprache,
        modus: z.modus,
        personen: z.personen,
        haustiere: z.haustiere,
        kreaturen: z.kreaturTexte.slice(0, z.kreaturen).map((t) => t.trim()),
        hintergrund: z.hintergrund,
        hintergrundText: z.hintergrundText.trim(),
        szene: z.szene.trim(),
        ausschnitt: z.modus === "fertig" ? "" : z.ausschnitt,
        exemplare: anzahl(),
        jumbo: jumbos()
      }
    });
    wkSpeichern(posten);
    z.fertigImKorb = true;
    zeichne();
  }

  /* ---------- Ereignisse ---------- */
  ziel.addEventListener("click", (e) => {
    const el = e.target.closest("[data-aktion]");
    if (!el || el.disabled) return;
    const aktion = el.dataset.aktion;
    const wert = el.dataset.wert;

    switch (aktion) {
      case "sprache":
        z.sprache = wert;
        zeichne();
        if (wert === "andere") ziel.querySelector('[data-text="sprache"]')?.focus();
        return;
      case "modus":
        if (z.modus !== wert) { z.modus = wert; z.weitest = 0; z.einverstanden = false; }
        zeichne();
        return;
      case "personen":
        setzeAnzahl("personen", parseInt(wert, 10));
        zeichne();
        return;
      case "zaehler":
        setzeAnzahl(el.dataset.feld, z[el.dataset.feld] + parseInt(el.dataset.d, 10));
        zeichne();
        return;
      case "hg":
        z.hintergrund = wert;
        zeichne();
        if (wert === "eigen") ziel.querySelector('[data-text="hintergrund"]')?.focus();
        return;
      case "szene-vorschlag": {
        z.szene = wert;
        const feld = ziel.querySelector('[data-text="szene"]');
        if (feld) { feld.value = wert; feld.focus(); }
        auffrischen();
        return;
      }
      case "mehrere":
        z.mehrere = wert === "ja";
        if (z.mehrere && z.exemplare < 2) z.exemplare = 2;
        zeichne();
        return;
      case "exemplare":
        z.exemplare = exemplareKlemmen(z.exemplare + parseInt(el.dataset.d, 10));
        zeichne();
        return;
      case "jumbo":
        z.jumbo = wert === "ja";
        zeichne();
        return;
      case "jumbo-anzahl":
        z.jumboAnzahl = Math.max(1, Math.min(K.jumboMax, z.jumboAnzahl + parseInt(el.dataset.d, 10)));
        zeichne();
        return;
      case "ausschnitt":
        z.ausschnitt = wert;
        zeichne();
        return;
      case "einverstanden":
        z.einverstanden = el.checked;
        auffrischen();
        return;
      case "weiter": weiter(); return;
      case "aendern":
        z.schritt = parseInt(el.dataset.i, 10);
        zeichne(reihenfolge()[z.schritt]);
        return;
      case "warenkorb": inDenWarenkorb(); return;
      case "neu":
        Object.values(z.fotos).forEach((liste) => liste.forEach((f) => f && URL.revokeObjectURL(f.url)));
        z = leer();
        zeichne("grund");
        return;
    }
  });

  ziel.addEventListener("change", (e) => {
    const t = e.target;
    if (t.matches("input[type=file][data-foto-art]")) fotoGewaehlt(t);
    if (t.matches('[data-text="exemplare"]')) {
      z.exemplare = exemplareKlemmen(parseInt(t.value, 10));
      zeichne();
    }
    if (t.matches('[data-text="jumbo"]')) {
      const n = parseInt(t.value, 10);
      z.jumboAnzahl = Math.max(1, Math.min(K.jumboMax, Number.isFinite(n) ? n : 1));
      zeichne();
    }
  });

  ziel.addEventListener("input", (e) => {
    const t = e.target;
    if (!t.dataset || !t.dataset.text) return;
    const art = t.dataset.text;
    if (art === "name") z.name = t.value;
    if (art === "sprache") z.spracheText = t.value;
    if (art === "kreatur") z.kreaturTexte[parseInt(t.dataset.i, 10)] = t.value;
    if (art === "hintergrund") z.hintergrundText = t.value;
    if (art === "szene") z.szene = t.value;
    if (art === "exemplare") {
      const n = parseInt(t.value, 10);
      if (n >= 2 && n <= E.max) z.exemplare = n;
    }
    if (art === "jumbo") {
      const n = parseInt(t.value, 10);
      if (n >= 1 && n <= K.jumboMax) z.jumboAnzahl = n;
    }
    auffrischen();
  });

  /* Enter im Textfeld drückt nicht aus Versehen etwas anderes */
  ziel.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.matches("input[type=text], input[type=number]")) {
      e.preventDefault();
      e.target.blur();
    }
  });

  /* Vor dem Verlassen warnen, wenn schon Fotos hochgeladen, aber nicht im Warenkorb sind */
  window.addEventListener("beforeunload", (e) => {
    const hatFotos = Object.values(z.fotos).some((l) => l.some(Boolean));
    if (hatFotos && !z.fertigImKorb) { e.preventDefault(); e.returnValue = ""; }
  });

  zeichne();

  /* ---------- Galerie rechts ---------- */
  const galerie = document.querySelector("[data-galerie]");
  if (galerie) {
    const bilder = K.bilder.length
      ? K.bilder.map((src, i) => ({ html: `<img src="${esc(src)}" alt="${esc(K.name)}, Bild ${i + 1}"${i ? ' loading="lazy"' : ""}>` }))
      : ["#c7a6ff", "#8fd3e8", "#f3a6c8", "#ffd27a"].map((farbe, i) => ({ html: produktBild({ name: `${K.name}, Platzhalter ${i + 1}`, farbe }), platzhalter: true }));
    let aktiv = 0;
    const male = () => {
      galerie.innerHTML = `
        <div class="tk-galerie__haupt">${bilder[aktiv].html}${bilder[aktiv].platzhalter ? '<span class="badge">Foto folgt</span>' : ""}</div>
        ${bilder.length > 1 ? `<div class="tk-galerie__leiste">${bilder.map((b, i) => `
          <button type="button" class="${i === aktiv ? "aktiv" : ""}" data-bild="${i}" aria-label="Bild ${i + 1} zeigen" aria-pressed="${i === aktiv}">${b.html}</button>`).join("")}</div>` : ""}`;
    };
    galerie.addEventListener("click", (e) => {
      const b = e.target.closest("[data-bild]");
      if (!b) return;
      aktiv = parseInt(b.dataset.bild, 10);
      male();
    });
    male();
  }

  /* ---------- Karten früherer Kunden ---------- */
  const kunden = document.querySelector("[data-kundenfotos]");
  if (kunden) {
    if (K.kundenfotos && K.kundenfotos.length) {
      kunden.innerHTML = K.kundenfotos.map((f) => `<figure class="tk-kunde"><img src="${esc(f.bild)}" alt="${esc(f.alt)}" loading="lazy" width="800" height="1000"></figure>`).join("");
    } else {
      const abschnitt = kunden.closest("section");
      if (abschnitt) abschnitt.hidden = true;
    }
  }
})();
