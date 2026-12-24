"""Generează index.html din photos.txt (album lățime înălțime cale-smugmug). Imaginile sunt în img/full (2000px) și img/thumb (800px)."""
LAB = {"Venetia_2026": "venice · 2026", "Film2026": "2026", "Italy_On_Film_2026": "italy · 2026", "Film_Italy_2026": "italy · 2026",
       "Film_iulie_2026": "2026", "Film_2019": "2019", "FILM_2023": "2023", "FILM": "film"}

from PIL import Image

def url(p, size):
    key = next(s for s in p.split("/") if s.startswith("i-"))[2:].lower()
    return f"img/{'full' if size == 'X2' else 'thumb'}/{key}.jpg"

def dims(p):
    return Image.open(url(p, "L")).size

# pozele care există și pe Stocksy: cheie smugmug -> pagina lor de licențiere
STOCKSY = dict(l.split() for l in open("stocksy.txt") if l.strip())

def lic(p):
    k = next(s for s in p.split("/") if s.startswith("i-"))[2:].lower()
    return f' data-stocksy="https://www.stocksy.com/{STOCKSY[k]}"' if k in STOCKSY else ""

rows = [l.split() for l in open("photos.txt") if l.strip()]
figs = "\n".join(
    f'<figure data-full="{url(p,"X2")}"{lic(p)}><img src="{url(p,"L")}" width="{dims(p)[0]}" height="{dims(p)[1]}" loading="lazy" decoding="async" '
    f'alt="film photograph, {LAB[a]}"><figcaption><span>{n:02d}</span><span>{LAB[a]}</span></figcaption></figure>'
    for n, (a, w, h, p) in enumerate(rows, 1))

HERO = "i-DbkGv2v"  # poza de deschidere aleasă de Adi (coasta, 2023)
hero = next(p for a_, w_, h_, p in rows if HERO in p)
hk = next(x for x in hero.split("/") if x.startswith("i-"))
hl = next(LAB[a_] for a_, w_, h_, p in rows if p == hero)
html = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>adrian cotiga — film photographer</title><meta name="description" content="adrian cotiga — film photography"><meta name="claude:search" content="Film photography portfolio site: one photo fills the screen under a small header; swiping or scrolling up shrinks it into a neat three-column grid of thumbnails, and pulling down at the top brings it back. Tapping a thumbnail opens a full-screen viewer that slides between photos.">
<meta name="theme-color" content="#f1f1ef"><link rel="stylesheet" href="style.css?v=18"><link rel="preload" as="image" href="{url(hero,"X2")}"></head><body class="hero">
<header><a href="index.html">adrian cotiga</a><nav><a href="#" id="toGrid">works</a><a href="info.html">info</a></nav></header>
<section id="hero" data-key="{hk}"><div class="frame"><img src="{url(hero,"X2")}" alt="film photograph"><span id="hint">swipe up — pull back</span></div>
<p class="hcap"><span>{len(rows)} frames · film</span><span>{hl}</span></p></section>
<section id="works"><p class="stats"><span>{len(rows)} frames · film · 2019–2026</span> <a href="https://www.stocksy.com/deer/gallery/love-for-analog-film" rel="noopener">member of <span class="hl">stocksy united</span></a></p><main class="grid">
{figs}
</main><footer>© adrian cotiga</footer></section>
<section id="stage" hidden><img class="cur" alt=""><img class="nxt" alt=""></section>
<div id="hud" hidden><span id="cap"></span><a href="#" id="lic" class="hl" rel="noopener" hidden>license on stocksy</a><span id="ticks"></span><a href="#" id="back">← all frames</a></div>
<script src="vendor/gsap.min.js?v=3.15.1"></script><script src="vendor/Flip.min.js?v=3.15.1"></script><script src="gallery.js?v=16"></script></body></html>
'''
open("index.html", "w").write(html)
print(len(rows), "fotografii")
