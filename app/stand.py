#!/usr/bin/env python3
"""Führt neue TikTok-Zahlen mit dem Stand in der App zusammen (Dokument stats/tiktok).
Aufruf: python3 app/stand.py alt.json   (alt.json = bisheriges Dokument, darf fehlen)
Ausgabe: das neue Dokument als eine Zeile JSON, oder "FEHLER: ..." (dann nichts schreiben)."""
import json, os, re, subprocess, sys, time
alt = {}
if len(sys.argv) > 1 and os.path.exists(sys.argv[1]):
    for m in re.finditer(r'\{"at":.*\}|\{"v":.*\}', open(sys.argv[1], encoding="utf8").read()):
        try: d = json.loads(m[0])
        except ValueError: continue
        if isinstance(d.get("v"), dict): alt = d["v"]
aus = subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), "viral.py")], capture_output=True, text=True).stdout
zeile = next((z[5:] for z in aus.splitlines() if z.startswith("APP: ")), None)
if not zeile: sys.exit(print("FEHLER: keine Zahlen von TikTok") or 1)
neu = json.loads(zeile); v = {i: w for i, w in alt.items() if time.time() - (int(i) >> 32) < 30 * 86400}
for i, w in neu["v"].items():
    a = v.get(i, [w[0], 0, 0, 0, 0, 0, ""])
    # Aufrufe, Likes usw. sinken nicht: eine 0 heißt nur "gerade nicht gelesen"
    v[i] = [w[0]] + [max(x, y) for x, y in zip(w[1:6], a[1:6])] + [w[6] or a[6]]
print(json.dumps({"at": neu["at"], "v": v}, ensure_ascii=False, separators=(",", ":")))
