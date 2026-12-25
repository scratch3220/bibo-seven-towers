"""Rebuild the single-file edition from the development sources.

Usage: python build.py
Reads index.html, style.css, logger.js, audio.js, game.js, ui.js and the
embedded art already present in the output file, then rewrites
「鼻寶與七座原罪塔.html」 so both editions stay in sync.
"""
import base64
import io
import os
import re

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "鼻寶與七座原罪塔.html")
ASSETS = ["skygate", "moonlake", "glasshall", "heroes-pixel", "bosses-pixel", "minions-pixel"]
SCRIPTS = ["logger.js", "audio.js", "game.js", "ui.js"]


def read(name):
    return io.open(os.path.join(ROOT, name), encoding="utf-8").read()


html = read("index.html")
css = read("style.css").rstrip("\n")
link = '<link rel="stylesheet" href="style.css">'
assert link in html, "index.html lost its stylesheet link"
html = html.replace(link, "<style>\n" + css + "\n</style>")

favicon_path = os.path.join(ROOT, "assets", "favicon.png")
if os.path.exists(favicon_path):
    with open(favicon_path, "rb") as handle:
        favicon = "data:image/png;base64," + base64.b64encode(handle.read()).decode("ascii")
    html = html.replace('href="assets/favicon.png"', 'href="' + favicon + '"')

art_json = ""
if os.path.exists(OUT):
    match = re.search(r"globalThis\.embeddedGameArt = (\{.*?\});", io.open(OUT, encoding="utf-8").read(), flags=re.S)
    if match:
        art_json = match.group(1)
if not art_json:
    parts = []
    for name in ASSETS:
        with open(os.path.join(ROOT, "assets", name + ".png"), "rb") as handle:
            parts.append('"%s":"data:image/png;base64,%s"' % (name, base64.b64encode(handle.read()).decode("ascii")))
    art_json = "{" + ",".join(parts) + "}"

tags = "".join('<script src="%s"></script>\n' % name for name in SCRIPTS)
assert tags in html, "index.html script tags changed; update build.py"
inline = "<script>\nglobalThis.embeddedGameArt = " + art_json + ";\n</script>\n"
inline += "".join("<script>\n" + read(name).rstrip("\n") + "\n</script>\n" for name in SCRIPTS)
html = html.replace(tags, inline)

io.open(OUT, "w", encoding="utf-8", newline="").write(html)
print("built", os.path.basename(OUT), len(html), "chars")
