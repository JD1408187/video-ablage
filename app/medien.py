#!/usr/bin/env python3
"""Holt Bild und Video neuer Buffer-Posts für die App.
Aufruf: python3 app/medien.py posts.json   (Antwort von list_posts mit status scheduled; Ausgabe: neue Dateien für media/)"""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
M = os.path.join(os.path.dirname(os.path.abspath(__file__)), "media")
os.makedirs(M, exist_ok=True)
L = os.path.join(M, "list.json")
liste = json.load(open(L)) if os.path.exists(L) else {"videos": [], "pics": [], "wide": []}
posts = [e["node"] for e in json.load(open(sys.argv[1]))["edges"]]
neu = {}
for n in posts:
    for a in n.get("assets") or []:
        i = a.get("id") or ""
        if re.fullmatch(r"[0-9a-f]{24}", i) and re.fullmatch(r"https://buffer-media-uploads\.s3\.amazonaws\.com/[0-9a-f]+/" + i, a.get("source") or "") and (i not in liste["videos"] or "--neu" in sys.argv):
            neu[i] = (a["source"], (((a.get("video") or {}).get("thumbnailOffset")) or 1500) / 1000)
def lauf(*c): subprocess.run(c, check=True, stdin=subprocess.DEVNULL, timeout=280)
def hol(x):
    i, (u, t) = x
    q, v, b = f"/tmp/{i}.src", f"{M}/{i}.mp4", f"{M}/{i}.jpg"
    try:
        lauf("curl", "-sf", "-m", "120", "-o", q, u)
        w, h = map(int, subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", q], capture_output=True, text=True).stdout.strip().split(",")[:2])
        breit = w > h
        lauf("ffmpeg", "-v", "error", "-y", "-i", q, "-vf", "scale=854:-2" if breit else "scale=480:-2", "-r", "30", "-c:v", "libx264", "-preset", "veryfast", "-crf", "28", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "72k", "-movflags", "+faststart", v)
        lauf("ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", q, "-frames:v", "1", "-vf", "scale=640:-2" if breit else "scale=480:-2", "-q:v", "5", b)
        return i, breit
    except Exception as e:
        print("FEHLER", i, type(e).__name__); return None
    finally:
        if os.path.exists(q): os.remove(q)
with ThreadPoolExecutor(3) as ex: fertig = [r for r in ex.map(hol, neu.items()) if r]
for i, breit in fertig:
    if i not in liste["videos"]: liste["videos"].append(i)
    if breit and i not in liste["wide"]: liste["wide"].append(i)
json.dump(liste, open(L, "w"))
print("NEU:", " ".join(i for i, _ in fertig) or "nichts")
