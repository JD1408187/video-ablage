'use strict';
{
const $ = (s, w = document) => w.querySelector(s), $$ = (s, w = document) => [...w.querySelectorAll(s)];
const app = $('#app'), tabs = $('#tabs'), dlg = $('#dlg');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const IC = { x: ic('M6 6L18 18M18 6L6 18'), stern: ic('M7 3H17V21L12 16.5L7 21Z') };
// Ohne Prototyp, damit fremde Schlüssel wie „constructor“ nie als gültig gelten
const tafel = o => Object.assign(Object.create(null), o);
const VERBAND = tafel({ PADI: .75, SSI: .8 });

/* ---------- Fragen ---------- */
const F = tafel(), KAP = tafel();
for (const k of KAPITEL) { KAP[k.id] = k; for (const [id, frage, richtig, falsch, erkl, bild] of k.fragen) F[id] = { id, kap: k.id, frage, antw: [].concat(richtig, falsch), nr: Array.isArray(richtig) ? richtig.length : 1, erkl, bild }; }
const aktiv = f => D.tab.on || !TABELLE.includes(f.id); // Tabellenfragen nur, wenn eingeschaltet
const pruef = () => Object.values(F).filter(f => KAP[f.kap].pruefung && aktiv(f));
// Eine Antwort ist eine Nummer (0 = richtig) oder bei Mehrfachfragen eine sortierte Liste. Richtig ist sie nur vollständig.
const stimmt = (id, a) => F[id].nr === 1 ? a === 0 : Array.isArray(a) && a.length === F[id].nr && a.every(x => x < F[id].nr);
const gueltig = (id, a) => F[id].nr === 1 ? [0, 1, 2, 3].includes(a) : Array.isArray(a) && a.length > 0 && a.length <= 4 && new Set(a).size === a.length && a.every(x => [0, 1, 2, 3].includes(x));
const loesung = f => f.antw.slice(0, f.nr).join('; ');
const mischen = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const karte = id => ({ id, ord: mischen([0, 1, 2, 3]), a: null }); // ord: Anzeigeplatz -> Antwort, 0 ist richtig

/* ---------- Speicher ----------
   D: Lernstand, wird zwischen Geräten abgeglichen. L: laufende Übung und Prüfung, nur auf diesem Gerät. */
const leer = () => ({ q: {}, m: {}, s: {}, r: {}, tage: {}, hs: { n: 0, t: 0 }, tg: { n: 0, t: 0 }, tab: { on: false, t: 0 }, ex: [], verband: 'PADI', vt: 0, kurs: '', kt: 0, reset: 0 });
const zahl = (x, d = 0) => Number.isFinite(x) ? x : d;
function sauber(d) {
  const o = leer(); if (!d || typeof d !== 'object') return o;
  o.reset = zahl(d.reset);
  for (const [id, v] of Object.entries(d.q || {})) if (F[id] && v && zahl(v.t) > o.reset) o.q[id] = { b: Math.min(3, Math.max(0, zahl(v.b) | 0)), n: zahl(v.n), w: zahl(v.w), t: zahl(v.t) };
  const gilt = { m: id => F[id], s: id => UEBUNGEN.some(u => u[0] === id), r: id => KAP[id] };
  for (const f of ['m', 's', 'r']) for (const [id, v] of Object.entries(d[f] || {})) if (gilt[f](id) && v && zahl(v.t) > o.reset) o[f][id] = { on: !!v.on, t: zahl(v.t) };
  for (const [tag, v] of Object.entries(d.tage || {}).sort((a, b) => a[0] < b[0] ? 1 : -1).slice(0, 400)) if (/^\d{4}-\d\d-\d\d$/.test(tag) && v && zahl(v.t) > o.reset) o.tage[tag] = { n: Math.max(0, zahl(v.n) | 0), t: zahl(v.t) };
  for (const f of ['hs', 'tg']) if (d[f] && zahl(d[f].t) > o.reset) o[f] = { n: Math.max(0, zahl(d[f].n) | 0), t: zahl(d[f].t) };
  if (d.tab) o.tab = { on: !!d.tab.on, t: zahl(d.tab.t) };
  const seen = new Set();
  for (const e of Array.isArray(d.ex) ? d.ex : []) if (e && zahl(e.t) > o.reset && Array.isArray(e.ans) && VERBAND[e.v] && !seen.has(e.t)) {
    const ans = e.ans.filter(a => Array.isArray(a) && F[a[0]] && (a[1] === -1 || gueltig(a[0], a[1]))); if (!ans.length) continue;
    seen.add(e.t); o.ex.push({ t: e.t, v: e.v, dauer: zahl(e.dauer), ans });
  }
  o.ex.sort((a, b) => b.t - a.t); o.ex.length = Math.min(o.ex.length, 25);
  if (VERBAND[d.verband]) { o.verband = d.verband; o.vt = zahl(d.vt); }
  if (/^(\d{4}-\d\d-\d\d)?$/.test(d.kurs || '')) { o.kurs = d.kurs || ''; o.kt = zahl(d.kt); }
  return o;
}
function vereinen(a, b) {
  const o = { ...a, reset: Math.max(a.reset, b.reset), q: { ...a.q }, m: { ...a.m }, s: { ...a.s }, r: { ...a.r }, tage: { ...a.tage }, ex: [...a.ex, ...b.ex] };
  for (const f of ['q', 'm', 's', 'r', 'tage']) for (const [id, v] of Object.entries(b[f])) if (!o[f][id] || v.t > o[f][id].t) o[f][id] = v;
  for (const f of ['hs', 'tg']) o[f] = [a[f], b[f]].filter(h => h.t > o.reset).sort((x, y) => y.n - x.n)[0] || leer()[f];
  if (b.tab.t > a.tab.t) o.tab = b.tab;
  if (b.vt > a.vt) { o.verband = b.verband; o.vt = b.vt; }
  if (b.kt > a.kt) { o.kurs = b.kurs; o.kt = b.kt; }
  return sauber(o);
}
const kartenOk = l => Array.isArray(l) && l.length && l.every(c => c && F[c.id] && Array.isArray(c.ord) && [...c.ord].sort().join() === '0,1,2,3' && (c.a === null || gueltig(c.id, c.a)) && (!c.w || !c.w.length || F[c.id].nr > 1 && gueltig(c.id, c.w)));
function sauberL(l) {
  const o = { sess: null, ex: null };
  if (l?.sess && kartenOk(l.sess.items) && l.sess.items[l.sess.i]) o.sess = l.sess;
  if (l?.ex && kartenOk(l.ex.items) && l.ex.items[l.ex.i] && VERBAND[l.ex.v]) o.ex = { ...l.ex, ms: zahl(l.ex.ms) };
  return o;
}
const lies = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const schreib = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ohne Speicher läuft die App weiter */ } };
let D = sauber(lies('tauch-stand')), L = sauberL(lies('tauch-lauf'));
const sichereL = () => schreib('tauch-lauf', L);
const sichere = () => { schreib('tauch-stand', D); wolke.bald(); };

const wolke = {
  ref: null, zeit: 0, laeuft: false, nochmal: false, status: 'lokal',
  async start() {
    try {
      const [db, user] = await Promise.all([window.claude?.use('db'), window.claude?.use('user')]);
      const id = db && user ? await user.id() : null; if (!id) return;
      this.ref = db.doc(`data/users/${id}/stand`); await this.abgleich();
    } catch { this.status = 'lokal'; }
  },
  bald() { if (!this.ref) return; clearTimeout(this.zeit); this.zeit = setTimeout(() => this.abgleich(), 1500); },
  async abgleich() {
    if (!this.ref) return; if (this.laeuft) { this.nochmal = true; return; }
    this.laeuft = true; clearTimeout(this.zeit);
    try {
      const snap = await this.ref.get();
      if (snap.metadata?.fromCache && !snap.exists) throw new Error('offline');
      let fern = null; if (snap.exists) { try { fern = JSON.parse(snap.data().json); } catch { fern = null; } }
      const fernText = fern ? JSON.stringify(sortiert(sauber(fern))) : '';
      const vorher = JSON.stringify(sortiert(D)); D = vereinen(D, sauber(fern));
      const jetzt = JSON.stringify(sortiert(D)); schreib('tauch-stand', D);
      if (jetzt !== fernText) await this.ref.set({ json: jetzt });
      const war = this.status; this.status = 'konto';
      if ((jetzt !== vorher || war !== 'konto') && RUHIG.includes(ansicht.name) && !dlg.open && !/INPUT|SELECT/.test(document.activeElement?.tagName)) zeichne(true);
    } catch { this.status = 'lokal'; }
    this.laeuft = false; if (this.nochmal) { this.nochmal = false; this.bald(); }
  }
};
const RUHIG = ['start', 'lernen', 'kapitel', 'pruefung', 'kurs'];
const sortiert = x => Array.isArray(x) ? x.map(sortiert) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map(k => [k, sortiert(x[k])])) : x;
const jetzt = () => Math.max(Date.now(), D.reset + 1);

/* ---------- Lernlogik ---------- */
const ZIEL = 20, TIERZIEL = .5;
const tagKey = (zurueck = 0) => { const d = new Date(); d.setDate(d.getDate() - zurueck); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const heute = () => D.tage[tagKey()]?.n || 0;
function tageSerie() { let n = 0, i = heute() ? 0 : 1; while (D.tage[tagKey(i)]?.n) { n++; i++; } return n; }
// Ein Tier ist frei, sobald jede Frage des Themas im Schnitt einmal richtig war. Es bleibt danach für immer.
const frei = () => KAPITEL.filter(k => D.r[k.id]?.on);
function neueTiere() { const neu = KAPITEL.filter(k => !D.r[k.id]?.on && anteil(kapFragen(k.id)) >= TIERZIEL - 1e-9); neu.forEach(k => D.r[k.id] = { on: true, t: jetzt() }); return neu.map(k => k.id); }

/* ---------- Töne und Blasen ---------- */
let tonAn = lies('tauch-ton') !== false, audio = null;
const KLANG = { gut: [[660, 0], [880, .09]], serie: [[660, 0], [880, .08], [1175, .16]], falsch: [[220, 0], [175, .12]], fanfare: [[523, 0], [659, .12], [784, .24], [1047, .38]] };
function ton(name) {
  try { navigator.vibrate?.(name === 'falsch' ? [30, 40, 30] : 18); } catch { /* nicht überall erlaubt */ }
  if (!tonAn) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)(); if (audio.state === 'suspended') audio.resume().catch(() => {});
    for (const [hz, ab] of KLANG[name]) { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + ab; o.type = name === 'falsch' ? 'triangle' : 'sine'; o.frequency.setValueAtTime(hz * .82, t); o.frequency.exponentialRampToValueAtTime(hz, t + .05); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.13, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .26); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .28); }
  } catch { audio = null; }
}
function blubb(x, y, n) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const w = document.createElement('div'); w.className = 'blubb'; w.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < n; i++) { const b = document.createElement('i'), g = 8 + Math.random() * 20; b.style.cssText = `left:${x + (Math.random() - .5) * (n > 20 ? innerWidth : 160)}px;top:${y + (Math.random() - .5) * 30}px;width:${g}px;height:${g}px;--dx:${(Math.random() - .5) * 90}px;--dy:${-140 - Math.random() * (n > 20 ? innerHeight * .8 : 200)}px;animation-delay:${Math.random() * (n > 20 ? .7 : .12)}s`; w.append(b); }
  document.body.append(w); setTimeout(() => w.remove(), 2600);
}

const box = id => D.q[id]?.b ?? -1;
const istFehler = id => !!D.q[id] && D.q[id].w > 0 && D.q[id].b < 2;
const fehler = () => Object.keys(F).filter(id => aktiv(F[id]) && istFehler(id));
const gemerkt = () => Object.keys(F).filter(id => aktiv(F[id]) && D.m[id]?.on);
const anteil = l => l.length ? l.reduce((s, f) => s + Math.min(2, Math.max(0, box(f.id))), 0) / (2 * l.length) : 0;
const kapFragen = k => Object.values(F).filter(f => f.kap === k && aktiv(f));
const RANG = [[0, 'Landratte'], [.5, 'Schnorchler'], [4, 'Flachwassertaucher'], [8, 'Riffkenner'], [12, 'Tiefenentspannt'], [16, 'Fast Open Water Diver'], [17.95, 'Prüfungsreif']];
const rang = () => { const m = 18 * anteil(pruef()); return RANG.filter(r => m >= r[0]).pop()[1]; };
function merke(id, ok) { const v = D.q[id] || { b: 0, n: 0, w: 0 }; D.q[id] = { b: ok ? Math.min(3, v.b + 1) : 0, n: v.n + 1, w: v.w + (ok ? 0 : 1), t: jetzt() }; const h = tagKey(); D.tage[h] = { n: (D.tage[h]?.n || 0) + 1, t: jetzt() }; }
// Reihenfolge: falsch beantwortet, neu, einmal richtig, sicher (am längsten nicht gesehene zuerst)
function auswahl(ids, n) {
  const rang = id => istFehler(id) ? 0 : box(id) < 0 ? 1 : 1 + Math.max(1, box(id));
  return mischen(ids).sort((a, b) => rang(a) - rang(b) || (rang(a) > 2 ? D.q[a].t - D.q[b].t : 0)).slice(0, n);
}
function pruefungsfragen(n) {
  const ks = KAPITEL.filter(k => k.pruefung).map(k => ({ k, soll: k.pruefung * n / 50 }));
  ks.forEach(x => x.n = Math.floor(x.soll + 1e-9)); let rest = n - ks.reduce((s, x) => s + x.n, 0);
  for (const x of [...ks].sort((a, b) => (b.soll - b.n) - (a.soll - a.n))) if (rest-- > 0) x.n++;
  return mischen(ks.flatMap(x => mischen(kapFragen(x.k.id)).slice(0, x.n).map(f => f.id)));
}
const noetig = (n, v) => Math.ceil(n * VERBAND[v] - 1e-9);
const wertung = e => { const r = e.ans.filter(a => stimmt(...a)).length; return { r, n: e.ans.length, soll: noetig(e.ans.length, e.v), ok: r >= noetig(e.ans.length, e.v) }; };
const uhr = ms => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600); return (h ? h + ':' : '') + String(Math.floor(s / 60) % 60).padStart(h ? 2 : 1, '0') + ':' + String(s % 60).padStart(2, '0'); };
const komma = (x, n = 1) => x.toFixed(n).replace('.', ',');
const mz = (n, e, m) => `${n} ${n === 1 ? e : m}`;
const datum = t => new Date(t).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' });
function tageBis() { if (!D.kurs) return null; const [j, m, t] = D.kurs.split('-').map(Number), h = new Date(); return Math.round((Date.UTC(j, m - 1, t) - Date.UTC(h.getFullYear(), h.getMonth(), h.getDate())) / 864e5); }

/* ---------- Ansichten ---------- */
const V = tafel();
const kopf = (t, p, zurueck) => `<header class="kopfband"><div class="w">${zurueck ? `<a class="zurueck" href="#${zurueck[0]}">‹ ${zurueck[1]}</a>` : ''}<h1 tabindex="-1">${t}</h1><p>${p}</p></div></header>`;
const balken = l => { const s = l.filter(f => box(f.id) >= 2).length, h = l.filter(f => box(f.id) === 1).length; return `<div class="balken" aria-hidden="true"><i style="width:${100 * s / l.length}%"></i><i class="halb" style="width:${100 * h / l.length}%"></i></div>`; };

V.start = () => {
  const a = anteil(pruef()), m = 18 * a, top = x => 34 + 5 + x / 18 * 43, t = tageBis(), sicher = pruef().filter(f => box(f.id) >= 2).length;
  const best = D.ex.filter(e => e.ans.length === 50).slice(0, 3), ok = best.filter(e => wertung(e).ok).length, fe = fehler().length;
  const offen = pruef().filter(f => box(f.id) < 0).length;
  const rat = L.ex ? 'Du hast eine angefangene Prüfung.' : t !== null && t > 0 && offen ? `Noch ${mz(t, 'Tag', 'Tage')} bis zum Kurs. Mit ${mz(Math.ceil(offen / t), 'neuen Frage', 'neuen Fragen')} am Tag hast du alles einmal gesehen.` : ok >= 2 ? 'Du hast mehrere volle Prüfungen bestanden. Du bist gut vorbereitet.' : a > .6 ? 'Das meiste sitzt. Zeit für eine volle Prüfung.' : a ? 'Je mehr Fragen sitzen, desto tiefer tauchst du. Bei 18 m sitzt alles.' : 'Jede Frage, die sitzt, bringt dich tiefer. Bei 18 m bist du bereit für die Prüfung.';
  return `<section class="szene">${BILD.himmel}<div class="meer"></div>${BILD.fische}${BILD.riff}${frei().map(k => `<button class="gast g-${k.id}" data-do="tier" data-k="${k.id}" aria-label="${BILD.tierName(k.id)} antippen">${BILD.tier(k.id)}</button>`).join('')}
    <div class="w titel"><h1 tabindex="-1">Tauchschein<br>Koh Tao</h1></div>
    <div class="skala" aria-hidden="true">${[0, 6, 12, 18].map(x => `<span style="top:${top(x)}%">${x} m</span>`).join('')}</div>
    <div class="boje" data-top="${top(m)}" style="top:${top(tiefeAlt)}%"><button class="salto" data-do="salto" aria-label="Taucher antippen">${BILD.taucher}</button><div class="blasen" aria-hidden="true"><i></i><i></i><i></i></div><span class="tiefe zahl">${komma(m)} m tief</span></div><div class="sprech" id="sprech" role="status"></div></section>
  <section class="start"><div class="w"><h2>${rang()}</h2><p>${rat}</p><div class="reihe">
    ${L.ex ? '<button class="k gelb" data-do="ex-weiter">Prüfung fortsetzen</button>' : L.sess ? '<button class="k gelb" data-do="sess-weiter">Übung fortsetzen</button>' : '<button class="k gelb" data-do="ueben" data-n="10">10 Fragen üben</button>'}
    ${fe ? `<button class="k" data-do="fehler">${mz(fe, 'Fehler', 'Fehler')} üben</button>` : ''}<a class="k" style="text-decoration:none" href="#pruefung">Prüfung simulieren</a></div></div></section>
  <div class="w"><a class="ziel" href="#lernen"><span><b>${heute() >= ZIEL ? 'Tagesziel geschafft' : `Heute ${heute()} von ${ZIEL} Fragen`}</b>${tageSerie() > 1 ? `${tageSerie()} Tage in Folge` : tageSerie() ? 'Komm morgen wieder und starte eine Serie' : 'Beantworte die erste Frage des Tages'}</span><div class="balken" aria-hidden="true"><i style="width:${Math.min(100, 100 * heute() / ZIEL)}%"></i></div></a>
  <div class="spiele"><button class="blitzkarte tgkarte" data-do="tg"><span><b>Tauchgang</b>Tauch auf 18 m und komm mit genug Luft zurück${D.tg.n ? `. Rekord: ${D.tg.n} bar übrig` : ''}</span><strong>Abtauchen</strong></button>
  <button class="blitzkarte" data-do="blitz"><span><b>Blitzrunde</b>60 Sekunden lang Karten wischen${D.hs.n ? `. Rekord: ${D.hs.n}` : ''}</span><strong>Los</strong></button></div><div class="werte"><div><b>${sicher}</b>von ${pruef().length} Fragen sitzen</div><div><b>${offen}</b>noch nicht gesehen</div><div><b>${D.ex.length ? wertung(D.ex[0]).r + '/' + wertung(D.ex[0]).n : '–'}</b>letzte Prüfung</div></div>
  <section class="abschnitt"><h2>Weiter mit</h2><ul class="liste">${[...KAPITEL].filter(k => k.pruefung).sort((x, y) => anteil(kapFragen(x.id)) - anteil(kapFragen(y.id))).slice(0, 3).map(kapZeile).join('')}</ul></section></div>`;
};
let tiefeAlt = 0;
const kapZeile = k => { const l = kapFragen(k.id); return `<li><a class="zeile" href="#kapitel-${k.id}"><b>${k.name}</b><strong class="proz zahl">${Math.round(100 * anteil(l))} %</strong><span>${k.kurz}</span>${balken(l)}</a></li>`; };

V.lernen = () => {
  const fe = fehler().length, ge = gemerkt().length;
  return kopf('Lernen', `${Object.values(F).filter(aktiv).length} Fragen mit Erklärung. Was du falsch hast, kommt öfter dran.`) + `<div class="w">
  <div class="reihe"><button class="k haupt" data-do="ueben" data-n="20">20 gemischte Fragen</button><button class="k" data-do="fehler" ${fe ? '' : 'disabled'}>Fehler (${fe})</button><button class="k" data-do="gemerkt" ${ge ? '' : 'disabled'}>Gemerkte (${ge})</button><button class="k" data-do="tg">Tauchgang</button><button class="k" data-do="blitz">Blitzrunde</button></div>
  <section class="abschnitt"><h2>Dein Riff</h2><p>Zu jedem Thema gehört ein Tier. Beantworte alle Fragen des Themas einmal richtig, dann zieht es bei dir ein. ${frei().length} von ${KAPITEL.length} sind da.</p><ul class="tiere">${KAPITEL.map(k => { const da = !!D.r[k.id]?.on; return `<li><a href="#kapitel-${k.id}" class="${da ? 'da' : ''}">${BILD.tier(k.id)}<b>${da ? BILD.tierName(k.id) : '?'}</b><span>${k.name.replace('Extra: ', '')}</span></a></li>`; }).join('')}</ul></section>
  <section class="abschnitt"><h2>Themen</h2><p>Dunkler Balken: sitzt, zweimal richtig. Gelb: einmal richtig.</p><ul class="liste zwei">${KAPITEL.map(kapZeile).join('')}</ul></section></div>`;
};

V.kapitel = id => {
  const k = KAP[id], l = kapFragen(id);
  return kopf(k.name, `${l.length} Fragen${k.pruefung ? `, ${k.pruefung} davon in jeder simulierten Prüfung` : ', nicht Teil der Prüfung'}`, ['lernen', 'Alle Themen']) + `<div class="w schmal">
  <section class="abschnitt"><h2>Das musst du wissen</h2><ul class="punkte">${k.lektion.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('')}</ul></section>
  ${balken(l)}<div class="reihe"><button class="k haupt" data-do="ueben" data-kap="${id}" data-n="10">10 Fragen üben</button><button class="k" data-do="ueben" data-kap="${id}" data-n="99">Alle ${l.length}</button></div></div>`;
};

/* Üben */
function starteUebung(ids, titel, kap = '') { if (!ids.length) return; L.sess = { rang: rang(), titel, kap, items: ids.map(karte), i: 0, n: ids.length, start: ids }; sichereL(); gehe('ueben'); }
const quizkopf = (mitte, id, i, n) => `<div class="quizkopf"><div class="w schmal"><div class="oben"><button class="rund" data-do="schliessen" aria-label="Schließen">${IC.x}</button><span class="zahl">${mitte}</span><button class="rund" data-do="merken" data-id="${id}" aria-pressed="${!!D.m[id]?.on}" aria-label="Frage merken">${IC.stern}</button></div><div class="balken" aria-hidden="true"><i style="width:${100 * i / n}%"></i></div></div></div>`;
const gewaehlt = (c, a) => Array.isArray(c.a ?? c.w) ? (c.a ?? c.w).includes(a) : c.a === a;
const umschalten = (l, a) => { l = l || []; return (l.includes(a) ? l.filter(x => x !== a) : [...l, a]).sort(); };
const zeigeWahl = c => $$('.antwort').forEach((x, p) => { const an = gewaehlt(c, c.ord[p]); x.classList.toggle('gewaehlt', an); x.setAttribute('aria-pressed', an); });
// Üben und Tauchgang: bei Mehrfachfragen erst auswählen, dann prüfen
function auswaehlen(c, p) { c.w = umschalten(c.w, c.ord[p]); zeigeWahl(c); const w = $('#weiter'); w.disabled = !c.w.length; w.textContent = c.w.length ? 'Prüfen' : 'Antworten wählen'; }
const knopfText = c => F[c.id].nr === 1 ? ['Antwort wählen', 'disabled'] : c.w?.length ? ['Prüfen', ''] : ['Antworten wählen', 'disabled'];
const frageHtml = (f, c, sofort) => `${sofort ? `<p class="leise klein">${KAP[f.kap].name}</p>` : ''}<h2 tabindex="-1">${f.frage}</h2>${f.nr > 1 ? '<p class="mehrere">Mehrere Antworten sind richtig</p>' : ''}${f.bild ? `<div class="bildfeld">${BILD.zeichen(f.bild)}</div>` : ''}
  <div class="antworten${f.nr > 1 ? ' viele' : ''}" role="group" aria-label="${f.nr > 1 ? 'Antworten, mehrere richtig' : 'Antworten'}">${c.ord.map((a, p) => `<button class="antwort${gewaehlt(c, a) ? ' gewaehlt' : ''}" data-do="antwort" data-p="${p}" ${sofort && f.nr === 1 ? '' : `aria-pressed="${gewaehlt(c, a)}"`}><em aria-hidden="true">${'ABCD'[p]}</em><span>${f.antw[a]}</span><s></s></button>`).join('')}</div>`;
V.ueben = () => {
  const s = L.sess; if (!s) return V.lernen();
  if (s.fertig) return V.sessEnde();
  const c = s.items[s.i], f = F[c.id];
  return quizkopf((c.wdh ? 'Noch einmal' : `Frage ${s.i + 1} von ${s.items.length}`) + `<b id="serie" class="serie" ${s.serie >= 3 ? '' : 'hidden'}>${s.serie || 0} in Folge</b>`, c.id, s.i, s.items.length) + `<div class="w schmal frage">${frageHtml(f, c, true)}<div id="erkl"></div></div>
  <div class="fuss"><div class="w schmal"><button class="k haupt" id="weiter" data-do="weiter" ${knopfText(c)[1]}>${knopfText(c)[0]}</button></div></div>`;
};
const LOB = ['Richtig', 'Genau', 'Sitzt', 'Stimmt', 'Sauber'];
function zeigeLoesung(ansage) {
  const s = L.sess; loesungAnzeigen(s.items[s.i], s.serie || 0, ansage);
  $('.quizkopf .balken i').style.width = 100 * (s.i + 1) / s.items.length + '%';
  $('#weiter').textContent = s.i + 1 < s.items.length ? 'Weiter' : 'Ergebnis ansehen';
}
function loesungAnzeigen(c, serie, ansage) {
  const f = F[c.id], ok = stimmt(c.id, c.a), viele = f.nr > 1, fast = viele && !ok && c.a.every(x => x < f.nr);
  $$('.antwort').forEach((b, p) => { const a = c.ord[p]; b.disabled = true; b.classList.remove('gewaehlt'); if (a < f.nr) { const da = gewaehlt(c, a); b.classList.add('richtig'); if (viele && !da) b.classList.add('fehlt'); $('s', b).textContent = viele && !da ? 'fehlte' : '✓'; } else if (gewaehlt(c, a)) { b.classList.add('falsch'); $('s', b).textContent = '✕'; } else b.classList.add('blass'); });
  $('#erkl').innerHTML = `<div class="erkl${ok ? '' : ' f'}"><h3>${ok ? LOB[serie % LOB.length] : fast ? 'Fast, da fehlte noch etwas' : 'Leider falsch'}</h3>${ok ? '' : `<p>Richtig ${viele ? 'sind' : 'ist'}: <strong>${loesung(f)}</strong></p>`}<p>${f.erkl}</p></div>`;
  const w = $('#weiter'); w.disabled = false;
  if (ansage) {
    const sr = $('#serie'); if (sr) { sr.hidden = serie < 3; sr.textContent = `${serie} in Folge`; }
    ton(ok ? serie >= 3 ? 'serie' : 'gut' : 'falsch'); if (ok) { const r = $('.antwort.richtig').getBoundingClientRect(); blubb(r.left + r.width / 2, r.top + r.height / 2, serie >= 3 ? 16 : 9); }
    $('#ansage').textContent = (ok ? 'Richtig. ' : `Falsch. Richtig: ${loesung(f)}. `) + f.erkl; w.focus({ preventScroll: true });
    const r = $('#erkl').getBoundingClientRect(), unten = innerHeight - 84; if (r.bottom > unten) scrollBy({ top: Math.min(r.bottom - unten, r.top - $('.quizkopf,.tgkopf').offsetHeight - 10), behavior: ruhe() });
  }
}
const ruhe = () => matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth';
V.sessEnde = () => {
  const s = L.sess, erst = s.items.filter(c => !c.wdh), r = erst.filter(c => stimmt(c.id, c.a)).length, f = erst.filter(c => !stimmt(c.id, c.a));
  return `<header class="ergebnis ${r / erst.length >= .75 ? 'gut' : ''}"><div class="w"><h1 tabindex="-1">${r === erst.length ? 'Alles richtig!' : r / erst.length >= .75 ? 'Stark gemacht' : 'Dranbleiben'}</h1><div class="gross">${r}/${erst.length}</div><p>${f.length ? `${mz(f.length, 'Frage kommt', 'Fragen kommen')} bald wieder dran, bis sie sitzen.` : 'Beim ersten Versuch richtig. Der Taucher ist wieder etwas tiefer.'}</p></div></header>
  <div class="w schmal">${typeof s.rang === 'string' && RANG.findIndex(r => r[1] === s.rang) < RANG.findIndex(r => r[1] === rang()) ? `<div class="fund">${BILD.taucher}<div><b>Neuer Rang: ${rang()}</b>Du bist jetzt ${komma(18 * anteil(pruef()))} m tief.</div></div>` : ''}${(s.neu || []).filter(k => KAP[k]).map(k => `<div class="fund">${BILD.tier(k)}<div><b>Neu in deinem Riff: ${BILD.tierName(k)}</b>Du hast das Thema „${KAP[k].name}“ geschafft.</div></div>`).join('')}<div class="reihe"><button class="k haupt" data-do="nochmal">Weiter üben</button><button class="k" data-do="sess-zu">Fertig</button></div>${f.length ? `<section class="abschnitt"><h2>Noch einmal ansehen</h2>${f.map(c => rueck(c.id, c.a)).join('')}</section>` : ''}</div>`;
};
const rueck = (id, a) => { const f = F[id], ok = stimmt(id, a); return `<details><summary><span class="${ok ? 'j' : 'n'}" aria-label="${ok ? 'richtig' : 'falsch'}">${ok ? '✓' : '✕'}</span><span>${f.frage}</span></summary><div class="innen">${f.bild ? `<div class="bildfeld" style="margin:0">${BILD.zeichen(f.bild)}</div>` : ''}${ok ? '' : `<p><span class="n">Deine Antwort:</span> ${a === -1 ? 'keine' : [].concat(a).map(x => f.antw[x]).join('; ')}</p>`}<p><span class="j">Richtig:</span> ${loesung(f)}</p><p>${f.erkl}</p></div></details>`; };

/* Prüfung */
V.pruefung = () => {
  const v = D.verband, p = Math.round(VERBAND[v] * 100);
  return kopf('Prüfung', 'So wie im Kurs: 50 Fragen, bei manchen sind mehrere Antworten richtig. Auflösung erst am Ende.') + `<div class="w schmal">
  <section class="abschnitt"><h2>Dein Verband</h2><p>Die Tauchschule sagt dir, ob du nach PADI oder SSI lernst. Beide Scheine gelten weltweit.</p>
  <div class="chips" role="group" aria-label="Verband">${Object.keys(VERBAND).map(x => `<button data-do="verband" data-v="${x}" aria-pressed="${x === v}">${x}, ab ${VERBAND[x] * 100} %</button>`).join('')}</div>
  <h3 style="margin-top:22px">Arbeitet deine Schule mit Tauchtabelle?</h3><p class="leise klein" style="margin-top:4px">Viele Schulen unterrichten nur noch mit Tauchcomputer. Frag nach. Bei Ja kommen ${TABELLE.length} Tabellenfragen dazu.</p>
  <div class="chips" role="group" aria-label="Tauchtabelle"><button data-do="tabelle" data-w="0" aria-pressed="${!D.tab.on}">Nein, nur Computer</button><button data-do="tabelle" data-w="1" aria-pressed="${D.tab.on}">Ja, mit Tabelle</button></div></section>
  <div class="reihe">${L.ex ? `<button class="k gelb voll" data-do="ex-weiter">Prüfung fortsetzen (${L.ex.items.filter(c => c.a !== null).length} von ${L.ex.items.length} beantwortet)</button>` : ''}<button class="k ${L.ex ? '' : 'haupt'}" data-do="ex-neu" data-n="50">Volle Prüfung, 50 Fragen</button><button class="k" data-do="ex-neu" data-n="20">Kurztest, 20 Fragen</button></div>
  <p class="leise klein" style="margin-top:12px">Bestanden mit ${noetig(50, v)} von 50 richtigen Antworten (${p} %).</p>
  <section class="abschnitt"><h2>So läuft es in echt</h2><ul class="punkte">
  <li><b>Meist am zweiten Kurstag</b>Vorher machst du die Theorie-Kapitel in der App deines Verbands, oft schon zu Hause.</li>
  <li><b>50 Multiple-Choice-Fragen</b>In der Regel auf Papier oder in der App und ohne festes Zeitlimit. Die Uhr läuft hier nur zur Orientierung mit.</li>
  <li><b>Manchmal mehrere richtige Antworten</b>Dann steht es über den Antworten. In der App zählt die Frage nur, wenn du alle richtigen und keine falsche gewählt hast.</li>
  <li><b>75 % bei PADI, meist 80 % bei SSI</b>Falsche Antworten geht dein Tauchlehrer mit dir durch. Reicht es nicht, darfst du wiederholen.</li>
  <li><b>Sprache</b>Frag bei der Buchung nach deutscher Prüfung oder deutschem Tauchlehrer. Für Englisch gibt es unter „Wissen“ die Fachbegriffe.</li></ul></section>
  ${D.ex.length ? `<section class="abschnitt"><h2>Deine Prüfungen</h2><ul class="liste">${D.ex.map(e => { const w = wertung(e); return `<li><a class="zeile" href="#ergebnis-${e.t}"><b>${w.ok ? 'Bestanden' : 'Nicht bestanden'}</b><strong class="proz ${w.ok ? 'j' : 'n'} zahl">${w.r}/${w.n}</strong><span>${datum(e.t)}, ${e.v}, ${uhr(e.dauer)}</span></a></li>`; }).join('')}</ul></section>` : ''}
  <p class="leise klein" style="margin-top:20px">Die Fragen sind eigens für diese App geschrieben und decken den üblichen Stoff ab. Es sind nicht die Originalfragen von PADI oder SSI.</p></div>`;
};
V.test = () => {
  const e = L.ex; if (!e) return V.pruefung();
  const c = e.items[e.i], n = e.items.length, letzte = e.i === n - 1;
  return quizkopf(`${e.i + 1} von ${n} · <span id="uhr">${uhr(e.ms)}</span>`, c.id, e.items.filter(x => x.a !== null).length, n).replace('data-do="merken"', `data-do="ex-mark"`).replace(/aria-pressed="\w+" aria-label="Frage merken"/, `aria-pressed="${!!c.mark}" aria-label="Für später markieren"`) + `<div class="w schmal frage">${frageHtml(F[c.id], c, false)}</div>
  <div class="fuss"><div class="w schmal"><button class="k eng" data-do="ex-zu" ${e.i ? '' : 'disabled'} aria-label="Vorige Frage">‹</button><button class="k" data-do="ex-raster">Übersicht</button><button class="k haupt" data-do="${letzte ? 'ex-abgabe' : 'ex-vor'}" id="weiter">${letzte ? 'Abgeben' : 'Weiter'}</button></div></div>`;
};
V.ergebnis = t => {
  const e = D.ex.find(x => x.t === +t); if (!e) return V.pruefung();
  const w = wertung(e), je = KAPITEL.map(k => [k, e.ans.filter(a => F[a[0]].kap === k.id)]).filter(x => x[1].length), falsch = e.ans.filter(a => !stimmt(...a));
  return `<header class="ergebnis ${w.ok ? 'gut' : ''}"><div class="w"><h1 tabindex="-1">${w.ok ? 'Bestanden!' : 'Noch nicht bestanden'}</h1><div class="gross">${w.r}/${w.n}</div><p>${Math.round(100 * w.r / w.n)} % richtig, nötig sind ${w.soll} Antworten bei ${e.v}. Dauer ${uhr(e.dauer)}.${w.ok ? '' : ` Dir ${w.soll - w.r === 1 ? 'fehlt 1 Antwort' : `fehlen ${w.soll - w.r} Antworten`}.`}</p></div></header>
  <div class="w schmal"><div class="reihe">${falsch.length ? `<button class="k haupt" data-do="ex-fehler" data-t="${e.t}">${falsch.length === 1 ? 'Diesen Fehler' : `Diese ${falsch.length} Fehler`} üben</button>` : ''}<a class="k" style="text-decoration:none" href="#pruefung">Zur Prüfungsseite</a></div>
  <section class="abschnitt"><h2>Nach Themen</h2><ul class="themen">${je.map(([k, l]) => { const r = l.filter(a => stimmt(...a)).length; return `<li><span>${k.name}</span><strong class="zahl">${r}/${l.length}</strong><div class="balken" aria-hidden="true"><i style="width:${100 * r / l.length}%"></i></div></li>`; }).join('')}</ul></section>
  <section class="abschnitt"><h2>Alle Antworten</h2><div class="chips" role="group" aria-label="Filter"><button data-do="filter" data-f="falsch" aria-pressed="${falsch.length > 0}" ${falsch.length ? '' : 'disabled'}>Falsche (${falsch.length})</button><button data-do="filter" data-f="alle" aria-pressed="${!falsch.length}">Alle (${w.n})</button></div><div id="rueck">${(falsch.length ? falsch : e.ans).map(a => rueck(...a)).join('')}</div></section></div>`;
};
function abgeben() {
  const e = L.ex; if (!e) return; const t = jetzt();
  e.items.forEach(c => merke(c.id, stimmt(c.id, c.a)));
  D.ex.unshift({ t, v: e.v, dauer: Math.round(e.ms), ans: e.items.map(c => [c.id, c.a ?? -1]) }); D.ex.length = Math.min(D.ex.length, 25);
  neueTiere(); L.ex = null; sichereL(); sichere(); gehe('ergebnis-' + t, true);
  if (wertung(D.ex[0]).ok) { ton('fanfare'); blubb(innerWidth / 2, innerHeight * .8, 44); }
}

/* Blitzrunde: Spiel gegen die Zeit, zählt nicht für den Lernstand */
let B = null, btakt = 0;
function blitzFrage() { const f = F[B.rest.pop() || (B.rest = mischen(pruef().filter(x => x.nr === 1).map(x => x.id))).pop()]; B.f = f; B.stimmt = Math.random() < .5; B.zeig = B.stimmt ? 0 : 1 + Math.floor(Math.random() * 3); B.offen = true; }
function blitzStart() { B = { rest: mischen(pruef().filter(f => f.nr === 1).map(f => f.id)), ms: 60000, punkte: 0, serie: 0, n: 0, ende: false }; blitzFrage(); if (ansicht.name === 'blitz') zeichne(); else gehe('blitz'); }
V.blitz = () => {
  if (!B) return V.start();
  if (B.ende) return `<header class="ergebnis gut"><div class="w"><h1 tabindex="-1">${B.rekord ? 'Neuer Rekord!' : 'Zeit ist um'}</h1><div class="gross">${B.punkte}</div><p>${B.punkte === 1 ? 'Punkt' : 'Punkte'} aus ${mz(B.n, 'Antwort', 'Antworten')}. Dein Rekord: ${D.hs.n}.</p></div></header><div class="w schmal"><div class="reihe"><button class="k haupt" data-do="blitz">Noch eine Runde</button><a class="k" style="text-decoration:none" href="#start">Fertig</a></div></div>`;
  return `<div class="quizkopf"><div class="w schmal"><div class="oben"><button class="rund" data-do="blitz-zu" aria-label="Schließen">${IC.x}</button><span class="zahl"><span id="bz">${Math.ceil(B.ms / 1000)}</span> s</span><b class="punkte-z zahl">${mz(B.punkte, 'Punkt', 'Punkte')}</b></div><div class="balken" aria-hidden="true"><i id="bb" style="width:${B.ms / 600}%"></i></div></div></div>
  <div class="w schmal frage"><div class="wisch" id="wisch"><span class="stempel nein">Stimmt nicht</span><span class="stempel ja">Stimmt</span><h2 tabindex="-1">${B.f.frage}</h2>${B.f.bild ? `<div class="bildfeld klein-b">${BILD.zeichen(B.f.bild)}</div>` : ''}<div class="aussage"><span>Antwort:</span><b>${B.f.antw[B.zeig]}</b></div></div><p class="leise klein wischtipp">Nach rechts wischen: stimmt. Nach links: stimmt nicht.</p><div id="berkl"></div></div>
  <div class="fuss"><div class="w schmal" id="bk"><button class="k n-k" data-do="b-antwort" data-w="0">Stimmt nicht</button><button class="k j-k" data-do="b-antwort" data-w="1">Stimmt</button></div></div>`;
};
let bletzt = 0, sprechZeit = 0;
function blitzTick() { const n = Date.now(); if (B && B.offen && !document.hidden) { B.ms -= Math.min(1000, Math.max(0, n - bletzt)); if (B.ms <= 0) { B.ms = 0; B.ende = true; B.rekord = B.punkte > D.hs.n; if (B.rekord) { D.hs = { n: B.punkte, t: jetzt() }; sichere(); blubb(innerWidth / 2, innerHeight * .8, 34); } ton('fanfare'); return zeichne(); } if ($('#bz')) { $('#bz').textContent = Math.ceil(B.ms / 1000); $('#bb').style.width = B.ms / 600 + '%'; } } bletzt = n; }

/* Tauchgang: Spiel mit echten Fragen, zählt für den Lernstand.
   Richtig kostet 10 bar, falsch 35. Runter auf 18 m, hoch auf 5 m, Sicherheitsstopp, Oberfläche. */
let T = null;
const TGM = 34; // Pixel je Meter in der Szene
function tgFrage() { if (!T.rest.length) T.rest = auswahl(pruef().map(f => f.id), 40).reverse(); T.c = karte(T.rest.pop()); }
function tgStart() { T = { rest: auswahl(pruef().map(f => f.id), 40).reverse(), tiefe: 0, alt: 0, luft: 200, phase: 'ab', n: 0, gut: 0, serie: 0, ende: '' }; tgFrage(); if (ansicht.name === 'tauchgang') zeichne(); else gehe('tauchgang'); }
const TGTEXT = { ab: 'Abstieg auf 18 m', auf: 'Aufstieg', stopp: 'Sicherheitsstopp auf 5 m' };
const finimeter = () => `<svg class="fini" viewBox="0 0 100 100" role="img" aria-label="${T.luft} bar"><circle cx="50" cy="50" r="46" fill="#06303a" stroke="#fff" stroke-width="4"/><path d="M22.300 77.700A39 39 0 0 1 12.900 38" fill="none" stroke="#ff5a3c" stroke-width="9"/><path d="M12.900 38A39 39 0 1 1 77.700 77.700" fill="none" stroke="#e3f6f3" stroke-width="5"/><g class="nadel" style="transform:rotate(${T.luft / 200 * 270 - 135}deg)"><path d="M50 56V18" stroke="#ffd21f" stroke-width="5" stroke-linecap="round"/></g><circle cx="50" cy="50" r="6" fill="#ffd21f"/><text x="50" y="82" text-anchor="middle" fill="#fff" font-size="19" font-weight="700">${T.luft}</text></svg>`;
const tgSzene = () => `<div class="tgszene"><div class="tgwelt" style="transform:translateY(${-T.alt * TGM}px)"><div class="tghimmel">${BILD.himmel}</div><div class="tgmeer"></div>${[5, 10, 15, 18].map(x => `<span class="tgm" style="top:${100 + x * TGM}px">${x} m</span>`).join('')}${[['planung', 74, 3], ['notfall', 8, 5], ['koerper', 78, 8], ['umwelt', 3, 10], ['kohtao', 72, 13], ['physik', 9, 15.5]].map(([k, l, t]) => `<div class="tgtier" style="left:${l}%;top:${100 + t * TGM}px">${BILD.tier(k)}</div>`).join('')}<div class="tgriff">${BILD.riff}</div></div><div class="tgtaucher ${T.phase === 'ab' ? '' : 'hoch'}">${BILD.taucher}</div><div class="tghud">${finimeter()}<div><b class="zahl" id="tgt">${komma(T.tiefe)} m</b><span id="tgp">${TGTEXT[T.phase]}</span></div></div></div>`;
V.tauchgang = () => {
  if (!T) return V.start();
  if (T.ende) { const ok = T.ende === 'oben', st = ok ? T.luft >= 90 ? 3 : T.luft >= 50 ? 2 : 1 : 0;
    return `<header class="ergebnis ${ok ? 'gut' : ''}"><div class="w"><h1 tabindex="-1">${!ok ? 'Luft alle' : st === 3 ? 'Perfekter Tauchgang!' : 'Sicher zurück!'}</h1><div class="sterne" role="img" aria-label="${st} von 3 Sternen">${[1, 2, 3].map(i => `<svg viewBox="0 0 24 24" class="${i <= st ? 'an' : ''}"><path d="M12 2.500L15 9L22 9.700L16.700 14.300L18.300 21.200L12 17.600L5.700 21.200L7.300 14.300L2 9.700L9 9Z"/></svg>`).join('')}</div><p>${ok ? `Du bist mit ${T.luft} bar an der Oberfläche. ${st === 1 ? 'Knapp: Unter 50 bar ist deine Reserve angebrochen.' : 'Deine Reserve ist unberührt.'}${T.rekord ? ' Das ist dein neuer Rekord.' : ''}` : `Auf ${komma(T.tiefe)} m war Schluss. Zum Glück hat dir dein Buddy den Oktopus gegeben.`}</p><p>${T.gut} von ${mz(T.n, 'Frage', 'Fragen')} richtig.</p></div></header><div class="w schmal">${(T.neu || []).map(k => `<div class="fund">${BILD.tier(k)}<div><b>Neu in deinem Riff: ${BILD.tierName(k)}</b>${TIERE[k]}</div></div>`).join('')}<div class="reihe"><button class="k haupt" data-do="tg">Noch ein Tauchgang</button><a class="k" style="text-decoration:none" href="#start">Fertig</a></div></div>`; }
  return `<div class="tgkopf"><button class="rund" data-do="tg-zu" aria-label="Schließen">${IC.x}</button>${tgSzene()}</div><div class="w schmal frage">${frageHtml(F[T.c.id], T.c, true)}<div id="erkl"></div></div><div class="fuss"><div class="w schmal"><button class="k haupt" id="weiter" data-do="tg-weiter" ${knopfText(T.c)[1]}>${knopfText(T.c)[0]}</button></div></div>`;
};
function tgAntwort(b) {
  const c = T.c; if (c.a !== null || T.ende) return; if (b && F[c.id].nr > 1) return auswaehlen(c, +b.dataset.p);
  c.a = b ? c.ord[+b.dataset.p] : c.w; const ok = stimmt(c.id, c.a); merke(c.id, ok); T.n++;
  T.serie = ok ? T.serie + 1 : 0; if (ok) T.gut++; T.luft = Math.max(0, T.luft - (ok ? 10 : 35)); T.alt = T.tiefe;
  if (ok) { if (T.phase === 'ab') { T.tiefe = Math.min(18, T.tiefe + (T.serie >= 3 ? 3 : 2)); if (T.tiefe === 18) T.phase = 'auf'; } else if (T.phase === 'auf') { T.tiefe = Math.max(5, T.tiefe - 6.5); if (T.tiefe === 5) T.phase = 'stopp'; } else T.tiefe = 0; }
  const oben = ok && T.tiefe === 0; if (oben) T.ende = 'oben'; else if (T.luft === 0) T.ende = 'leer';
  if (T.ende) { T.neu = neueTiere(); if (oben && T.luft > D.tg.n) { D.tg = { n: T.luft, t: jetzt() }; T.rekord = true; } }
  sichere(); loesungAnzeigen(c, T.serie, true);
  $('.tgwelt').style.transform = `translateY(${-T.tiefe * TGM}px)`; $('#tgt').textContent = komma(T.tiefe) + ' m'; $('#tgp').textContent = T.ende ? '' : TGTEXT[T.phase]; $('.tgtaucher').classList.toggle('hoch', T.phase !== 'ab');
  $('.nadel').style.transform = `rotate(${T.luft / 200 * 270 - 135}deg)`; $('.fini text').textContent = T.luft; $('.fini').setAttribute('aria-label', T.luft + ' bar');
  $('#weiter').textContent = T.ende ? 'Logbuch ansehen' : ok ? 'Weiter' : 'Weiter, 35 bar verbraucht';
}

/* Wissen */
const ZEICHEN = { ok: ['OK', 'Frage und Antwort: Alles gut?'], hoch: ['Aufsteigen', 'Tauchgang beenden, nicht „gut“'], runter: ['Absteigen', 'Tiefer gehen'], stopp: ['Stopp', 'Anhalten und warten'], problem: ['Problem', 'Hand wackelt, dann auf die Ursache zeigen'], ohr: ['Ohr', 'Druckausgleich klappt nicht'], wenigluft: ['Wenig Luft', 'Faust an die Brust'], keineluft: ['Keine Luft', 'Sofort Oktopus geben'], buddy: ['Zusammenbleiben', 'Zum Buddy schwimmen'], okoben: ['OK an der Oberfläche', 'Ganzer Arm, auf Entfernung sichtbar'], hilfe: ['Hilfe', 'Winken heißt Notfall'], flagge: ['Taucherflagge', 'Taucher im Wasser'], alpha: ['Flagge Alpha', 'Schiff hat Taucher unten'] };
let laborT = 10, vonUnten = false, verdeckt = false;
V.wissen = () => kopf('Wissen', 'Druck ausprobieren, Handzeichen lernen, englische Begriffe nachschlagen.') + `<div class="w">
  <section class="abschnitt"><h2>Drucklabor</h2><p>Zieh den Regler und schau, was die Tiefe mit Luft, Verbrauch und Farben macht.</p><div class="labor"><div class="becken" aria-hidden="true"><div class="grenze" style="top:${6 + 18 / 30 * 84}%">18 m, deine Grenze</div><div class="boje">${BILD.taucher}</div><div class="ballon"></div></div>
  <div><label for="tiefe"><b id="tiefe-t" class="zahl"></b></label><input type="range" id="tiefe" min="0" max="30" step="1" value="${laborT}">
  <div class="chips" role="group" aria-label="Ballon" style="margin:4px 0 18px"><button data-do="ballon" data-u="0" aria-pressed="${!vonUnten}">Ballon oben gefüllt</button><button data-do="ballon" data-u="1" aria-pressed="${vonUnten}">Ballon hier unten gefüllt</button></div>
  <div class="messung"><div><b id="l-druck"></b>Druck</div><div><b id="l-vol"></b><span id="l-vol-t"></span></div><div><b id="l-dichte"></b>Dichte der Luft</div><div><b id="l-zeit"></b>reicht eine Flasche, die oben 60 min hält</div></div>
  <div class="farben" id="farben" aria-hidden="true">${[['Rot', 0], ['Orange', 1], ['Gelb', 2], ['Grün', 3], ['Blau', 4]].map(([n]) => `<span><i></i>${n}</span>`).join('')}</div></div></div></section>
  <section class="abschnitt"><h2>Handzeichen und Flaggen</h2><div class="reihe" style="margin-top:12px"><button class="k haupt" data-do="ueben" data-kap="zeichen" data-n="99">Zeichen abfragen</button></div><ul class="galerie">${Object.entries(ZEICHEN).map(([k, [a, b]]) => `<li><div class="bildfeld">${BILD.zeichen(k)}</div><b>${a}</b>${b}</li>`).join('')}</ul></section>
  <section class="abschnitt"><h2>Fachbegriffe Englisch</h2><p>Auf Koh Tao wird viel Englisch gesprochen. Verdecke die deutschen Wörter und tippe zum Aufdecken.</p>
  <div class="chips" style="margin-bottom:12px"><button data-do="verdecken" aria-pressed="${verdeckt}">Deutsch verdecken</button></div><label class="unsichtbar" for="suche">Begriff suchen</label><input class="feld" type="search" id="suche" placeholder="Suchen, z. B. regulator" autocomplete="off"><ul class="begriffe" id="begriffe"></ul></section></div>`;
function labor() {
  const p = laborT / 10 + 1, v = vonUnten ? p : 1 / p; if (!$('#tiefe')) return;
  $('#tiefe-t').textContent = `Tiefe: ${laborT} m`; $('#l-druck').textContent = komma(p) + ' bar';
  $('#l-vol').textContent = komma(vonUnten ? v : 6 * v, vonUnten ? 1 : 1) + (vonUnten ? '-fach' : ' Liter'); $('#l-vol-t').textContent = vonUnten ? 'dehnt sich 1 Liter bis zur Oberfläche aus' : 'bleiben von 6 Litern Ballon';
  $('#l-dichte').textContent = komma(p) + '-fach'; $('#l-zeit').textContent = Math.round(60 / p) + ' min';
  const top = 6 + laborT / 30 * 84, b = $('.ballon'), gr = vonUnten ? 44 : 92 * Math.cbrt(v);
  $('.becken .boje').style.top = b.style.top = top + '%'; b.style.width = b.style.height = gr + 'px';
  const reich = [6, 14, 24, 45, 90], farbe = ['229,54,43', '255,130,40', '255,210,31', '40,170,90', '30,100,210'];
  $$('#farben i').forEach((i, n) => { const s = Math.max(.08, 1 - laborT / reich[n] * .92); i.style.background = `linear-gradient(rgba(${farbe[n]},${s}),rgba(${farbe[n]},${s})),#4c7682`; });
}
function begriffe() {
  const u = $('#begriffe'); if (!u) return; const q = $('#suche').value.trim().toLowerCase(), l = BEGRIFFE.filter(b => !q || b.join(' ').toLowerCase().includes(q));
  u.innerHTML = l.map(([d, e, x]) => `<li><b lang="en">${e}</b>${verdeckt ? `<button class="zu" data-do="aufdecken" data-d="${d}" data-x="${x}">Aufdecken</button>` : `<b>${d}</b><span>${x}</span>`}</li>`).join('') || '<li><span>Kein Begriff gefunden.</span></li>';
}

/* Kurs */
V.kurs = () => kopf('Dein Kurs', 'Was dich auf Koh Tao erwartet, vom Pool bis zum letzten Tauchgang.') + `<div class="w">
  <section class="abschnitt"><h2>Typischer Ablauf in 3 Tagen</h2><p>Jede Schule plant etwas anders, manche brauchen zweieinhalb, manche vier Tage. Auch das Wetter entscheidet mit.</p><ol class="tage">
  <li><h3>Tag 1: Theorie und Pool</h3><p>Papiere und Gesundheitsfragebogen, erste Theorie, Ausrüstung zusammenbauen. Danach Übungen im Pool oder flachen Wasser.</p></li>
  <li><h3>Tag 2: Prüfung und erste Tauchgänge</h3><p>Restliche Theorie, dann die 50 Fragen. Am Nachmittag Tauchgang 1 und 2 bis höchstens 12 m.</p></li>
  <li><h3>Tag 3: Tiefer und fertig</h3><p>Oft früh am Morgen Tauchgang 3 und 4 bis höchstens 18 m. Danach bekommst du deine Zertifizierung.</p></li></ol></section>
  <section class="abschnitt"><h2>Praktische Übungen</h2><p>Die Praxis wird direkt im Wasser geprüft. Tippe auf eine Übung und hake sie ab, wenn du sie im Kurs geschafft hast. <span class="zahl" id="s-zahl">${uebZahl()}</span></p>
  <div class="haken">${UEBUNGEN.map(([id, n, e, wie, f]) => `<details data-s="${id}"><summary><div>${n}<span lang="en">${e}</span></div><div class="fertig">${D.s[id]?.on ? '✓ geschafft' : ''}</div></summary><div class="innen"><p>${wie}</p><p><span class="n">Häufiger Fehler:</span> ${f}</p><div><button class="k" data-do="haken" data-id="${id}" aria-pressed="${!!D.s[id]?.on}">${D.s[id]?.on ? 'Haken entfernen' : 'Als geschafft abhaken'}</button></div></div></details>`).join('')}</div></section>
  <section class="abschnitt"><h2>Vor der Anreise</h2><ul class="punkte"><li><b>Gesundheitsfragebogen ansehen</b>Bei einem Ja kann ein ärztliches Attest nötig sein. Das holst du leichter zu Hause.</li><li><b>Rückflug planen</b>Mindestens 18 Stunden zwischen letztem Tauchgang und Flug, besser ein voller Tag.</li><li><b>Versicherung prüfen</b>Nicht jede Reisekrankenversicherung zahlt Druckkammer und Transport.</li><li><b>Kamera im Zimmer lassen</b>Seit April 2025 dürfen in Thailand nur Taucher mit Advanced-Schein oder mindestens 40 geloggten Tauchgängen unter Wasser filmen.</li><li><b>Schwimmen</b>200 m am Stück und 10 Minuten treiben, ohne Zeitvorgabe.</li></ul></section>
  <section class="notfall"><h2>Notfall nach dem Tauchen</h2><ol><li>Hinlegen und reinen Sauerstoff atmen lassen.</li><li>Tauchlehrer oder Bootscrew sofort informieren.</li><li>Rettungsdienst in Thailand: <a href="tel:1669">1669</a></li><li>Druckkammer SSS Koh Tao, rund um die Uhr: <a href="tel:+66810819777">+66 81 081 9777</a></li></ol><p class="klein" style="margin-top:12px">Lass dir beide Nummern am ersten Tag von deiner Tauchschule bestätigen, sie können sich ändern.</p></section>
  <section class="abschnitt"><h2>Einstellungen</h2><div class="einst"><label for="kurs-tag">Kursbeginn<input class="feld" type="date" id="kurs-tag" value="${D.kurs}"></label>
  <div><button class="k" data-do="ton" aria-pressed="${tonAn}">${tonAn ? 'Töne an' : 'Töne aus'}</button></div>
  <p class="leise klein">${wolke.status === 'konto' ? 'Dein Lernstand ist in deinem Claude-Konto gespeichert und auf all deinen Geräten gleich.' : 'Dein Lernstand ist auf diesem Gerät gespeichert.'}</p><div><button class="k rot" data-do="reset">Lernstand löschen</button></div></div></section>
  <section class="abschnitt quelle"><h2>Quellen</h2><p class="klein">Prüfung und Kursablauf: <a href="https://www.blackturtledive.com/blog/what-is-the-padi-open-water-course-koh-tao/">Black Turtle Dive</a>, <a href="https://www.bigbluediving.com/blog/ssi-open-water-diver-certification/">Big Blue Diving</a>. Regeln in Thailand: <a href="https://www.tatnews.org/2025/05/stricter-regulations-for-diving-activities-now-in-effect-in-thailand/">TAT News</a>. Fliegen nach dem Tauchen: <a href="https://dan.org/health-medicine/health-resource/health-safety-guidelines/guidelines-for-flying-after-diving/">DAN</a>. Druckkammer: <a href="https://sssnetwork.com/network/thailand/koh-tao">SSS Network</a>. Die App ersetzt keinen Tauchkurs. Es gilt immer, was dein Tauchlehrer sagt.</p></section></div>`;
const uebZahl = () => `${UEBUNGEN.filter(u => D.s[u[0]]?.on).length} von ${UEBUNGEN.length} geschafft.`;

/* ---------- Navigation ---------- */
const TABS = [['start', 'Start', 'M3 11L12 4L21 11V20H14V14H10V20H3Z'], ['lernen', 'Lernen', 'M12 7C9 4.500 6 4.500 3 5V19C6 18.500 9 18.500 12 21C15 18.500 18 18.500 21 19V5C18 4.500 15 4.500 12 7ZM12 7V21'], ['pruefung', 'Prüfung', 'M6 3H18V21H6ZM9 8H15M9 12L11 14L15 11'], ['wissen', 'Wissen', 'M3 9H21V16H15L12 13L9 16H3Z'], ['kurs', 'Kurs', 'M5 21V3M5 4H20V14H5M8 4L20 12']];
let ansicht = { name: 'start', arg: '' };
function deute(h) { const [, n, a = ''] = h.match(/^#?([a-z]+)(?:-([a-z0-9]+))?$/) || [, 'start']; if (!V[n] || n === 'sessEnde' || n === 'kapitel' && !KAP[a]) return { name: 'start', arg: '' }; if (n === 'blitz' && !B || n === 'tauchgang' && !T) return { name: 'start', arg: '' }; if (n === 'ueben' && !L.sess) return { name: 'lernen', arg: '' }; if (n === 'test' && !L.ex || n === 'ergebnis' && !D.ex.some(e => e.t === +a)) return { name: 'pruefung', arg: '' }; return { name: n, arg: a }; }
function zeichne(still) {
  uhrStopp(); clearInterval(btakt); btakt = 0; const { name, arg } = ansicht, y = scrollY;
  app.innerHTML = V[name](arg); app.classList.toggle('neu', !!still); app.classList.toggle('seite', ['ueben', 'test', 'tauchgang', 'blitz'].includes(name));
  if (!still) { app.style.animation = 'none'; void app.offsetWidth; app.style.animation = ''; }
  const quiz = name === 'ueben' && !L.sess?.fertig || name === 'test' || name === 'blitz' && B && !B.ende || name === 'tauchgang' && T && !T.ende; tabs.hidden = quiz;
  const akt = { kapitel: 'lernen', ergebnis: 'pruefung', ueben: 'lernen', blitz: 'start', tauchgang: 'start' }[name] || name;
  tabs.innerHTML = TABS.map(([id, t, d]) => `<a href="#${id}" ${id === akt ? 'aria-current="page"' : ''}>${ic(d)}${t}</a>`).join('');
  if (name === 'start') { const b = $('.boje'), neu = +b.dataset.top; requestAnimationFrame(() => requestAnimationFrame(() => { b.style.top = neu + '%'; })); tiefeAlt = 18 * anteil(pruef()); }
  if (name === 'ueben' && !L.sess.fertig && L.sess.items[L.sess.i].a !== null) zeigeLoesung(false);
  if (name === 'test') uhrStart();
  if (name === 'blitz' && !B?.ende) { bletzt = Date.now(); btakt = setInterval(blitzTick, 100); }
  if (name === 'wissen') { labor(); begriffe(); }
  if (still) scrollTo(0, y); else { scrollTo(0, 0); $('h1,h2', app)?.focus({ preventScroll: true }); }
}
function gehe(h, ersetzen) {
  ansicht = deute(h); const ziel = '#' + ansicht.name + (ansicht.arg ? '-' + ansicht.arg : '');
  if (location.hash !== ziel) { try { history[ersetzen ? 'replaceState' : 'pushState'](null, '', ziel); } catch { location.hash = ziel; } }
  zeichne();
}
// Im Quiz ersetzt jede Frage die Ansicht, ohne neue Einträge im Verlauf
const vonAussen = () => { const z = deute(location.hash); if (z.name === ansicht.name && z.arg === ansicht.arg) return; if (dlg.open) dlg.close(); ansicht = z; zeichne(); };
addEventListener('hashchange', vonAussen); addEventListener('popstate', vonAussen);

/* Prüfungsuhr: zählt nur, solange die Prüfung sichtbar ist */
let takt = 0, letzter = 0;
function uhrTick() { if (!L.ex) return uhrStopp(); const n = Date.now(); if (!document.hidden) L.ex.ms += Math.min(Math.max(0, n - letzter), 5000); letzter = n; const u = $('#uhr'); if (u) u.textContent = uhr(L.ex.ms); if (Math.floor(L.ex.ms / 1000) % 5 === 0) sichereL(); }
function uhrStart() { letzter = Date.now(); takt = setInterval(uhrTick, 1000); }
function uhrStopp() { if (takt) { clearInterval(takt); takt = 0; if (L.ex) { L.ex.ms += Math.min(Math.max(0, Date.now() - letzter), 5000); sichereL(); } } }

function dialog(titel, html, knoepfe) {
  dlg.innerHTML = `<h2 id="dlg-titel">${titel}</h2>${html}<div class="reihe">${knoepfe.map(([t, d, k = '']) => `<button class="k ${k}" data-do="${d}">${t}</button>`).join('')}</div>`;
  if (!dlg.open) dlg.showModal();
}
const abgabeFrage = () => { const o = L.ex.items.filter(c => c.a === null).length, m = L.ex.items.filter(c => c.mark).length; dialog('Prüfung abgeben?', `<p>${o ? `${mz(o, 'Frage ist', 'Fragen sind')} noch offen und ${o === 1 ? 'zählt' : 'zählen'} als falsch.` : 'Alle Fragen sind beantwortet.'}${m ? ` ${mz(m, 'Frage ist', 'Fragen sind')} markiert.` : ''}</p>`, [['Abgeben', 'ex-fertig', 'haupt'], ['Zurück zur Prüfung', 'dlg-zu']]); };

/* ---------- Aktionen ---------- */
function uebAntwort() {
  const s = L.sess, c = s.items[s.i], ok = stimmt(c.id, c.a); merke(c.id, ok); s.serie = ok ? (s.serie || 0) + 1 : 0;
  if (!ok && s.items.filter(x => x.id === c.id).length < 3) s.items.push({ ...karte(c.id), wdh: true });
  sichereL(); sichere(); zeigeLoesung(true);
}
const TUN = {
  ueben: b => { const k = b.dataset.kap, ids = (k ? kapFragen(k) : pruef()).map(f => f.id); starteUebung(auswahl(ids, +b.dataset.n), k ? KAP[k].name : 'Gemischt', k || ''); },
  fehler: () => starteUebung(auswahl(fehler(), 20), 'Fehler', '!fehler'),
  gemerkt: () => starteUebung(auswahl(gemerkt(), 30), 'Gemerkte', '!gemerkt'),
  'sess-weiter': () => gehe('ueben'), 'ex-weiter': () => gehe('test'),
  antwort: b => {
    if (ansicht.name === 'tauchgang') return tgAntwort(b);
    const a = p => c.ord[p]; let c;
    if (ansicht.name === 'test') {
      c = L.ex.items[L.ex.i]; const w = a(+b.dataset.p); if (F[c.id].nr > 1) { const l = umschalten(c.a, w); c.a = l.length ? l : null; } else c.a = c.a === w ? null : w; sichereL(); zeigeWahl(c);
      $('.quizkopf .balken i').style.width = 100 * L.ex.items.filter(x => x.a !== null).length / L.ex.items.length + '%'; return;
    }
    const s = L.sess; c = s.items[s.i]; if (c.a !== null) return;
    if (F[c.id].nr > 1) { auswaehlen(c, +b.dataset.p); return sichereL(); }
    c.a = a(+b.dataset.p); uebAntwort();
  },
  tg: () => tgStart(), 'tg-zu': () => { T = null; gehe('start', true); },
  'tg-weiter': () => { if (!T) return; if (T.c.a === null) { if (T.c.w?.length) tgAntwort(); return; } if (T.ende === 'oben' || T.neu?.length) { ton('fanfare'); blubb(innerWidth / 2, innerHeight * .8, 40); } T.alt = T.tiefe; if (!T.ende) tgFrage(); zeichne(); },
  tier: b => { const s = $('#sprech'), k = b.dataset.k; s.innerHTML = `<b>${BILD.tierName(k)}</b> ${TIERE[k]}`; s.classList.remove('da'); void s.offsetWidth; s.classList.add('da'); clearTimeout(sprechZeit); sprechZeit = setTimeout(() => s.classList.remove('da'), 7000); const r = b.getBoundingClientRect(); ton('gut'); blubb(r.left + r.width / 2, r.top, 7); },
  salto: b => { b.classList.remove('dreh'); void b.offsetWidth; b.classList.add('dreh'); const r = b.getBoundingClientRect(); ton('serie'); blubb(r.left + r.width * .8, r.top, 14); },
  tabelle: b => { D.tab = { on: b.dataset.w === '1', t: jetzt() }; sichere(); zeichne(true); $(`[data-do=tabelle][data-w="${D.tab.on ? 1 : 0}"]`).focus({ preventScroll: true }); },
  blitz: () => blitzStart(), 'blitz-zu': () => { B = null; gehe('start', true); },
  'b-antwort': b => {
    if (!B?.offen || B.ende) return; const ok = (b.dataset.w === '1') === B.stimmt; B.n++; B.serie = ok ? B.serie + 1 : 0; if (ok) B.punkte++; ton(ok ? B.serie >= 3 ? 'serie' : 'gut' : 'falsch');
    if (ok) { const r = b.getBoundingClientRect(); blubb(r.left + r.width / 2, r.top, 8); blitzFrage(); return zeichne(); }
    B.offen = false; $('#berkl').innerHTML = `<div class="erkl f"><h3>${B.stimmt ? 'Doch, das stimmt' : 'Das stimmt nicht'}</h3>${B.stimmt ? '' : `<p>Richtig ist: <strong>${B.f.antw[0]}</strong></p>`}<p>${B.f.erkl}</p></div>`;
    $('#bk').innerHTML = '<button class="k haupt" id="weiter" data-do="b-weiter">Weiter, die Zeit steht</button>'; $('#weiter').focus({ preventScroll: true }); $('#ansage').textContent = 'Falsch. Richtig ist: ' + B.f.antw[0]; $('#berkl').scrollIntoView({ block: 'nearest', behavior: ruhe() });
  },
  'b-weiter': () => { if (!B || B.offen) return; blitzFrage(); zeichne(); },
  ton: b => { tonAn = !tonAn; schreib('tauch-ton', tonAn); b.setAttribute('aria-pressed', tonAn); b.textContent = tonAn ? 'Töne an' : 'Töne aus'; ton('gut'); },
  weiter: () => { const s = L.sess; if (!s) return; const c = s.items[s.i]; if (c.a === null) { if (c.w?.length) { c.a = c.w; uebAntwort(); } return; } if (s.i + 1 < s.items.length) s.i++; else { s.fertig = true; s.neu = neueTiere(); if (s.neu.length) sichere(); const e = s.items.filter(c => !c.wdh); if (s.neu.length || e.filter(c => stimmt(c.id, c.a)).length / e.length >= .75) { ton('fanfare'); blubb(innerWidth / 2, innerHeight * .8, 34); } } sichereL(); zeichne(); },
  nochmal: () => { const k = L.sess.kap, n = Math.max(10, Math.min(20, L.sess.n)); const pool = k === '!fehler' ? fehler() : k === '!gemerkt' ? gemerkt() : (k ? kapFragen(k) : pruef()).map(f => f.id); starteUebung(auswahl(pool.length ? pool : pruef().map(f => f.id), n), L.sess.titel, pool.length ? k : ''); },
  'sess-zu': () => { L.sess = null; sichereL(); gehe('start', true); },
  schliessen: () => { if (ansicht.name === 'test') return dialog('Prüfung pausieren?', '<p>Deine Antworten bleiben gespeichert. Du kannst jederzeit weitermachen.</p>', [['Weitermachen', 'dlg-zu', 'haupt'], ['Pausieren', 'pause'], ['Prüfung verwerfen', 'ex-weg', 'rot']]); const k = L.sess?.kap; if (L.sess && L.sess.items.every(c => c.a === null)) { L.sess = null; sichereL(); } gehe(KAP[k] ? 'kapitel-' + k : 'lernen', true); },
  pause: () => { dlg.close(); gehe('pruefung', true); }, 'ex-weg': () => { dlg.close(); uhrStopp(); L.ex = null; sichereL(); gehe('pruefung', true); }, 'dlg-zu': () => dlg.close(),
  merken: b => { const id = b.dataset.id, on = !D.m[id]?.on; D.m[id] = { on, t: jetzt() }; b.setAttribute('aria-pressed', on); $('#ansage').textContent = on ? 'Frage gemerkt' : 'Nicht mehr gemerkt'; sichere(); },
  verband: b => { D.verband = b.dataset.v; D.vt = jetzt(); sichere(); zeichne(true); $(`[data-v="${D.verband}"]`).focus({ preventScroll: true }); },
  'ex-neu': b => { if (L.ex) return dialog('Neue Prüfung starten?', '<p>Deine angefangene Prüfung wird dabei verworfen.</p>', [['Neu starten', 'ex-neu-' + b.dataset.n, 'haupt'], ['Abbrechen', 'dlg-zu']]); neuePruefung(+b.dataset.n); },
  'ex-neu-50': () => { dlg.close(); neuePruefung(50); }, 'ex-neu-20': () => { dlg.close(); neuePruefung(20); },
  'ex-vor': () => { if (L.ex.i < L.ex.items.length - 1) { L.ex.i++; sichereL(); zeichne(); } }, 'ex-zu': () => { if (L.ex.i) { L.ex.i--; sichereL(); zeichne(); } },
  'ex-mark': b => { const c = L.ex.items[L.ex.i]; c.mark = !c.mark; b.setAttribute('aria-pressed', c.mark); sichereL(); },
  'ex-raster': () => dialog('Übersicht', `<p class="leise klein">Gefüllt: beantwortet. Gelber Punkt: markiert.</p><div class="raster">${L.ex.items.map((c, i) => `<button data-do="ex-spring" data-i="${i}" class="${c.a !== null ? 'voll2' : ''} ${c.mark ? 'mark' : ''}" ${i === L.ex.i ? 'aria-current="true"' : ''} aria-label="Frage ${i + 1}, ${c.a !== null ? 'beantwortet' : 'offen'}${c.mark ? ', markiert' : ''}">${i + 1}</button>`).join('')}</div>`, [['Abgeben', 'ex-abgabe', 'haupt'], ['Schließen', 'dlg-zu']]),
  'ex-spring': b => { dlg.close(); L.ex.i = +b.dataset.i; sichereL(); zeichne(); }, 'ex-abgabe': abgabeFrage, 'ex-fertig': () => { dlg.close(); uhrStopp(); abgeben(); },
  'ex-fehler': b => { const e = D.ex.find(x => x.t === +b.dataset.t); if (e) starteUebung(mischen(e.ans.filter(a => !stimmt(...a)).map(a => a[0])), 'Prüfungsfehler', '!fehler'); },
  filter: b => { const e = D.ex.find(x => x.t === +ansicht.arg), f = b.dataset.f; $$('[data-do=filter]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#rueck').innerHTML = e.ans.filter(a => f === 'alle' || !stimmt(...a)).map(a => rueck(...a)).join(''); },
  ballon: b => { vonUnten = b.dataset.u === '1'; $$('[data-do=ballon]').forEach(x => x.setAttribute('aria-pressed', x === b)); labor(); },
  verdecken: b => { verdeckt = !verdeckt; b.setAttribute('aria-pressed', verdeckt); begriffe(); },
  aufdecken: b => { const li = b.closest('li'), w = document.createElement('b'), x = document.createElement('span'); w.textContent = b.dataset.d; x.textContent = b.dataset.x; b.remove(); li.append(w, x); },
  haken: b => { const id = b.dataset.id, on = !D.s[id]?.on; D.s[id] = { on, t: jetzt() }; sichere(); b.setAttribute('aria-pressed', on); b.textContent = on ? 'Haken entfernen' : 'Als geschafft abhaken'; $('.fertig', b.closest('details')).textContent = on ? '✓ geschafft' : ''; $('#s-zahl').textContent = uebZahl(); },
  reset: () => dialog('Lernstand löschen?', '<p>Fortschritt, Rifftiere, gemerkte Fragen, Haken und Prüfungen werden auf allen Geräten gelöscht. Das lässt sich nicht rückgängig machen.</p>', [['Abbrechen', 'dlg-zu'], ['Endgültig löschen', 'reset-ja', 'rot']]),
  'reset-ja': () => { dlg.close(); const { verband, vt, kurs, kt, tab } = D; D = { ...leer(), verband, vt, kurs, kt, tab, reset: Date.now() }; L = { sess: null, ex: null }; tiefeAlt = 0; sichereL(); sichere(); gehe('start'); }
};
function neuePruefung(n) { L.ex = { v: D.verband, items: pruefungsfragen(n).map(karte), i: 0, ms: 0 }; sichereL(); gehe('test'); }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-do]'); if (b && !b.disabled) return TUN[b.dataset.do]?.(b);
  const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); gehe(a.getAttribute('href')); return; }
  if (e.target === dlg) dlg.close();
});
document.addEventListener('input', e => { if (e.target.id === 'tiefe') { laborT = +e.target.value; labor(); } if (e.target.id === 'suche') begriffe(); });
document.addEventListener('change', e => { if (e.target.id === 'kurs-tag') { D.kurs = e.target.value; D.kt = jetzt(); sichere(); } });
document.addEventListener('keydown', e => {
  if (dlg.open || e.metaKey || e.ctrlKey || e.altKey || e.repeat || !['ueben', 'test', 'blitz', 'tauchgang'].includes(ansicht.name)) return;
  if (ansicht.name === 'blitz' && B?.offen && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); return $(`[data-w="${e.key === 'ArrowRight' ? 1 : 0}"]`)?.click(); }
  const i = '1234'.indexOf(e.key); if (i >= 0) return $$('.antwort:not(:disabled)')[i]?.click();
  if (e.key === 'Enter' && !/^(BUTTON|A|SUMMARY)$/.test(document.activeElement?.tagName)) { const w = $('#weiter'); if (w && !w.disabled) { e.preventDefault(); w.click(); } }
});
/* Wischen in der Blitzrunde */
let zug = null;
document.addEventListener('pointerdown', e => { const k = e.target.closest?.('#wisch'); if (k && B?.offen && e.isPrimary && !zug) { zug = { k, x: e.clientX, id: e.pointerId, dx: 0 }; k.style.transition = 'none'; try { k.setPointerCapture(e.pointerId); } catch { /* geht auch ohne */ } } });
document.addEventListener('pointermove', e => { if (!zug || e.pointerId !== zug.id) return; zug.dx = e.clientX - zug.x; zug.k.style.transform = `translateX(${zug.dx}px) rotate(${zug.dx / 22}deg)`; zug.k.style.setProperty('--ja', Math.min(1, Math.max(0, zug.dx / 80))); zug.k.style.setProperty('--nein', Math.min(1, Math.max(0, -zug.dx / 80))); });
const zugEnde = e => { if (!zug || e.pointerId !== zug.id) return; const { k, dx } = zug; zug = null; k.style.transition = ''; k.style.transform = ''; k.style.setProperty('--ja', 0); k.style.setProperty('--nein', 0); if (e.type === 'pointerup' && Math.abs(dx) > 80 && k.isConnected) $(`#bk [data-w="${dx > 0 ? 1 : 0}"]`)?.click(); };
document.addEventListener('pointerup', zugEnde); document.addEventListener('pointercancel', zugEnde);
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (ansicht.name === 'test') uhrTick(); sichereL(); } else { letzter = Date.now(); } wolke.abgleich(); });

/* ---------- Start ---------- */
const los = d => { if (d && d.L) { D = vereinen(D, sauber(d.D)); L = sauberL(d.L); if (typeof d.h === 'string' && !location.hash) ansicht = deute(d.h); } if (location.hash) ansicht = deute(location.hash); zeichne(); };
const hot = window.claude?.hot;
try { hot?.snapshot?.(() => ({ D, L, h: ansicht.name + (ansicht.arg ? '-' + ansicht.arg : '') })); } catch { /* nur im Artifact vorhanden */ }
if (hot?.ready) hot.ready(los); else los(hot?.data);
wolke.start();
}
