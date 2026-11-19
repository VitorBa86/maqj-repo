#!/usr/bin/env python3
"""Monta o design system MaqJá em um único HTML autossuficiente.

src.html usa macros:
  {{i:nome}} / {{i:nome:18}}  -> ícone SVG inline (traço Lucide, 24px grid)
  {{img:arquivo}}             -> data URI da foto em assets/arquivo.jpg
  {{logo:full}} {{logo:mark}} {{logo:full-white}} {{logo:mark-white}}

Uso: python3 design-system/build.py  ->  gera public/design-system/index.html
"""
import base64, itertools, pathlib, re

ROOT = pathlib.Path(__file__).parent
SRC = ROOT / "src.html"
OUT = ROOT.parent / "public" / "design-system" / "index.html"  # servido em /design-system/

ICONS = {
    "home": '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>',
    "search": '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    "scan": '<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/>',
    "calendar-check": '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m9 16 2 2 4-4"/>',
    "calendar": '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    "user": '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    "bell": '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    "sliders": '<path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3"/><path d="M14 2v4M8 10v4M16 18v4"/>',
    "map-pin": '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    "star": '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
    "zap": '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
    "clock": '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    "heart": '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    "arrow-left": '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    "arrow-right": '<path d="M5 12h14M12 5l7 7-7 7"/>',
    "chevron-right": '<path d="m9 18 6-6-6-6"/>',
    "chevron-left": '<path d="m15 18-6-6 6-6"/>',
    "chevron-down": '<path d="m6 9 6 6 6-6"/>',
    "x": '<path d="M18 6 6 18M6 6l12 12"/>',
    "check": '<path d="M20 6 9 17l-5-5"/>',
    "eye": '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    "lock": '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    "at-sign": '<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/>',
    "mail": '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    "smartphone": '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M12 18h.01"/>',
    "truck": '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62L18.3 9.38a1 1 0 0 0-.78-.38H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
    "message": '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    "navigation": '<path d="m3 11 19-9-9 19-2-8-8-2z"/>',
    "wrench": '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    "credit-card": '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
    "settings": '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    "help": '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="m4.93 4.93 4.24 4.24M14.83 9.17l4.24-4.24M14.83 14.83l4.24 4.24M9.17 14.83l-4.24 4.24"/>',
    "log-out": '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
    "shield-check": '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    "pencil": '<path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
    "info": '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    "plus": '<path d="M12 5v14M5 12h14"/>',
    "minus": '<path d="M5 12h14"/>',
    "locate": '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    "share": '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98"/>',
    "alert": '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
    "check-circle": '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    "x-circle": '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/>',
    "qr": '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>',
    "list": '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    "map": '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
    "grid": '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    "filter": '<path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/>',
    "menu": '<path d="M4 6h16M4 12h16M4 18h16"/>',
    "trending-up": '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    "image": '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
    "plus-circle": '<circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/>',
    "gauge": '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
    "fuel": '<path d="M3 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18"/><path d="M2 22h14M15 12h2a2 2 0 0 1 2 2v3a1.5 1.5 0 0 0 3 0V9.5L19 6"/><path d="M6 7h6"/>',
    "id-card": '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="12" r="2"/><path d="M5 16a3 3 0 0 1 6 0M14 10h5M14 14h4"/>',
    # Ícones de categoria desenhados para o MaqJá (traço 1.75)
    "tractor": '<circle cx="7" cy="16.5" r="4.5"/><circle cx="18.5" cy="18" r="3"/><path d="M11.5 16.5h4"/><path d="M3.2 12V7.5h7.3V12"/><path d="M10.5 10.2h7.2V16"/><path d="M14.4 10.2V6.4h1.9v3.8"/><circle cx="7" cy="16.5" r="1.2"/>',
    "sprayer": '<rect x="8.6" y="2.8" width="6.8" height="5.4" rx="2"/><path d="M12 8.2v2.6"/><path d="M2 10.8h20"/><path d="M5.6 11v2.4M12 11v2.4M18.4 11v2.4"/><circle cx="7.6" cy="18.6" r="2.6"/><circle cx="16.4" cy="18.6" r="2.6"/><path d="M7.6 16v-1.6M16.4 16v-1.6"/>',
    "implement": '<path d="M2.2 6.4h16.4a2.4 2.4 0 0 1 2.4 2.4V10"/><path d="M6.4 11.6V6.6M12 11.6V6.6M17.6 11.6V6.6"/><circle cx="6.4" cy="15.4" r="3.4"/><circle cx="12" cy="15.4" r="3.4"/><circle cx="17.6" cy="15.4" r="3.4"/>',
    "harvester": '<path d="M3.4 13V8.2h5.2V13"/><path d="M8.6 10.4h8.2V16"/><circle cx="7" cy="17.4" r="3.4"/><circle cx="17.4" cy="18.4" r="2.4"/><path d="M16.8 12.4h4.6"/><path d="M18.4 12.4v-2.2M21.4 12.4v-2.2"/>',
}
CUSTOM = {"tractor", "sprayer", "implement", "harvester"}


def icon(m):
    name, size = m.group(1), m.group(2)
    if name not in ICONS:
        raise SystemExit(f"ícone desconhecido: {name}")
    sw = "1.75" if name in CUSTOM else "2"
    sz = f' style="width:{size}px;height:{size}px"' if size else ""
    return (f'<svg class="ic"{sz} viewBox="0 0 24 24" fill="none" stroke="currentColor" '
            f'stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
            f'{ICONS[name]}</svg>')


_imgcache = {}
def img(m):
    name = m.group(1)
    if name not in _imgcache:
        data = (ROOT / "assets" / f"{name}.jpg").read_bytes()
        _imgcache[name] = "data:image/jpeg;base64," + base64.b64encode(data).decode()
    return _imgcache[name]


LOGO_RAW = (ROOT / "assets" / "logo.svg").read_text()
LOGO_INNER = re.search(r"<svg[^>]*>(.*)</svg>", LOGO_RAW, re.S).group(1).strip()
_counter = itertools.count(1)

def logo(m):
    kind = m.group(1)
    n = next(_counter)
    inner = LOGO_INNER.replace("paint", f"lg{n}_")
    if kind.endswith("white"):
        inner = re.sub(r'fill="(#[0-9A-Fa-f]{6}|url\(#[^)]+\))"', 'fill="#FFFFFF"', inner)
    vb = "0 0 470 470" if kind.startswith("mark") else "0 0 1374 470"
    return f'<svg class="logo logo-{kind}" viewBox="{vb}" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="MaqJá">{inner}</svg>'


html = SRC.read_text()
html = re.sub(r"\{\{i:([a-z\-]+)(?::(\d+))?\}\}", icon, html)
html = re.sub(r"\{\{img:([a-z\-]+)\}\}", img, html)
html = re.sub(r"\{\{logo:([a-z\-]+)\}\}", logo, html)
left = re.findall(r"\{\{[^}]+\}\}", html)
if left:
    raise SystemExit(f"macros não resolvidas: {left[:5]}")
OUT.write_text(html)
print(f"ok -> {OUT.name} ({len(html)//1024} KB)")
