#!/usr/bin/env python3
"""Build FairyHost-standalone.html: one file with every picture built in.

Usage (from the FairyHost folder):
    python3 tools/build_standalone.py
It reads app/index.html, app/img/* and app/fonts/*, and writes FairyHost-standalone.html.\nThe result needs no internet: pictures and fonts are built in.
"""
import base64, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = os.path.join(ROOT, "app")
IMG = os.path.join(APP, "img")
OUT = os.path.join(ROOT, "FairyHost-standalone.html")
ICON = os.path.join(ROOT, "reference", "app-icon-180.png")

def data_uri(path):
    mime = "font/woff2" if path.endswith(".woff2") else "image/webp" if path.endswith(".webp") else "image/png"
    return f"data:{mime};base64," + base64.b64encode(open(path, "rb").read()).decode()

s = open(os.path.join(APP, "index.html"), encoding="utf-8").read()
imgs = {f: data_uri(os.path.join(IMG, f)) for f in sorted(os.listdir(IMG))}

old = "const IMGS=n=>'img/'+n;"
if s.count(old) != 1:
    sys.exit("Could not find the IMGS line in app/index.html")
s = s.replace(old, "const IMGD=" + json.dumps(imgs) + ";const IMGS=n=>IMGD[n]||'';")
s = s.replace('src="img/m-splash.webp"', 'src="' + imgs["m-splash.webp"] + '"')
# Fonts: build them in, so the file looks right with no internet at all
FONTS = os.path.join(APP, "fonts")
for f in sorted(os.listdir(FONTS)) if os.path.isdir(FONTS) else []:
    if f.endswith(".woff2"):
        s = s.replace(f'url("fonts/{f}")', f'url("{data_uri(os.path.join(FONTS, f))}")')
if 'url("fonts/' in s:
    sys.exit("A font file referenced in app/index.html is missing from app/fonts")
import re
s = re.sub(r'<link rel="preconnect" href="https://fonts.googleapis.com">\s*<link href="https://fonts.googleapis.com/css2[^"]*" rel="stylesheet">\s*', '', s)
if "fonts.googleapis.com" in s:
    sys.exit("Could not remove the online font link")
if os.path.exists(ICON):
    icon = data_uri(ICON)
    s = s.replace("<title>FairyHost</title>",
                  f'<title>FairyHost</title>\n<meta name="theme-color" content="#fcebf2">\n'
                  f'<link rel="icon" type="image/png" href="{icon}">\n<link rel="apple-touch-icon" href="{icon}">', 1)
open(OUT, "w", encoding="utf-8").write(s)
print(f"Wrote {OUT} ({len(s)//1024} KB)")
