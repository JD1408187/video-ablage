# Neuer Stil (Riesen-Ei): so entsteht eine Folge

Ordner im Scratchpad: `p6` (Bild), `v6` (Stimme/Mischung), `v4/texte.py` (Texte), `v5/mess.py`. Fehlen sie, von hier kopieren.

Neuer Container: `npm i three@0.188 esbuild` in p6; Python-Umgebung `qv` mit qwen-tts, faster-whisper, librosa, soundfile, praat-parselmouth, speechmos, onnxruntime.
Modelle von Hugging Face: Qwen3-TTS-12Hz-1.7B-Base (Erzähler), -VoiceDesign (Rollen), faster-whisper-small. Nie zwei Stimm-Läufe gleichzeitig (Speicher).

1. Text: `F['<key>']` in `v4/texte.py`, Zeilen `(rolle, satz)`, 'n' = Erzähler, sonst Rolle (in `v6/rollen.py` unter D und Z anlegen und Folge in die Schleife). Für 61 bis 75 s etwa 200 bis 230 Wörter.
2. Stimme (im Scratchpad): `HF_HUB_OFFLINE=1 qv/bin/python v6/sprech.py <key>`, danach `v6/rollen.py`.
3. Bild: `p6/s_<key>.js`, Einstellungen `/*n*/[zeile,wort,setup,draw]`, Bausteine in `e1.js` und `e2.js`. Erst mit geschätzten Zeiten `kt_<key>.json` ansehen.
   `npx esbuild s_<key>.js --bundle --outfile=b_<key>.js --format=iife`, `node rk.js <key> prev A B`, `sheet.sh`.
4. Ton: `v6/mix.py <key>` schreibt `p6/kt_<key>.json` und `p6/ak_<key>_*.wav`. Pausen, Effekte (E_) und leise Musikstellen (senk) stehen für 'ei' fest im Skript, je Folge anpassen.
5. Fertig: `p6/rend.sh <key> 4`, dann Bildzahl, Bildbogen, Lautheit (-14 LUFS) und Transkript prüfen.

Regeln: keine Wusch-Geräusche, einmal "Folg mir", Cliffhanger, keine fremden Figuren oder Stimmen.
