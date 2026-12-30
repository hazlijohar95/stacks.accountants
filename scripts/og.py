"""Draws public/og-*.png, the pictures shown when a page's link is shared.
Run from the project root. Needs fonttools, brotli and rsvg-convert."""
import base64
import json
import math
import subprocess
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

W, H, M = 1200, 630, 72


def text(words, font, weight, x, baseline, size, tracking):
    face = TTFont(f"node_modules/@fontsource-variable/{font}/files/{font}-latin-wght-normal.woff2")
    face = instantiateVariableFont(face, {"wght": weight})
    glyphs, names, scale = face.getGlyphSet(), face.getBestCmap(), size / face["head"].unitsPerEm
    paths = []
    for letter in words:
        name = names[ord(letter)]
        pen = SVGPathPen(glyphs)
        glyphs[name].draw(TransformPen(pen, (scale, 0, 0, -scale, x, baseline)))
        paths.append(pen.getCommands())
        x += glyphs[name].width * scale + tracking * size
    return "".join(paths)


mark = Path("src/logo.svg").read_text()
mark = mark[mark.index(">") + 1 : mark.rindex("</svg>")]
sky = base64.b64encode(subprocess.run(["magick", "src/tax/sky.webp", "-resize", "1200x800", "-quality", "88", "jpg:-"], check=True, capture_output=True).stdout).decode()

digits = [0] * 10
for *_, sen in json.loads(Path("src/data/spending.json").read_text()):
    digits[int(str(sen)[0])] += 1
dots = ""
cell = W / 9
for column in range(W // 12):
    x = column * 12 + 6
    bar = int(x / cell)
    if abs(x - (bar + 0.5) * cell) > cell * 0.42:
        continue
    rows = digits[bar + 1] / max(digits) * 34
    for row in range(math.ceil(rows)):
        dots += f'<circle cx="{x}" cy="{H - 6 - row * 12}" r="{2.3 - row * 0.025:.2f}" opacity="{0.95 - row * 0.019:.2f}"/>'

pages = {
    "accounting": ("Close the books.", "geist", 400, -0.045, "#14130f", '<path fill="#e3f34b" d="M0 0h1200v630H0z"/>'),
    "tax": ("File the return.", "host-grotesk", 500, -0.045, "#fff", f'<image href="data:image/jpeg;base64,{sky}" width="1200" height="800" y="-70"/>'),
    "audit": ("Test the numbers.", "instrument-sans", 500, -0.04, "#fff", f'<path fill="#d2450d" d="M0 0h1200v630H0z"/><g fill="#ffe9d6">{dots}</g>'),
}
for page, (line, font, weight, tracking, ink, ground) in pages.items():
    top = {"accounting": 400, "tax": 560, "audit": 330}[page]
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">{ground}'
        f'<g fill="{ink}" color="{ink}"><g transform="translate({M - 9} {M - 12}) scale(1.4)">{mark}</g>'
        f'<path d="{text(line, font, weight, M - 6, top, 148 if page != "audit" else 134, tracking)}"/></g></svg>'
    )
    subprocess.run(["rsvg-convert", "-w", str(W), "-o", f"public/og-{page}.png"], input=svg.encode(), check=True)
