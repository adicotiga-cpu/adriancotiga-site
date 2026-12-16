"""Generează index.html din photos.txt (album lățime înălțime cale-smugmug). Imaginile sunt în img/full (2000px) și img/thumb (800px)."""
LAB = {"Venetia_2026": "veneția · 2026", "Film2026": "2026", "Italy_On_Film_2026": "italia · 2026", "Film_Italy_2026": "italia · 2026",
       "Film_iulie_2026": "2026", "Film_2019": "2019", "FILM_2023": "2023", "FILM": "film"}

from PIL import Image

def url(p, size):
    key = next(s for s in p.split("/") if s.startswith("i-"))[2:].lower()
    return f"img/{'full' if size == 'X2' else 'thumb'}/{key}.jpg"

def dims(p):
    return Image.open(url(p, "L")).size

rows = [l.split() for l in open("photos.txt") if l.strip()]
figs = "\n".join(
    f'<figure data-full="{url(p,"X2")}"><img src="{url(p,"L")}" width="{dims(p)[0]}" height="{dims(p)[1]}" loading="lazy" '
    f'alt="fotografie pe film, {LAB[a]}"><figcaption><span>{n:02d}</span><span>{LAB[a]}</span></figcaption></figure>'
    for n, (a, w, h, p) in enumerate(rows, 1))

html = f'''<!doctype html><html lang="ro"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>adrian cotiga — fotograf pe film</title><meta name="description" content="adrian cotiga — fotografie pe film"><meta name="claude:search" content="Film photography portfolio site: a minimal grid of analog photos on an off-white background with small lowercase monospace captions. Click a photo to view it large and step through with arrow keys."><meta name="theme-color" content="#fcfcfa"><link rel="stylesheet" href="style.css"></head><body>
<header><a href="index.html">adrian cotiga</a><nav><a href="index.html" class="on">works</a><a href="info.html">info</a></nav></header>
<p class="meta">fotografie pe film · {len(rows)} cadre</p>
<main class="grid">
{figs}
</main>
<footer>© adrian cotiga</footer>
<div id="lb"><img alt=""><div class="bar"><span id="cap"></span><span><button id="pv" aria-label="anterioara">←</button><button id="nx" aria-label="următoarea">→</button><button id="cl">închide</button></span></div></div>
<script src="lightbox.js"></script></body></html>
'''
open("index.html", "w").write(html)
print(len(rows), "fotografii")
