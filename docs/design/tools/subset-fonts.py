"""Builds src/assets/fonts from the original files of github.com/google/fonts (ofl/archivo, ofl/geistmono).

Run: uv run --no-project --with fonttools --with brotli python docs/design/tools/subset-fonts.py <Archivo.ttf> <GeistMono.ttf>
"""
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

OUT = Path(__file__).resolve().parents[3] / "src/assets/fonts"
ASCII = list(range(0x20, 0x7F))
# Latin-1, the Turkish letters, OE and Y for French, typographic marks, euro, minus, less or equal, greater or equal.
TEXT = ASCII + list(range(0xA0, 0x100)) + [
    0x11E, 0x11F, 0x130, 0x131, 0x15E, 0x15F, 0x152, 0x153, 0x178, 0x2013, 0x2014, 0x2018, 0x2019, 0x201A,
    0x201C, 0x201D, 0x201E, 0x2022, 0x2026, 0x2039, 0x203A, 0x20AC, 0x2212, 0x2264, 0x2265,
]


def build(source: str, name: str, codepoints: list[int], limits: dict | None) -> None:
    font = TTFont(source)
    if limits:
        font = instancer.instantiateVariableFont(font, limits)
    options = subset.Options()
    options.layout_features = ["kern", "liga", "calt", "tnum", "mark", "mkmk", "ccmp", "locl", "case"]
    options.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]  # 13 and 14 keep the license inside the file.
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=codepoints)
    subsetter.subset(font)
    missing = [hex(c) for c in codepoints if c not in font.getBestCmap()]
    if missing:
        raise SystemExit(f"{name} lacks {missing}")
    font.flavor = "woff2"
    target = OUT / f"{name}.woff2"
    font.save(target)
    print(target.name, target.stat().st_size, "bytes")


build(sys.argv[1], "archivo", TEXT, {"wght": (400, 700), "wdth": (75, 125)})
build(sys.argv[2], "geist-mono", ASCII, None)
