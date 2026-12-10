/* Schlichtes Seitengerüst für die Verwaltung (nur für den Inhaber sichtbar) */
import { esc } from "./basis.js";

export function seite(titel, inhalt) {
  return new Response(`<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><title>${esc(titel)} – Verwaltung</title>
<style>
  *{box-sizing:border-box} body{margin:0;font:15px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#111;background:#f4f4f6}
  header{display:flex;justify-content:space-between;align-items:center;gap:1rem;padding:.9rem 1.25rem;background:#000;color:#fff}
  header a{color:#fff;text-decoration:none;font-weight:600;letter-spacing:.08em}
  main{max-width:1100px;margin:0 auto;padding:1.25rem}
  h1{font-size:1.5rem;margin:.25rem 0 1rem} h2{font-size:1.1rem;margin:1.5rem 0 .5rem}
  .karte{background:#fff;border:1px solid #ddd;padding:1rem 1.1rem;margin-bottom:1rem}
  table{width:100%;border-collapse:collapse;background:#fff} th,td{padding:.55rem .6rem;border-bottom:1px solid #e3e3e8;text-align:left;vertical-align:top}
  th{font-size:.8rem;color:#666;font-weight:600} td.zahl{text-align:right;white-space:nowrap}
  a{color:#111} .leise{color:#666;font-size:.9rem}
  .marke{display:inline-block;padding:.15em .55em;font-size:.8rem;border:1px solid #ccc;background:#fafafa;white-space:nowrap}
  .marke.bezahlt{background:#e7f6ea;border-color:#9fd3aa} .marke.offen{background:#fff6e0;border-color:#e6c97a}
  .fotos{display:flex;flex-wrap:wrap;gap:.75rem} .fotos figure{margin:0;width:160px} .fotos img{width:160px;height:160px;object-fit:cover;border:1px solid #ddd;display:block}
  .fotos figcaption{font-size:.8rem;margin-top:.25rem}
  ul{margin:.25rem 0;padding-left:1.1rem} form{display:inline} button{font:inherit;padding:.45em .9em;border:1px solid #111;background:#fff;cursor:pointer;margin:0 .35rem .35rem 0}
  button.aktiv{background:#111;color:#fff}
  @media (max-width:700px){ .verstecken-klein{display:none} }
</style></head>
<body><header><a href="/verwaltung">FAYZARIS ARENA · Verwaltung</a><a href="/" style="font-weight:400;letter-spacing:0">Zum Shop</a></header>
<main>${inhalt}</main></body></html>`, { headers: { "content-type": "text/html; charset=utf-8" } });
}
