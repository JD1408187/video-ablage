// Aufruf: node pruefe-fragen.js – prüft den Fragenkatalog auf formale Fehler.
const { KAPITEL, BEGRIFFE, UEBUNGEN, TABELLE, TIERE } = require('./fragen.js');
const ids = new Set(), texte = new Set(), fehler = [];
let n = 0, laengste = 0, mehrfach = 0;
for (const k of KAPITEL) {
  if (k.fragen.filter(f => !TABELLE.includes(f[0])).length < k.pruefung * 2) fehler.push(`${k.id}: zu wenige Fragen für die Prüfung`);
  for (const f of k.fragen) {
    n++;
    const [id, frage, r, falsch, erkl] = f, mehrere = Array.isArray(r), richtig = mehrere ? r.join() : r, antw = [].concat(r, falsch);
    if (mehrere) { mehrfach++; if (r.length < 2 || r.length > 3) fehler.push(`${id}: 2 oder 3 richtige Antworten nötig`); }
    if (ids.has(id)) fehler.push(`${id}: doppelte ID`); ids.add(id);
    const schluessel = frage + (f[5] || ''); // Bildfragen dürfen denselben Text haben
    if (texte.has(schluessel)) fehler.push(`${id}: doppelte Frage`); texte.add(schluessel);
    if (antw.length !== 4 || new Set(antw).size !== 4 || !mehrere && falsch.length !== 3) fehler.push(`${id}: Antworten`);
    if (!erkl || erkl.length < 40) fehler.push(`${id}: Erklärung zu kurz`);
    if ([frage, richtig, ...falsch, erkl].some(t => /[<>&]/.test(t))) fehler.push(`${id}: Sonderzeichen`);
    if (!mehrere && richtig.length > Math.max(...falsch.map(t => t.length))) laengste++;
    if (!mehrere && richtig.length > 1.5 * Math.max(...falsch.map(t => t.length))) fehler.push(`${id}: richtige Antwort verrät sich durch Länge`);
  }
}
for (const id of TABELLE) if (!ids.has(id)) fehler.push(`${id}: Tabellenfrage fehlt`);
for (const k of KAPITEL) if (!TIERE[k.id]) fehler.push(`${k.id}: Tier fehlt`);
const summe = KAPITEL.reduce((s, k) => s + k.pruefung, 0);
if (summe !== 50) fehler.push(`Prüfung hat ${summe} statt 50 Fragen`);
for (const l of [BEGRIFFE.map(b => b[0]), UEBUNGEN.map(u => u[0])]) if (new Set(l).size !== l.length) fehler.push('Dopplung in Liste');
// Rechenfragen unabhängig nachrechnen
const bar = m => m / 10 + 1, alle = Object.fromEntries(KAPITEL.flatMap(k => k.fragen).map(f => [f[0], f]));
const soll = { p01: bar(10), p02: bar(18), p03: 12 / bar(30), p04: 2 * bar(20), p06: 20 * bar(20), p07: 60 / bar(10), p23: 10 * bar(10) / bar(30), b16: 200 - (200 - 50) / 2 };
for (const [id, w] of Object.entries(soll)) { const z = parseFloat(alle[id][2].replace(/^\D+/, '').replace('.', '').replace(',', '.')); if (Math.abs(z - w) > 1e-9) fehler.push(`${id}: ${z} statt ${w}`); }
console.log(`${n} Fragen, davon ${mehrfach} mit mehreren richtigen Antworten, ${BEGRIFFE.length} Begriffe, ${UEBUNGEN.length} Übungen; richtige Antwort ist ${laengste}-mal die längste (${Math.round(100 * laengste / n)} %)`);
if (fehler.length) { console.error(fehler.join('\n')); process.exit(1); }
