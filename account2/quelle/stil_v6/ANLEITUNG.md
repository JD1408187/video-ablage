# GESCHICHTEN AB 28.12. (geht jeder aelteren Story-Regel in dieser Datei vor)
Der Nutzer nannte die Folgen Tor, Weg, Freitag, Knopf und Katze "die schlechtesten Storys off all time", obwohl der eigene Punktestand 87 bis 96 gab. Der Punktestand hat Bausteine gezaehlt, nicht ob jemand mitfiebert.
Ursache: Die Schatzsuchen der Vorlagen haben etwa 400 Woerter in 2 Minuten. Auf 125 Woerter gequetscht bleiben zusammenhanglose Einzeiler, dazu jedes Mal dieselbe Reihenfolge (Mann da vorne, Reiche, Nachbar, Oma, Ben, alle auf einmal, Nichts, Oma loest es).
Fuer 35 bis 40 Sekunden passt die andere Art der Vorlagen: EINE Regel, EINE Person (Hals waechst bei jedem Nein, rote Fussspuren).
1. Regel in einem Satz, sofort zu sehen. 2. Eine Person will etwas Wichtiges oder hat Angst darum. 3. Jede Szene passiert WEGEN der vorigen. 4. Ein frueh gezeigtes Detail wird am Ende gebraucht. 5. Die Wendung stellt die Regel auf den Kopf. 6. Letzter Satz trifft und erklaert nichts.
Gefuehl vor Gag: Liebe, Reue, Angst, Scham, Wut. Saetze verbinden (Also, Denn, Da, Aber). Verboten: die alte Reihenfolge, Oma als Loesung, Geld als einziges Ziel, dieselbe Endung zweimal in einer Woche.
Beispiele in v4/texte.py: `zahl`, `zehn`, `luege`, `klopfen`. Tor: `python3 v6/story.py <key> <8 Noten 0-3>`, ab 20 von 24 und keine Note unter 2. Die 40-%-Grenze fuer verbundene Saetze trennt neue (ab 0,44) von alten Texten (bis 0,34).
Vor dem Bauen laut nacherzaehlen: Geht es in zwei Saetzen und will man das Ende wissen? Sonst wegwerfen.

# Neuer Stil (Riesen-Ei): so entsteht eine Folge

Ordner im Scratchpad: `p6` (Bild), `v6` (Stimme/Mischung), `v7` (Kinderstimme, Musik in `v7/km`), `v4/texte.py` (Texte), `v5/mess.py`, `buf` (fertige Videos). Fehlen sie, von hier kopieren.

Neuer Container: `npm i three@0.188 esbuild` in p6; Python-Umgebung `qv` mit qwen-tts, faster-whisper, librosa, soundfile, praat-parselmouth, speechmos, onnxruntime.
Modelle von Hugging Face: Qwen3-TTS-12Hz-1.7B-Base (Erzähler), -VoiceDesign (Rollen), faster-whisper-small. Nie zwei Stimm-Läufe gleichzeitig (Speicher).
Musik: Kevin MacLeod von incompetech.com (CC BY 4.0), `Quirky_Dog.mp3` nach `v7/km`. Name muss in die Caption.

1. Text: `F['<key>']` in `v4/texte.py`, Zeilen `(rolle, satz)`, 'n' = Erzähler Ben, sonst Rolle. Etwa 95 bis 125 Wörter = 30 bis 40 s.
2. Stimme: `HF_HUB_OFFLINE=1 qv/bin/python v6/sprech.py <key>`, danach `v6/rollen_n.py <key>` (Rollen: D und Z im Skript). Stimmprobe ist IMMER `v5/d_y2.wav` (Superkraft-Video, eigene künstliche Stimme, kein echter Mensch, etwa 150 Hz) über `v6/ref.json`. Nicht höher stellen, Tempo 1.1 (TP in `mix.py`). Während der Aufnahme nichts rendern: ein Block dauert sonst zehnmal so lang.
3. Bild: `p6/s_<key>.js` = `kopf.js` + Einstellungen `/*n*/[zeile,wort,setup,draw]`. Bausteine in `e1.js`, `e2.js`; Beispiele `s_ei`, `s_ei2`, `s_tanz`, `s_stoepsel`. Nest ausblenden: `nest.visible=false`.
   Vorschau ohne Ton: `python3 falsch_kt.py <key>`, `npx esbuild s_<key>.js --bundle --outfile=b_<key>.js --format=iife`, `node rk.js <key> prev A B [0..1]`, `bash bogen.sh <key> <von> <anzahl> [frac]`.
4. Ton: `v6/f_<key>.py` (Pausen GAP, Musik MU, Effekte E_, leise Stellen S_), dann `v6/mix.py <key>`. Schreibt `p6/kt_<key>.json` und `p6/ak_<key>_*.wav`, gleicht die Stimmhöhe der Blöcke an.
5. Fertig: `bash v6/fertig.sh <key> 4` (rendern, -14 LUFS, `buf/<key>.mp4`), dann Bildzahl, Bildbogen und Transkript (`v6/text.py`) prüfen.

Regeln: keine Wusch-Geräusche, einmal "Folg mir", Cliffhanger, keine fremden Figuren, Lieder oder Stimmen.

Geschichte (Vorbild `F['seil']`): eine Idee und eine Regel in den ersten 5 Sekunden, die man sofort sieht. Folgen für die Familie, persönlicher Einsatz, Problem wird logisch schlimmer, Lösung kommt aus einem am Anfang versteckten Hinweis (Seil: Hamster und Riesenhand), Ende mit Rückgriff. Kein Springen von Gag zu Gag. Länge 30 bis 40 s, NIE über 45 s (Nutzer hat das mehrfach gesagt).

Bild (Vorbild `p6/s_seil.js`): große Ausblicke mit Tiefe, mindestens drei Orte oder Tageszeiten, Figuren handeln, immer Nebenbewegung, Schnitt etwa alle 1,6 bis 2,5 s. Gesichter nicht hinter dem Untertitel. PointLight-Stärke klein halten (Laterne 28, Riese einige Tausend), sonst brennt das Bild aus.

Stand 26.12. abends (Nutzer: Musik fehlt, sauberer, schärfer, flüssiger):
- 60 Bilder pro Sekunde (FP in rk.js und rend.sh). `weich()` in e2.js glättet jede Haltung über ein Zeitfenster mit Ausholen und Nachfedern: Haltungen dürfen im Skript hart umschalten, nie mehr von Hand glätten. Sprünge: Bogen plus Stauchen bei der Landung.
- Untertitel bei y=1370, Gesichter und Hauptgegenstand darüber halten. Figuren müssen handeln, nicht nur stehen und mit den Armen wackeln. Orte wechseln.
- Musik wird im Handy-Bereich 400-6000 Hz eingepegelt (MUDB, Standard -11 dB unter Stimme, in Pausen lauter). Prüfen: `lauf.py`, Ziel leiseste 10 % etwa -18 bis -21 dB. Bassige oder dünne Stücke meiden.

Recherche und Vergleich mit den 6 Vorbildern (26.12., Auftrag des Nutzers):
- Geteilt wird, was stark aufwühlt: Staunen, Angst, Wut (Berger/Milkman 2012). Traurig und ruhig wird weniger geteilt. Prozentzahlen zu "3 Sekunden" stammen aus Marketing-Blogs, nur grobe Richtwerte.
- Die starken Vorbilder haben EIN riesiges Ding, das die Regel ohne Ton zeigt (Wippe über Krokodilen, Stadt auf Chamäleon, Heuhaufen). Eine Regel, die nur aus Worten oder einer Zahl besteht, ist schwächer.
- Witze vom Anfang lösen am Ende das Problem (Oma und Nadel, farbenblinder Papa und Tafeln). Gefahr steigt sichtbar. Letzter Satz lädt zum Nochmalsehen ein.
- Bild: Schnitte pro Minute und Bewegung sind bei uns gleich hoch wie bei den Vorbildern, daran liegt es nicht. Unterschied: Wechsel riesig/winzig fast bei jedem Satz, jeder Satz hat ein eigenes Bild, Dunst staffelt die Tiefe, eigene Welt statt immer Marktplatz, das große Ding ist fast immer zu sehen.
- Ablauf: Geschichte zuerst als Text an den Nutzer, bauen erst nach seinem Ja.

MUSIK AB 26.12. 15:08 (Nutzer wörtlich: "bearbeite auf beiden Accounts die Videos neu mit dem Sound"): IMMER der eigene Sound des Nutzers, `MU=('Eigen_2account',0)` in v7/km (Quelle: `sound_2account_loop_65s.mp3` auf dem Branch main). Das geht jeder älteren Musikregel vor. Dann KEINE Musik-Zeile in die Caption. Vor jedem Post Uhrzeit prüfen: nach 17:23 war ein Tausch in Buffer nicht mehr möglich.

# Optik-Grundbaustein (neu, gilt fuer JEDE neue Folge)
Alter Stand liegt in `p6/alt_v6/`. Gleiches Aussehen kommt automatisch, wenn `e1.js`/`e2.js` benutzt werden.
- **Licht:** Spiegelungen kommen vom eigenen Himmel samt Sonne (`umgebung`), je Stimmung `licht('tag'|'abend'|'nacht')`. Farbe strahlt von Flaechen ab (`o.gi`, normal .55). Glatte Flaechen spiegeln das Bild (automatisch ab Rauheit < .55).
- **Material:** `M(farbe,{art:n})` oder `art(material,n)`: 1 Stoff, 2 Haut, 3 Haar, 4 Stein/Putz, 5 Fels, 6 Holz, 7 Blatt, 8 Wolke. Gold: `M('#ffc861',{metalness:1,roughness:.24})`.
- **Hoehenbilder** (`bumpMap`) werden automatisch zu echten Normal-Maps. Nie Rillen unter 2 Pixel Breite zeichnen, das flimmert.
- **Bausteine:** `gras(c,n,()=>[x,z],hoehe)`, `baum`, `busch`, `laub`, `wolke`, `wolkenmeer(c,y,innen,aussen,n)`, `wasser(geo,farbe)`, `nass(1)` = nasse Strasse, `fell(mesh,laenge,dichte,schalen,zug,[[x,y,z,r]])` (letzte Liste: Augen freihalten!).
- **Bewegung:** `gehe(g,t,[x,z],[x,z],tempo)` statt walk + Position (Fuesse rutschen nicht), `sprung(g,u,hoehe,dauer)` mit Ausholen/Strecken/Landen, Haare schwingen und Pupillen wandern von selbst.
- **Nachts** immer 2 bis 4 warme `PointLight` an Laternen/Fenstern und gern `nass(1)`.
- **Ferne:** `ferne(c)` in jede Szene auf dem Dorfplatz (zweite Haeuserreihe, Wald, Berge). Nicht bei Inseln/Tuermen ueber Wolken, dort `wolkenmeer`. `nachtlicht(c)` setzt Laternen mit Licht.
## Pflicht-Pruefung vor jedem Rendern
1. `bash p6/vor.sh <key> .6 0 1 2 3 4 5` zeigt Szenen als Tafel. Fragen: Augen frei? Himmel nicht leer? Vordergrund, Mitte, Ferne gefuellt? Nichts reinweiss? Nichts steckt ineinander?
2. Eine bewegte Stelle: `node rk.js <key> v A B` (14 Bilder), dann `flimmer.py teile/<datei>`: Zittern/Detail ueber ~.75 = Flimmern, `hitze.py bild.png teile/<datei>` zeigt wo.
3. Aenderungen an `e1/e2` immer an `s_optik.js` (Teststrecke: Metall, Nahaufnahme, Gras, Nacht nass, Wasser, Menge, Laufen/Springen, Wolken) und gegen den alten Stand vergleichen, erst dann behalten.
Rechenzeit: etwa 2,3 s je Bild und Prozess, 40-s-Video rund 25 bis 30 min mit 4 Prozessen.
Musik: immer der eigene Sound (`Eigen_2account`), Laenge 30 bis 40 s.

### Fluessigkeiten (aus „Sirup“)
- `p6/s_sirup.js`: `welle(c,breite,laenge)` mit `.set(z,hoehe,t)` = Riesenwelle mit Ueberhang, `spritz` = Tropfen (laenglich, nie runde Baelle), `leck` = Spur mit Tropfen, `tank`, Backstein-Strasse `stadt`, `zimmer`.
- Farbe von Sirup/Schlamm: gruenen Anteil hoch halten (`#5c4110`), sonst zieht das Farbbild ins Blutrote.
- `flimmer.py` schlaegt bei schnellen Szenen immer an. Dann vier Bilder im Abstand von 1 nebeneinander ansehen: laeuft die Form sauber weiter, ist es Bewegung, kein Flimmern.
- Vor dem Rendern Blaetter bei .5 UND .9 pruefen (Figuren, die aus dem Bild laufen).

### Riesenturm (aus „Wackelturm“)
- `p6/s_turm.js`: `turm(k,raus)` mit `.set(neigung)` = biegsamer Hausturm (26 Lagen, gebackene Teile), `unten`/`oben` = gleiche Welt vom Boden oder vom Dach, `leine` = Waescheleine zwischen zwei Punkten, `insel`, `stein`, `ziegel` (fallende Teile), `bab` (Baby).
- `p6/blatt.sh key anteil von bis [von bis]` = Szenenblatt, bricht bei Bau-Fehlern sofort ab.
- Hochformat ist schmal: bei fov 52 passen auf 18 Einheiten Abstand nur rund 10 Einheiten Breite. Figuren innerhalb von x = -3.5 bis 3.5 halten.
- Der Untertitel liegt bei etwa 71 % der Hoehe: Gesichter darueber legen.
- Stimme nie gleichzeitig mit Szenenblaettern erzeugen, sonst reicht der Speicher nicht und die Stimme wird abgebrochen.

## Lehren aus 13 Referenzvideos (Bauplan ab jetzt)
- **Start:** Figur ganz nah bei etwas Alltäglichem, dann EINE Fahrt ohne Schnitt (1 bis 1,4 s) zurück, bis das absurde Riesen-Ding zu sehen ist. Erster Schnitt frühestens nach 2,5 bis 3 s. Danach Schnitte im Mittel alle 1,4 bis 1,9 s.
- **Welt:** ein Material in Riesengröße, daneben winzige Häuser, Schilder, Wimpel, Leute, Wolken, Landschaft. Überall kleine Witze (Mütze, Loch im Socken, Schild am Bauchnabel).
- **Ablauf:** Regel der Stadt, "Der Mann da vorne", "Ich heiße Ben", kurze Witze, Hinweis unauffällig zeigen, alles geht schief, Lösung war seit dem ersten Bild zu sehen, Frage an den Zuschauer, Teil 2.
- Nur den Bauplan übernehmen, nie Figuren, Geschichten oder Musik der Vorlage. Kein Auftreten als deren Kanal.

### Story-Tor (`v6/story.py <key> <8 Noten 0-3>`)
Zehn gemessene Regeln (Wortzahl, Satzlänge, Haken, Hinweis, Wende ...) und acht ehrliche Noten. Unter 19 von 24 oder eine Null: VERWORFEN, neu schreiben. Erst danach Stimme und Szenen.

### Neue Welten
- `s_blase.js`: Stadt in einer Kaugummiblase. Fuge/Haut als eigener Shader (`haut`), Platzen über `l`.
- `s_riese.js`: Dorf auf dem Bauch eines Riesen. `gesicht().set(links, rechts, mund, blickX, blickY)`.
- `s_turmb.js`: Turm mit neuem Start. Nur die ersten 312 Bilder neu gerechnet und vorne eingesetzt.
- `nach.sh key anteil von bis`: sparsames Kontrollblatt mit einem Prozess.
- LatheGeometry: Punkte von außen nach innen, sonst ist die Fläche von oben unsichtbar.

## Korrektur nach Rückmeldung (gilt vor allem Älteren)
Bilder und Animation sind gut, die Geschichten waren zu kindlich. Nachgezählt in den 13 Vorlagen: "war die ganze Zeit im Bild" kommt nur in 3 vor, "Teil 2" in keiner.
- Kein "Teil 2", kein alberner Kliffhänger (Klo, Schluckauf). Die Geschichte endet mit einer trockenen Schlusspointe.
- Kein "Hast du es gesehen?" als Standard. Höchstens ganz selten.
- Thema für Erwachsene: Arbeit, Geld, Schulden, Amt, Chef, Gier, Nachbarn. Absurde Regel, völlig ernst erzählt.
- Weiter 30 bis 40 Sekunden.

## Gemeinsame Bausteine
`p6/stadt.js` enthaelt Figuren, Haeuser und Hilfen fuer alle Folgen. Als Vorlage fuer neue Folgen `s_amt.js`, `s_fliegen.js` und `s_gedanken.js` nehmen.

## Pruefliste Einstieg (Ergebnis Design-Durchsicht 27.12.)
- Schon das allererste Bild muss ohne Ton verstaendlich sein: die Besonderheit (Schweben, Blase, Uhr) sofort zeigen, nicht nur ein Gesicht.
- Schilder und Blasen im ersten Bild ganz im Bild, nichts angeschnitten.
- Wichtige Schilder nie hinter dem Untertitel (ca. 71 % Bildhoehe).
- Hoechstens zwei lesbare Texte gleichzeitig; Blasen im Hintergrund nicht ueberlappen lassen.
- Nicht zweimal hintereinander derselbe Platz mit hellem Gebaeude: pro Folge eigene Farbe und eigener Ort.
- Staub, Schilder und andere Effekte in der Szenenmitte UND kurz vor Schluss ansehen, nicht nur bei .6.

# PUNKTESTAND: unter 80 wird NICHT gepostet (Regel des Nutzers, 27.12.)
`score/score.py <name>` bewertet 0-100. Geeicht an 13 viralen Vorbildern (9 davon 87-97), eigene Videos bis 27.12.: 51-75.
- Schnitt, Tempo, Bewegung und Farbe sind bei uns laengst gleich wie bei den Vorbildern. Es fehlt an der Geschichte und am ersten Bild.
- Bauplan: siehe GESCHICHTEN AB 28.12. ganz oben.
- Zuerst den TEXT bewerten (alles ausser E1-E3 und Messwerten), erst ab voller Story-Note bauen. Nach dem Rendern `messen.py` und das ganze Video neu bewerten.
- Noten 0 / 0.5 / 1, im Zweifel die kleinere. Der Punktestand misst Aehnlichkeit mit viralen Videos, er sagt keine Aufrufe voraus. Nach 5 neuen Posts mit echten Zahlen nacheichen.

## TITELBILD (Pflicht bei jedem Video)
Wunsch des Nutzers (27.12., über den Main-Chat weitergegeben): eigenes, reizvolles Cover im Stil des Videos, nicht nur das erste Bild.
1. Standbild ohne Untertitel: b_<key>.js und kt_<key>.json als <key>cov kopieren (words leer, lw leere Listen, abo 999), dann `node rk.js <key>cov prev n n+1 .7`.
2. `Y=290 python cover/cover.py bild.jpg cover/<key>.png "WAS IST" "*HINTER" "DEM TOR?"` (Frage, höchstens 3 Zeilen, `*` = gelb).
3. `bash cover/anhang.sh <key>` hängt es als letzte 3 Bilder an und nennt den Offset. Hochgeladen wird buf/<key>_c.mp4.
4. Buffer: assets [{"video":{"id":"...","metadata":{"thumbnailOffset":<ms>}}}]

## NEUE FOLGEN AB 80 PUNKTEN (27.12.)
Das Tor 93 (gepostet 27.12. 18:15, TikTok 7724033343800544551), Der Buergermeister ist weg 96 (geplant 28.12. 18:30), Bis Freitag 89,5 (geplant 28.12. 21:30). Nach 5 neuen Posts Punkte mit echten Zahlen abgleichen.
Vorlagen: s_tor.js (Riesentor, Seilreihen, Goldkammer), s_weg.js (Tresor, unsichtbare Leute nur aus Kleidung, Kueche, Mehlwolken, Farbe), s_freitag.js (Riesenkugel, Strickdecke, Nachtszene oben).
Warteschlange: warte.sh <key> (nur ein Rendern gleichzeitig). Danach score/abnahme.sh <key>, Noten in score/anlegen.py eintragen, cover/anhang.sh <key>.
Der Knopf 87 (geplant 28.12. 9:42), Die Katze 90,5 (geplant 28.12. 13:01). Vorlagen: s_knopf.js (Riesenknopf, Schnee, Feuer-Instanzen `feuer`), s_katze.js (Riesenkatze mit Fell `buesch`, Hund, Fische, Zzz).
STIMME: nur mit stimme.sh <key...> starten und dabei hoechstens eine kleine Vorschau rendern, sonst beendet das System sie wegen Speichermangel (27.12. zweimal).

## Eingeplant Mo 28.12.2026 (deutsche Zeit)
- 9:42 Die Zahl 6b31e57631208f43e1d7a1c2 (90)
- 13:01 Zehn Minuten 6b31e592463a1e3678b54543 (82,5)
- 18:30 Die Luege 6b31f5a165381f754b8b5b49 (85)
- 21:30 Das Klopfen 6b31f0d77b4f623d92c6287d (83)
- Als Entwurf zurueckgelegt: Knopf, Katze, Buergermeister weg, Bis Freitag

## Eingeplant Di 29.12.2026 (deutsche Zeit): 2 erfundene gegen 2 wahre Geschichten
- 6:30 Der Stein (erfunden) 6b32fedcf01cea63a0beb7f4 (80, knapp) - gepostet
- 15:45 Der Mann, der den Eiffelturm verkaufte (wahr) 6b33c4c383506ddaddc432cf (83) - Platz 12:30 verpasst, Sitzung stand still
- 18:30 Erinnerungen zu verkaufen (erfunden) 6b33c4c58c7ad6599fc9b4e8 (87,5)
- 22:44 54 Jahre fuer einen Marathon (wahr) 6b33c4c8131484acae0112d6 (84)
- Zahlen vom Montag am 29.12. 15:35: Zahl 219, Zehn 287, Luege 264 Aufrufe. Faktenvideos 23.-25.12.: 3.900-5.200. Der hohe Punktestand hat bisher KEINE Aufrufe gebracht.
- Lehre: jedes Video sofort nach dem Hochladen einplanen, nicht sammeln. Die Sitzung kann stundenlang stillstehen.

# NEUE REGELN AB 30.12.2026 (Nutzer, 29.12.)
- HAUPTFIGUR in JEDEM Video: `held()` aus p6/figur.js (Riesentolle mit oranger Straehne, schwarzer Anzug, uebergrosse orange Krawatte). Nur die normale Seite, Monsterseite nur, wenn sie zur Geschichte gehoert. Details: Ordner figur.
- GESCHICHTEN: virale Vorlage nehmen, Setting umdrehen, mit eigenen Worten und eigener Stimme neu erzaehlen. Keine fremden Figuren, Bilder, Stimmen oder Lieder.
- POSTEN: Der Nutzer postet selbst. Fertige Videos mit Text und Uhrzeit (deutsch und Thai) in den Chat schicken, NICHT mehr in Buffer einplanen.
- Schon benutzte Vorlagen: Hals (hals), Schluessel (tueren), Geldberg/shared (eilen), Heuhaufen (stroh), rote Fussspuren (spur), Kommentarfeld (sterne), Koerpertausch (leben), Radierer/Bleistift (aber). Aelter und aehnlich: Ozean-Stoepsel (stoepsel), Tor (tor).
- Bausteine in p6/bau4.js: Sprechblase, lange Haelse, Haufen (Geld, Gold, Schluessel), Kuh, Koenig, Krone, Tuerenwelt, Riesenschrift am Huegel, Blumen, Herzen, Klopapier/Bagger in s_stroh.js.
- Gesicht der Hauptfigur wegen der hohen Tolle tiefer ins Bild nehmen: Blickpunkt der Kamera etwa bei y 4.0 bis 4.5, damit der Untertitel unter dem Kinn sitzt.
- Speicher: neben der Stimmaufnahme hoechstens 2 kleine Vorschauen gleichzeitig.

### Geliefert für Mi 30.12.2026 (Nutzer postet selbst)
- hals 87,5 Punkte, 6:40 deutsch / 12:40 Thai, geliefert
- tueren 92,5 Punkte, 12:30 deutsch / 18:30 Thai, geliefert
- eilen 89 Punkte, 15:30 deutsch / 21:30 Thai, geliefert
- stroh 90,5 Punkte, 18:30 deutsch / 0:30 Thai (Do), geliefert. Achtung: Wendung (Strohhalm im Haar) liegt nah an "war die ganze Zeit da", so nicht wiederholen.

### Zahlen, gemessen 29.12. 21:35 deutsch (öffentliche Aufrufe)
Klopfen 215 (25 h alt), Stein 224 (16 h), Eiffelturm 173 (7 h), Erinnerungen 204 (4 h). Alle Videos seit 28.12. bleiben bei 170 bis 290; die Punkte sagen die Aufrufe nicht voraus.

### 30.12.: vier Folgen fuer den 31.12.
`p6/bau5.js`: Fussspuren (`spuren`), Sterne ueber Koepfen (`mitS`, `sterne`), Zettel, Fernseher, Huette, Klavier, Krankenbett, Riesenwort zum Durchstreichen (`rwort`), Bleistift, Muellsack. Bettenfeld: `feld` in s_leben.js.
Regel: kein Schild im Bild, das die Pointe vorher verraet. Erscheinende Blasen an das Wort koppeln (`o.at('wort')`), nicht an Prozent der Szene.
Geliefert (nur Chat, nichts geplant): spur 87 (40,0 s, 6:40), sterne 87,5 (39,7 s, 12:30), leben 84,5 (40,4 s, 15:30), aber 83,5 (39,2 s, 18:30). spur und leben mit `TP=1.15 bash kette.sh <key>` gebaut, sonst laenger als 41 s.
Zahlen am 30.12. 21:20: Klopfen 215, Stein 224, Eiffelturm 247, Erinnerungen 210, Marathon 232; 22 Follower. Die Punkte sagen die Aufrufe bisher nicht voraus.
Noch freie Vorlagen: Untergrund/Fenster, Pflanzentiere, Matratzen/Erbse, Mond putzen, Haimaul, Gold im Meer.

### 31.12.: vier Folgen fuer Fr 1.1.2027 (nur Chat, nichts in Buffer geplant)
- ich 82 (37,8 s, 12:00 deutsch / 18:00 Thai), haare 80,5 (39,1 s, 15:00 / 21:00), angst 80 (36,6 s, 17:30 / 23:30), lampe 87,5 (39,2 s, 20:00 / 2:00 Sa)
- `p6/bau6.js`: Lampe ueber dem Kopf (`lampe`), Huhn, sportlicher Doppelgaenger (`fit`), Glatzen (`kahl`), Locke, Muetze, Rasierer, Kuehlschrank, Toaster, Haltestelle, Waschmaschine
- Vorschau: `p6/einzel.sh key anteil szene szene ...` (eine nach der anderen). `blatt.sh` startet je Bereich einen eigenen Browser: neben der Stimme NICHT benutzen, sonst bricht die Stimme wegen Speicher ab.
- Einzelne Teile nachbessern: `WEITER=1` setzen, nur die betroffenen Dateien in p6/teile loeschen, dann warte.sh, abnahme.sh, anhang.sh.
- Herzen (`herzen`) brauchen depthWrite:false, sonst stanzen sie Loecher in Sprechblasen.
- Die Stimme verschluckt "an Neujahr" und "Tuer stand seiner"; so geht es: "Am ersten Januar", "Und vor der Tuer stand: seiner."
- Beschreibung im Chat: im Kopierblock NUR die Beschreibung, nie die Uhrzeit.

## KURZFORMAT AB 2.1.2027 (Ziel des Nutzers: 50 % sehen das ganze Video)
- `score/simul.py` schaetzt aus unserer echten mittleren Sehdauer (Buffer), wie viele bis zum Ende bleiben. 40 s: typisch 14 %, unsere 6 besten 30 %. 18-20 s: typisch 32-35 %, beste 47-49 %. Das ist eine Schaetzung mit angenommenem Wegwischen von 25-45 % in den ersten 3 s, kein Messwert. Der echte Wert ("Ganzes Video angesehen") steht nur in der TikTok-App.
- Deshalb 45-75 Woerter, 16-23 s, 9-11 Szenen, kurzes Ende (END 1.3). `story.py` laesst beide Laengen zu.
- Erste Fassungen: liste, mauer, schatten, baum, mond, wetter, aufzug, ausrede. Neue Bausteine in `bau7.js` (Tod, Liste, Ziegelmauer, Schatten, Dingbaum, Mond mit Gesicht, Wolke, Sonne, Regenbogen, Hund, Auto, Hochhaus, Treppe, Aufzug, Bank, Telefon).
- Stand 31.12. (Sehdauer/Laenge): Fussspuren 56 %, Nie gelobt 49 %, Zahl 46 %, Tuer 27 %. Meiste Aufrufe: "Ein Wort pro Tag" 5184 bei nur 29 % Sehdauer. Sehdauer allein erklaert die Aufrufe also nicht.

## Nachtrag 1. Januar
- `o.at('wort')` = Sekunden SEIT dem Wort, `o.zeit('wort')` = Zeitpunkt des Wortes in der Szene. Mit `t` nur `o.zeit` vergleichen.
- `c.p` ist vom Motor belegt (eigener Name noetig), `klein()` hat keine Arme.
- `flicken.sh key szene...` setzt einzelne neu gerenderte Szenen in ein fertiges Video ein, `g.sh key zeiten...` zeigt Standbilder.
- Kurze Folgen fertig: Sa 2.1. liste, mauer, baum, mond / So 3.1. schatten, aufzug, wetter, ausrede.
