// Durchlauf im echten Browser. Aufruf: node test.js (braucht Playwright)
const { chromium } = require('playwright'), assert = require('assert'), path = require('path');
const { KAPITEL: ALLE, TABELLE } = require('./fragen.js');
const KAPITEL = ALLE.map(k => ({ ...k, fragen: k.fragen.filter(f => !TABELLE.includes(f[0])) }));
const URL = 'file://' + path.join(__dirname, 'index.html'), F = {};
for (const k of ALLE) for (const f of k.fragen) F[f[0]] = f;
const nachText = (t, r) => Object.values(F).find(f => f[1] === t && [].concat(f[2], f[3]).every(x => r.includes(x)));
const viele = f => Array.isArray(f[2]), gut = f => [].concat(f[2]).sort();
// Antwort anklicken; bei Mehrfachfragen alle richtigen, falsch heißt: eine richtige plus eine falsche
const klicke = async (p, f, a, richtig) => { for (const x of richtig ? gut(f) : viele(f) ? [f[2][0], f[3][0]] : [f[3][0]]) await p.click(`.antwort >> nth=${a.indexOf(x)}`); };
const pruefen = async p => { if (await p.textContent('#weiter') === 'Prüfen') await p.click('#weiter'); };
const gruen = async p => (await p.locator('.antwort.richtig span').allTextContents()).sort();
let n = 0; const ok = t => { n++; console.log('ok  ' + t); };
(async () => {
  const b = await chromium.launch(), fehler = [];
  const neu = async (o = {}, init) => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', ...o }); await c.route(/fonts\./, r => r.abort()); if (init) await c.addInitScript(init); const p = await c.newPage(); p.on('pageerror', e => fehler.push(e.message)); p.on('console', m => m.type() === 'error' && !/ERR_FAILED/.test(m.text()) && fehler.push(m.text())); await p.goto(URL); return p; };
  const frage = async p => { const q = await p.evaluate(() => ({ t: document.querySelector('.frage h2').textContent, a: [...document.querySelectorAll('.antwort span')].map(x => x.textContent) })); const f = nachText(q.t, q.a); assert(f, 'unbekannt: ' + q.t); return { f, a: q.a }; };
  const tab = (p, t) => p.click(`#tabs a[href="#${t}"]`);
  const stand = p => p.evaluate(() => JSON.parse(localStorage.getItem('tauch-stand')));

  // 1. Jede Frage einmal richtig, dann einmal falsch
  const teil1 = async () => {
    let p, q, s;
    p = await neu(); await tab(p, 'pruefung'); await p.click('[data-do=tabelle][data-w="1"]'); await p.reload(); assert.equal(await p.getAttribute('[data-do=tabelle][data-w="1"]', 'aria-pressed'), 'true');
    for (const k of ALLE) {
      await tab(p, 'lernen'); await p.click(`a[href="#kapitel-${k.id}"]`); await p.click('[data-do=ueben][data-n="99"]');
      const gesehen = new Set();
      for (let i = 0; i < k.fragen.length; i++) {
        const { f, a } = await frage(p); gesehen.add(f[0]); assert(await p.isDisabled('#weiter'));
        await klicke(p, f, a, true); if (viele(f)) { assert.equal(await p.locator('.erkl').count(), 0); assert(await p.locator('.mehrere').count()); await pruefen(p); }
        assert.deepEqual(await gruen(p), gut(f)); assert.equal(await p.locator('.antwort.fehlt').count(), 0); assert.equal(await p.locator('.antwort.falsch').count(), 0);
        assert((await p.textContent('.erkl')).includes(f[4])); await p.click('#weiter');
      }
      assert.equal(gesehen.size, k.fragen.length); assert.equal(await p.textContent('.gross'), `${k.fragen.length}/${k.fragen.length}`); await p.click('[data-do=sess-zu]');
    }
    ok(`alle ${Object.keys(F).length} Fragen: richtige Antwort erkannt, Erklärung da`);
    await tab(p, 'lernen'); assert.equal(await p.locator('.tiere .da').count(), 9); await tab(p, 'start'); assert.equal(await p.locator('.gast').count(), 9); assert((await p.textContent('.ziel')).includes('Tagesziel geschafft')); ok('alle Rifftiere freigeschaltet');
    assert.equal(await p.textContent('.tiefe'), '9,0 m tief'); ok('einmal richtig = halbe Tiefe');
    await tab(p, 'lernen'); await p.click('a[href="#kapitel-physik"]'); await p.click('[data-do=ueben][data-n="10"]');
    q = await frage(p); await klicke(p, q.f, q.a, false); await pruefen(p);
    assert.equal(await p.locator('.antwort.falsch').count(), 1); assert.deepEqual(await gruen(p), gut(q.f));
    await p.reload(); assert.equal(await p.locator('.antwort.falsch').count(), 1); assert(!await p.isDisabled('#weiter')); ok('Neuladen zeigt beantwortete Frage weiter an');
    s = 0; while (await p.locator('.frage').count()) { if (s++) { const x = await frage(p); await p.keyboard.press('Escape'); for (const g of gut(x.f)) await p.keyboard.press(String(x.a.indexOf(g) + 1)); if (viele(x.f)) await p.keyboard.press('Enter'); } if (s === 11) assert.equal(await p.textContent('.oben span'), 'Noch einmal0 in Folge'.replace('0', await p.evaluate(() => JSON.parse(localStorage.getItem('tauch-lauf')).sess.serie))); await p.keyboard.press('Enter'); }
    assert.equal(s, 11); assert.equal(await p.textContent('.gross'), '9/10'); ok('falsche Frage kommt am Ende wieder, Tastatur funktioniert');
    await p.click('[data-do=sess-zu]'); assert(await p.locator('[data-do=fehler]').isVisible()); await p.click('[data-do=fehler]'); assert.equal((await frage(p)).f[0], q.f[0]);
    await p.click('[data-do=merken]'); await p.click('[data-do=schliessen]'); assert.equal(await p.textContent('[data-do=gemerkt]'), 'Gemerkte (1)'); ok('Fehler üben und Merken');
  };
  // 2. Prüfung an den Grenzen
  const teil2 = async () => {
    let p, q, s; p = await neu();
    const pruefung = async (p, verband, richtig, soll) => {
      await tab(p, 'pruefung'); await p.click(`[data-v=${verband}]`); await p.click('[data-do=ex-neu][data-n="50"]');
      const z = {}, ids = new Set();
      for (let i = 0; i < 50; i++) {
        const { f, a } = await frage(p); ids.add(f[0]); const kap = ALLE.find(k => k.fragen.includes(f)).id; z[kap] = (z[kap] || 0) + 1;
        await klicke(p, f, a, i < richtig); assert.equal(await p.locator('.erkl,.richtig,.falsch').count(), 0);
        if (i === 24) { await p.reload(); assert.equal(await p.locator('.antwort.gewaehlt').count(), viele(f) ? f[2].length : 1); assert((await p.textContent('.oben span')).startsWith('25 von 50')); }
        await p.click('#weiter');
      }
      assert.equal(ids.size, 50); for (const k of KAPITEL) assert.equal(z[k.id] || 0, k.pruefung); assert(!TABELLE.some(t => ids.has(t)));
      await p.click('[data-do=ex-fertig]'); assert.equal(await p.textContent('h1'), soll ? 'Bestanden!' : 'Noch nicht bestanden'); assert.equal(await p.textContent('.gross'), richtig + '/50');
    };
    await pruefung(p, 'PADI', 37, false); await pruefung(p, 'PADI', 38, true); await pruefung(p, 'SSI', 39, false); await pruefung(p, 'SSI', 40, true);
    ok('Prüfung: 37/38 bei PADI, 39/40 bei SSI, 50 verschiedene Fragen, Neuladen mittendrin');
    assert.equal(await p.locator('#rueck details').count(), 10); await p.click('[data-f=alle]'); assert.equal(await p.locator('#rueck details').count(), 50);
    await p.click('#rueck summary >> nth=0'); await p.click('[data-do=ex-fehler]'); assert.equal((await p.textContent('.oben span')).slice(0, 14), 'Frage 1 von 10'); ok('Auswertung und Prüfungsfehler üben');
    await p.goBack(); assert.equal(await p.textContent('h1'), 'Bestanden!'); await p.goForward(); assert(await p.locator('.frage').count()); await p.click('[data-do=schliessen]'); ok('Zurück und Vorwärts im Browser');
    await tab(p, 'pruefung'); await p.click('[data-do=ex-neu][data-n="20"]'); await p.click('[data-do=ex-mark]'); await p.click('.antwort >> nth=0'); await p.click('.antwort >> nth=0'); assert.equal(await p.locator('.gewaehlt').count(), 0);
    await p.click('.antwort >> nth=2'); await p.click('[data-do=ex-raster]'); assert.equal(await p.locator('.raster button').count(), 20); assert.equal(await p.locator('.raster .mark').count(), 1); assert.equal(await p.locator('.raster .voll2').count(), 1);
    await p.click('.raster button >> nth=19'); assert.equal(await p.textContent('#weiter'), 'Abgeben'); await p.click('#weiter'); assert((await p.textContent('#dlg')).includes('19 Fragen sind noch offen')); await p.click('[data-do=dlg-zu]');
    await p.click('[data-do=schliessen]'); await p.click('[data-do=pause]'); const u1 = await p.evaluate(() => JSON.parse(localStorage.getItem('tauch-lauf')).ex.ms); await p.waitForTimeout(1500); await p.click('[data-do=ex-weiter]'); await p.waitForTimeout(100); const u2 = await p.evaluate(() => JSON.parse(localStorage.getItem('tauch-lauf')).ex.ms); assert(u2 - u1 < 500); ok('Markieren, Übersicht, Pausieren hält die Uhr an');
    await p.click('[data-do=schliessen]'); await p.click('[data-do=pause]'); await p.click('[data-do=ex-neu][data-n="50"]'); await p.click('[data-do=ex-neu-50]'); assert((await p.textContent('.oben span')).startsWith('1 von 50')); await p.click('[data-do=schliessen]'); await p.click('[data-do=ex-weg]'); assert.equal(await p.locator('[data-do=ex-weiter]').count(), 0); ok('Neu starten und Verwerfen');
  };
  // 3. Wissen und Kurs
  const teil7 = async () => {
    const p = await neu(); await p.clock.install(); await tab(p, 'start'); await p.click('.blitzkarte[data-do=blitz]'); let pkt = 0;
    for (let i = 0; i < 12; i++) {
      const t = await p.textContent('.frage h2'), a = await p.textContent('.aussage b'), l = Object.values(F).filter(f => f[1] === t && [f[2], ...f[3]].includes(a)), wahr = l.some(f => f[2] === a), bild = await p.locator('.zeichen').count(); if (bild) { await p.click('[data-do=blitz-zu]'); await p.click('.blitzkarte[data-do=blitz]'); pkt = 0; i = -1; continue; }
      const richtig = i % 4 !== 3; await p.keyboard.press((wahr === richtig) ? 'ArrowRight' : 'ArrowLeft');
      if (richtig) { pkt++; assert.equal(await p.locator('.erkl').count(), 0); } else { assert.equal(await p.locator('.erkl').count(), 1); const z = await p.textContent('#bz'); await p.clock.runFor(5000); assert.equal(await p.textContent('#bz'), z); await p.click('#weiter'); }
      assert.equal(parseInt(await p.textContent('.punkte-z')), pkt);
    }
    await p.clock.runFor(61000); assert.equal(await p.textContent('.gross'), String(pkt)); assert.equal((await stand(p)).hs.n, pkt); assert(await p.locator('#tabs').isVisible()); await p.click('[data-do=blitz]'); await p.clock.runFor(61000); assert.equal(await p.textContent('h1'), 'Zeit ist um'); assert.equal((await stand(p)).hs.n, pkt); await p.reload(); assert.equal(await p.textContent('h1'), 'TauchscheinKoh Tao');
    ok('Blitzrunde: Wertung, Zeit hält bei Erklärung an, Rekord');
    await tab(p, 'kurs'); await p.click('[data-do=ton]'); await p.reload(); await tab(p, 'kurs'); assert.equal(await p.textContent('[data-do=ton]'), 'Töne aus'); ok('Töne ausschalten bleibt gespeichert');
    const g = d => { const x = new Date(); x.setDate(x.getDate() - d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; }; await p.evaluate(t => localStorage.setItem('tauch-stand', JSON.stringify({ tage: Object.fromEntries(t.map(x => [x, { n: 5, t: 9 }])) })), [g(1), g(2), g(3), g(5)]); await p.reload(); await tab(p, 'start'); assert((await p.textContent('.ziel')).includes('3 Tage in Folge')); ok('Tagesserie');
  };
  const teil8 = async () => {
    const p = await neu();
    const runde = async plan => { await tab(p, 'start'); await p.click('.tgkarte'); let i = 0; while (await p.locator('.tgszene').count()) { const { f, a } = await frage(p), r = plan(i++); assert(!TABELLE.includes(f[0])); await klicke(p, f, a, r); await pruefen(p); assert.deepEqual(await gruen(p), gut(f)); if (i === 2 && r) assert.equal(await p.textContent('#tgt'), '4,0 m'); await p.click('#weiter'); assert(i < 40); } return i; };
    assert.equal(await runde(() => true), 10); assert.equal(await p.textContent('h1'), 'Perfekter Tauchgang!'); assert.equal(await p.locator('.sterne .an').count(), 3); assert.equal((await stand(p)).tg.n, 100);
    assert.equal(await runde(() => false), 6); assert.equal(await p.textContent('h1'), 'Luft alle'); assert.equal((await stand(p)).tg.n, 100);
    await runde(i => i !== 4); assert.equal(await p.textContent('h1'), 'Sicher zurück!'); assert.equal(await p.locator('.sterne .an').count(), 2); ok('Tauchgang: Tiefe, Luft, Sterne, Rekord');
    await tab(p, 'start'); await p.click('.tgkarte'); await p.reload(); assert(await p.locator('.szene').count()); await p.click('.salto', { force: true });
    await p.evaluate(() => localStorage.setItem('tauch-stand', JSON.stringify({ r: { umwelt: { on: true, t: 5 } } }))); await p.reload(); await p.click('.g-umwelt', { force: true }); assert((await p.textContent('#sprech.da')).includes('größte Fisch')); ok('Tiere und Taucher antippen');
    await p.click('.blitzkarte[data-do=blitz]'); for (let i = 0; i < 6; i++) { const r = await p.locator('#wisch').boundingBox(), x = r.x + r.width / 2, y = r.y + 30; const vor = await p.locator('.wisch').textContent(); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + 40, y); await p.mouse.up(); assert.equal(await p.locator('.erkl').count(), 0); assert.equal(await p.locator('.wisch').textContent(), vor); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x + (i % 2 ? 60 : -60), y); await p.mouse.move(x + (i % 2 ? 130 : -130), y); await p.mouse.up(); if (await p.locator('.erkl').count()) await p.click('#weiter'); else assert(parseInt(await p.textContent('.punkte-z')) > 0); } ok('Wischen');
  };
  const teil9 = async () => {
    const lauf = id => JSON.stringify({ sess: { titel: 'x', kap: '', n: 1, start: [id], i: 0, items: [{ id, ord: [2, 0, 3, 1], a: null }] }, ex: null }), c = (await neu()).context(); await c.pages()[0].close(); let p;
    // Stand über eine Seite ohne App setzen. Ein Startskript liefe beim Neuladen manchmal doppelt und überschriebe ihn.
    const q = await c.newPage(); await q.goto(URL.replace('index.html', 'style.css'));
    const setze = async id => { if (p) await p.close(); await q.evaluate(l => localStorage.setItem('tauch-lauf', l), lauf(id)); await q.waitForTimeout(150); p = await c.newPage(); await p.goto(URL + '#ueben'); };
    await setze('m02'); await p.click('.antwort >> nth=1'); assert.equal(await p.textContent('#weiter'), 'Prüfen'); await p.click('.antwort >> nth=1'); assert(await p.isDisabled('#weiter')); await p.click('.antwort >> nth=1'); await p.reload(); assert.equal(await p.locator('.gewaehlt').count(), 1);
    await p.click('#weiter'); assert((await p.textContent('.erkl')).includes('Fast')); assert.equal(await p.locator('.fehlt').count(), 2); assert.equal((await stand(p)).q.m02.w, 1); ok('Mehrfachfrage: unvollständig zählt als falsch, fehlende werden gezeigt');
    await setze('m02'); for (const i of [0, 1, 2, 3]) await p.click(`.antwort >> nth=${i}`); await p.click('#weiter'); assert.equal(await p.locator('.falsch').count(), 1); assert.equal((await stand(p)).q.m02.w, 2); await setze('m02'); for (const i of [0, 1, 3]) await p.click(`.antwort >> nth=${i}`); await p.click('#weiter'); assert.equal(await p.locator('.fehlt,.falsch').count(), 0); assert.equal((await stand(p)).q.m02.w, 2); ok('Mehrfachfrage: alles ankreuzen ist falsch, genau die richtigen zählen');
  };
  const teil3 = async () => {
    let p, q, s; p = await neu();
    await tab(p, 'wissen'); const lab = async t => { await p.fill('#tiefe', String(t)); return p.evaluate(() => ['druck', 'vol', 'dichte', 'zeit'].map(x => document.getElementById('l-' + x).textContent)); };
    assert.deepEqual(await lab(0), ['1,0 bar', '6,0 Liter', '1,0-fach', '60 min']); assert.deepEqual(await lab(20), ['3,0 bar', '2,0 Liter', '3,0-fach', '20 min']); await p.click('[data-u="1"]'); assert.equal((await lab(30))[1], '4,0-fach');
    await p.fill('#suche', 'octopus'); assert.equal(await p.locator('#begriffe li').count(), 1); await p.click('[data-do=verdecken]'); await p.click('[data-do=aufdecken]'); assert((await p.textContent('#begriffe')).includes('Alternative Luftversorgung')); await p.fill('#suche', 'xyz'); assert((await p.textContent('#begriffe')).includes('Kein Begriff')); ok('Drucklabor und Begriffe');
    await tab(p, 'kurs'); await p.click('.haken summary >> nth=0'); await p.click('[data-do=haken] >> nth=0'); assert.equal(await p.textContent('#s-zahl'), '1 von 17 geschafft.');
    const d = new Date(); d.setDate(d.getDate() + 3); await p.fill('#kurs-tag', `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
    await p.click('[data-do=reset]'); await p.click('[data-do=reset-ja]'); assert.equal(await p.textContent('.tiefe'), '0,0 m tief'); assert((await p.textContent('.start')).includes('Noch 3 Tage bis zum Kurs')); s = await stand(p); assert.equal(Object.keys(s.q).length + s.ex.length + s.hs.n + ['s', 'r', 'm', 'tage'].reduce((x, f) => x + Object.keys(s[f]).length, 0), 0); ok('Übungen abhaken, Countdown, Löschen');
  };
  // 4. Kaputter und fehlender Speicher
  const teil4 = async () => {
    let p, q, s;
    for (const wert of ['{kaputt', '[]', 'null', '{"q":{"p01":null,"weg":{"b":9,"t":1}},"ex":[{"t":5,"v":"X","ans":[]}],"kurs":"<b>"}']) { p = await neu({}, `if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('tauch-stand',${JSON.stringify(wert)});localStorage.setItem('tauch-lauf','{"sess":{"items":[{"id":"alt"}],"i":0},"ex":{"items":[],"i":3}}')}`); await p.click('[data-do=ueben]'); await p.click('.antwort >> nth=0'); await pruefen(p); assert(await p.locator('.erkl').count()); await p.context().close(); }
    p = await neu({}, `Object.defineProperty(window,'localStorage',{get(){throw new Error('gesperrt')}})`); await p.click('[data-do=ueben]'); await p.click('.antwort >> nth=0'); await pruefen(p); await p.click('#weiter'); assert(await p.locator('.frage').count()); ok('kaputte Daten und gesperrter Speicher');
    for (const h of ['#test', '#ueben', '#ergebnis-123', '#kapitel-weg', '#quatsch', '#sessEnde', '#constructor', '#kapitel-constructor', '#toString']) { await p.goto(URL + h); await p.reload(); assert(await p.locator('h1').count(), h); } ok('ungültige Adressen');
  };
  // 5. Zwei Geräte über einen gemeinsamen (nachgebauten) Kontospeicher
  const teil5 = async () => {
    let p, q, s;
    let doc = null, aus = false; const konto = async () => { const c = await b.newContext({ reducedMotion: 'reduce' }); await c.route(/fonts\./, r => r.abort()); await c.exposeFunction('_get', () => { if (aus) throw new Error('aus'); return doc; }); await c.exposeFunction('_set', v => { if (aus) throw new Error('aus'); doc = v; });
      await c.addInitScript(() => { window.claude = { use: async n => n === 'user' ? { id: async () => 'u1' } : { doc: () => ({ get: async () => { const d = await window._get(); return { exists: !!d, data: () => d, metadata: { fromCache: false } }; }, set: v => window._set(v) }) } }; }); const p = await c.newPage(); p.on('pageerror', e => fehler.push(e.message)); await p.goto(URL); await p.waitForTimeout(200); return p; };
    const g1 = await konto(), g2 = await konto(), eine = async p => { await tab(p, 'start'); await p.click('[data-do=ueben],[data-do=sess-weiter]'); if (!await p.isDisabled('#weiter')) await p.click('#weiter'); const { f, a } = await frage(p); await klicke(p, f, a, true); await pruefen(p); await p.click('[data-do=schliessen]'); };
    const anz = async p => Object.keys((await stand(p)).q).length;
    await eine(g1); await g1.waitForTimeout(1900); await eine(g2); await g2.waitForTimeout(1900); assert.equal(Object.keys(JSON.parse(doc.json).q).length, await anz(g2)); const zwei = await anz(g2); assert(zwei >= 1);
    aus = true; await eine(g1); await g1.waitForTimeout(1900); assert(await anz(g1) >= 1); aus = false; await g1.reload(); await g1.waitForTimeout(500); assert.equal(await anz(g1), Object.keys(JSON.parse(doc.json).q).length); assert(await anz(g1) >= zwei);
    await tab(g1, 'kurs'); assert((await g1.textContent('#app')).includes('in deinem Claude-Konto gespeichert')); await g1.click('[data-do=reset]'); await g1.click('[data-do=reset-ja]'); await g1.waitForTimeout(1900); await g2.reload(); await g2.waitForTimeout(500); assert.equal(await anz(g2), 0); ok('Geräteabgleich, Ausfall, Löschen auf beiden Geräten');
  };
  // 6. Nichts ragt seitlich heraus, Tippflächen groß genug
  const teil6 = async () => {
    let p, q, s;
    await Promise.all([320, 360, 700, 1280].map(async width => { const p = await neu({ viewport: { width, height: 700 } }); const pruefe = async w => { const r = await p.evaluate(() => ({ s: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth), k: [...document.querySelectorAll('button,#tabs a,summary,.zeile,input')].filter(e => e.offsetParent && e.getBoundingClientRect().height < 43.5).map(e => e.outerHTML.slice(0, 80)) })); assert(r.s <= width, `${w} bei ${width}: ${r.s}`); assert.deepEqual(r.k, [], w); };
      for (const t of ['start', 'lernen', 'pruefung', 'wissen', 'kurs']) { await tab(p, t); await pruefe(t); }
      await tab(p, 'start'); await p.click('.tgkarte'); await pruefe('tauchgang'); await p.click('.antwort >> nth=1'); await pruefen(p); await pruefe('tauchgang2'); await p.click('[data-do=tg-zu]'); await p.click('.blitzkarte[data-do=blitz]'); await pruefe('blitz'); await p.click('[data-do=blitz-zu]');
      await tab(p, 'lernen'); await p.click('a[href="#kapitel-ausruestung"]'); await pruefe('kapitel'); await p.click('[data-n="99"]'); for (let i = 0; i < 20; i++) { await p.click('.antwort:not(:disabled) >> nth=0'); await pruefen(p); await pruefe('frage'); await p.click('#weiter'); } await p.click('[data-do=schliessen]');
      await tab(p, 'pruefung'); await p.click('[data-n="50"]'); await pruefe('test'); await p.click('[data-do=ex-raster]'); await pruefe('raster'); await p.click('[data-do=ex-abgabe]'); await p.click('[data-do=ex-fertig]'); assert.equal(await p.textContent('.gross'), '0/50'); await pruefe('ergebnis'); await p.context().close(); }));
    ok('Layout bei 320, 360, 700 und 1280 Pixeln');
  };
  await Promise.all([teil1(), teil2(), teil3(), teil4(), teil5(), teil6(), teil7(), teil8(), teil9()]);
  assert.deepEqual(fehler, []); ok('keine Fehler in der Browserkonsole'); await b.close(); console.log(n + ' Blöcke bestanden');
})().catch(e => { console.error(e); process.exit(1); });
