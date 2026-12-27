#!/usr/bin/env python3
"""Viral-Alarm: liest öffentliche TikTok-Aufrufe und meldet jede Stufe (10.000, 100.000, 1.000.000) einmal.
Aufruf: python3 viral.py ["Inhalt der letzten MERKEN-Zeile"]   Test: python3 viral.py --test 3000"""
import json, os, re, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor
KONTEN = ["thisorthat_jd", "llmitlessliving"]
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"
DATEI = os.path.expanduser("~/.viral.json")
args = sys.argv[1:]
test = args[0:1] == ["--test"]
STUFEN = [int(args[1])] if test else [10_000, 100_000, 1_000_000]

def hole(url, muster, versuche=6):
    for i in range(versuche):
        s = subprocess.run(["curl", "-s", "-m", "20", "-A", UA, url], capture_output=True).stdout.decode("utf8", "ignore")
        f = re.findall(muster, s)
        if f: return f
        time.sleep(2 + 2 * i)
    return []

stand, neu = {}, True   # "konto/id" -> höchste gemeldete Stufe
if not test and os.path.exists(DATEI):
    stand, neu = json.load(open(DATEI)), False
if not test and args:
    for k, v in re.findall(r"(\w+/\d+):(\d+)", args[0]): stand[k] = max(int(v), stand.get(k, 0))
    neu = False
vorher, zahl = dict(stand), {}
with ThreadPoolExecutor(4) as ex:
    seiten = list(ex.map(lambda k: hole(f"https://www.tiktok.com/embed/@{k}", r'"id":"(\d{15,})"(?:(?!"id":").)*?"playCount":(\d+)'), KONTEN))
    for k, s in zip(KONTEN, seiten):
        for i, v in s: zahl[f"{k}/{i}"] = int(v)
    # ältere bekannte Videos bis 14 Tage einzeln nachsehen (die ID enthält den Zeitpunkt)
    alt = [x for x in stand if x not in zahl and time.time() - (int(x.split("/")[1]) >> 32) < 14 * 86400]
    for x, f in zip(alt, ex.map(lambda x: hole("https://www.tiktok.com/@" + x.replace("/", "/video/"), r'"playCount":"?(\d+)', 3), alt)):
        if f: zahl[x] = int(f[0])
for x, v in sorted(zahl.items(), key=lambda t: -t[1]):
    st = max([s for s in STUFEN if v >= s], default=0)
    if st > stand.get(x, 0): print(f"VIRAL: {v:,}".replace(",", ".") + f" Aufrufe @{x.split('/')[0]} https://www.tiktok.com/@{x.replace('/', '/video/')}")
    stand[x] = max(st, stand.get(x, 0))
grenze = time.time() - 14 * 86400
stand = {x: s for x, s in stand.items() if (int(x.split("/")[1]) >> 32) > grenze}
for k, s in zip(KONTEN, seiten):
    if not s: print(f"FEHLER: @{k} war nicht lesbar")
print(f"{len(zahl)} Videos geprüft, höchster Wert {max(zahl.values(), default=0)}")
if not test:
    json.dump(stand, open(DATEI, "w"))
    if neu: print("OHNE GEDÄCHTNIS")
    if stand != vorher: print("MERKEN: " + " ".join(f"{x}:{s}" for x, s in stand.items()))
