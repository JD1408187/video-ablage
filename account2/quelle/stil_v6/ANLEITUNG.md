# Neuer Stil (Riesen-Ei): so entsteht eine Folge

Ordner im Scratchpad: `p6` (Bild), `v6` (Stimme/Mischung), `v7` (Kinderstimme, Musik in `v7/km`), `v4/texte.py` (Texte), `v5/mess.py`, `buf` (fertige Videos). Fehlen sie, von hier kopieren.

Neuer Container: `npm i three@0.188 esbuild` in p6; Python-Umgebung `qv` mit qwen-tts, faster-whisper, librosa, soundfile, praat-parselmouth, speechmos, onnxruntime.
Modelle von Hugging Face: Qwen3-TTS-12Hz-1.7B-Base (Erzähler), -VoiceDesign (Rollen), faster-whisper-small. Nie zwei Stimm-Läufe gleichzeitig (Speicher).
Musik: Kevin MacLeod von incompetech.com (CC BY 4.0), `Quirky_Dog.mp3` nach `v7/km`. Name muss in die Caption.

1. Text: `F['<key>']` in `v4/texte.py`, Zeilen `(rolle, satz)`, 'n' = Erzähler Ben, sonst Rolle. Etwa 135 bis 180 Wörter = 40 bis 55 s.
2. Stimme: `HF_HUB_OFFLINE=1 qv/bin/python v6/sprech.py <key>`, danach `v6/rollen_n.py <key>` (Rollen: D und Z im Skript). Stimmprobe ist `v8/d_a1.wav` (eigene künstliche Männerstimme, kein echter Mensch, 126 Hz). `mix.py` spielt sie über `v8/hoch.py` schneller und dadurch höher ab (172 Hz), wie bei den Vorbildern. Die Kinderstimme `v7/K4.wav` war dem Nutzer zu kindlich.
3. Bild: `p6/s_<key>.js` = `kopf.js` + Einstellungen `/*n*/[zeile,wort,setup,draw]`. Bausteine in `e1.js`, `e2.js`; Beispiele `s_ei`, `s_ei2`, `s_tanz`, `s_stoepsel`. Nest ausblenden: `nest.visible=false`.
   Vorschau ohne Ton: `python3 falsch_kt.py <key>`, `npx esbuild s_<key>.js --bundle --outfile=b_<key>.js --format=iife`, `node rk.js <key> prev A B [0..1]`, `bash bogen.sh <key> <von> <anzahl> [frac]`.
4. Ton: `v6/f_<key>.py` (Pausen GAP, Musik MU, Effekte E_, leise Stellen S_), dann `v6/mix.py <key>`. Schreibt `p6/kt_<key>.json` und `p6/ak_<key>_*.wav`, gleicht die Stimmhöhe der Blöcke an.
5. Fertig: `bash v6/fertig.sh <key> 4` (rendern, -14 LUFS, `buf/<key>.mp4`), dann Bildzahl, Bildbogen und Transkript (`v6/text.py`) prüfen.

Regeln: keine Wusch-Geräusche, einmal "Folg mir", Cliffhanger, keine fremden Figuren, Lieder oder Stimmen.
