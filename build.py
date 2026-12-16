"""Generează index.html din photos.txt (album lățime înălțime cale-smugmug). Imaginile sunt în img/full (2000px) și img/thumb (800px)."""
LAB = {"Venetia_2026": "venice · 2026", "Film2026": "2026", "Italy_On_Film_2026": "italy · 2026", "Film_Italy_2026": "italy · 2026",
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
    f'alt="film photograph, {LAB[a]}"><figcaption><span>{n:02d}</span><span>{LAB[a]}</span></figcaption></figure>'
    for n, (a, w, h, p) in enumerate(rows, 1))

html = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>adrian cotiga — film photographer</title><meta name="description" content="adrian cotiga — film photography"><meta name="claude:search" content="Film photography portfolio site: a zoomable wall of photo thumbnails on an off-white background that you pinch, scroll and drag, and a full-screen viewer that slides between photos on scroll, swipe or arrow keys.">
<meta name="theme-color" content="#fcfcfa"><link rel="stylesheet" href="style.css?v=4"></head><body class="field">
<header><a href="index.html">adrian cotiga</a><nav><a href="#" id="toField" class="on">works</a><a href="info.html">info</a></nav></header>
<section id="field"><main id="world" class="grid">
{figs}
</main></section>
<div id="fhud"><span>{len(rows)} frames · film</span><span id="fhint">scroll or pinch to zoom · drag to move · tap a frame</span><span id="zoom"></span></div>
<section id="stage" hidden><img class="cur" alt=""><img class="nxt" alt=""></section>
<div id="hud" hidden><span id="cap"></span><span id="ticks"></span><a href="#" id="back">← all frames</a></div>
<script src="gallery.js?v=4"></script></body></html>
'''
open("index.html", "w").write(html)
print(len(rows), "fotografii")
