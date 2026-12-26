"""Crea docs/Guia-DipDesk-ES.pdf a partir de guia.html. Necesita playwright y pdftotext. Uso: python3 crear.py"""
import json, os, re, subprocess
from playwright.sync_api import sync_playwright
aqui = os.path.dirname(os.path.abspath(__file__)); raiz = os.path.join(aqui, "..", "..")
leer = lambda *p: open(os.path.join(*p), encoding="utf-8").read()
out, tmp = os.path.join(aqui, "..", "Guia-DipDesk-ES.pdf"), os.path.join(aqui, "_guia.html")
D = json.loads(leer(aqui, "datos.json")); srv = leer(raiz, "server.go")
num = lambda l: "".join(f'<span class="n" style="left:{x:.2f}%;top:{y:.2f}%">{i}</span>' for i, (x, y) in enumerate(l, 1))
mhz = lambda v: f"{v/1e6:.4f}".rstrip("0").rstrip(".")
coax = re.findall(r'\{"([^"]+)", (\.\d+)\}', srv[srv.index("var coaxTable"):srv.index("type lossBand")])
coax = "".join(f"<tr><td>{', '.join(n for n, v in coax if v == k)}</td><td>{float(k):.2f}</td></tr>" for k in sorted({v for _, v in coax}))
tabla = lambda g, t: f'<table class="tight" style="flex:1"><thead><tr><th>{t}</th><th>MHz</th></tr></thead>' + "".join(f"<tr><td>{n}</td><td>{mhz(a)} a {mhz(b)}</td></tr>" for n, q, a, b in D["bandas"] if q == g) + "</table>"
bandas = f'<div style="display:flex;gap:.18in;align-items:flex-start">{tabla(0, "HF")}<div style="flex:1.05">{tabla(1, "VHF / UHF")}{tabla(2, "LoRa / ISM")}</div>{tabla(3, "Otros")}</div>'
# ---- esquemas de conexión del duplexor
T = lambda x, y, t, s=13, w=400, a="middle", c="#000": f'<text x="{x}" y="{y}" font-size="{s}" font-weight="{w}" text-anchor="{a}" fill="{c}">{t}</text>'
caja = lambda x, y, w, h, f="#fff": f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="4" fill="{f}" stroke="#1a1a1a" stroke-width="1.6"/>'
svg = lambda h, s, t: f'<figure class="esq"><svg viewBox="0 0 680 {h}" role="img" aria-label="{t}" font-family="Hyper">{s}</svg></figure>'
def rama(r):
    otro = "RX" if r == "TX" else "TX"; y1 = 62 if r == "TX" else 128; y2 = 190 - y1
    s = caja(20, 40, 150, 110, "#f6f4ec") + T(95, 30, "NanoVNA", 14, 700) + T(158, 67, "PUERTO 1", 13, 700, "end") + T(158, 133, "PUERTO 2", 13, 700, "end")
    s += caja(330, 40, 170, 110, "#f6f4ec") + T(415, 30, "Duplexor", 14, 700) + T(342, 67, "TX", 13, 700, "start") + T(342, 133, "RX", 13, 700, "start") + T(488, 100, "ANT", 13, 700, "end")
    cam = f"M170 62 H330" if r == "TX" else "M170 62 H215 C255 62 245 128 285 128 H330"
    s += f'<path d="{cam}" fill="none" stroke="#e6a500" stroke-width="5"/>' + T(250 if r == "TX" else 222, 52, f"cable 1 a {r}", 13)
    s += f'<path d="M170 128 H190 V178 H540 V95 H500" fill="none" stroke="#1a1a1a" stroke-width="5"/>' + T(415, 170, "cable 2 a ANT", 13)
    yc = 128 if r == "TX" else 62  # la carga, en la boca que no se mide
    s += f'<path d="M330 {yc} H318" stroke="#1a1a1a" stroke-width="3"/>' + caja(268, yc - 12, 50, 24, "#d4161c") + T(293, yc + 5, "50 Ω", 13, 700, c="#fff")
    s += T(560, 62, f"Rama {r}", 16, 700, "start") + T(560, 118, f"pasa {r}", 13, 400, "start", "#0b7a3b") + T(560, 138, f"rechaza {otro}", 13, 400, "start", "#b3141a")
    return svg(188, s, f"PUERTO 1 a {r}, PUERTO 2 a ANT y carga de 50 ohmios en {otro}")
def cal():
    s = ""
    for i, (n, d) in enumerate([("1. ABIERTO", "abierto al final"), ("2. CORTO", "corto al final"), ("3. CARGA", "50 Ω al final"), ("4. THRU", "cable 1 + empalme + cable 2")]):
        x = 8 + i * 168; s += caja(x, 26, 160, 128) + T(x + 80, 18, n, 13, 700) + caja(x + 30, 108, 100, 34, "#f6f4ec") + T(x + 80, 130, "NanoVNA", 12)
        fin = x + 52
        if i < 3:
            s += f'<path d="M{fin} 108 V62" stroke="#e6a500" stroke-width="5"/><path d="M{x+108} 108 V84" stroke="#1a1a1a" stroke-width="5"/>' + caja(fin - 17, 40, 34, 22, ["#fff", "#1a1a1a", "#d4161c"][i]) + T(fin, 56, ["O", "S", "L"][i], 13, 700, c=["#000", "#fff", "#fff"][i])
        else: s += f'<path d="M{fin} 108 V60 H{x+74}" fill="none" stroke="#e6a500" stroke-width="5"/><path d="M{x+108} 108 V60 H{x+88}" fill="none" stroke="#1a1a1a" stroke-width="5"/>' + caja(x + 70, 51, 20, 18, "#8a8576")
        s += T(x + 80, 170, d, 11.5, 400, c="#5e5a4e")
    return svg(178, s, "Los cuatro pasos de la calibración: abierto, corto y carga al final del cable 1, y los dos cables unidos")
src = leer(aqui, "guia.html"); toc = re.findall(r'id="(\w+)" data-toc="([^"]+)" data-sub="([^"]+)"', src)
fuente = "../../ui/fonts/" + next(f for f in sorted(os.listdir(os.path.join(raiz, "ui", "fonts"))) if f.endswith(".woff2"))
css = leer(raiz, "docs", "guide", "guide.css").replace("FONT", fuente).replace("size:Letter;margin:.72in .8in .8in", "size:A4;margin:.68in .72in .74in").replace("DipDesk User Guide", "Guía de DipDesk en español · EA7BW").replace("height:11in", "height:11.69in")
css += ".tight td,.tight th{padding:.038in .09in}.tight{font-size:10pt;line-height:1.3}.esq{margin:.06in 0 .1in}.esq svg{width:100%;display:block}.cover img{top:5.3in}.toc a{padding:.041in .06in}"
def pagina(nums):
    t = "".join(f'<li><a href="#{i}"><span>{a}<em>{b}</em></span><span>{nums.get(i, "")}</span></a></li>' for i, a, b in toc)
    v = dict(css=css, version=re.search(r'appVersion = "([^"]+)"', srv)[1], toc=t, bandas=bandas, coax=coax, ventana=num(D["ventana"]), antena=num(D["antena"]), duplexor=num(D["duplexor"]), esquema_cal=cal(), esquema_tx=rama("TX"), esquema_rx=rama("RX"))
    return re.sub(r"\{\{(\w+)\}\}", lambda m: v[m[1]], src)
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(); nums = {}
    for _ in range(2):
        open(tmp, "w", encoding="utf-8").write(pagina(nums)); g.goto("file://" + tmp); g.evaluate("document.fonts.ready")
        g.pdf(path=out, prefer_css_page_size=True, print_background=True, tagged=True, outline=True)
        txt = subprocess.run(["pdftotext", "-layout", out, "-"], capture_output=True, text=True).stdout.split("\f")
        nums = {i: next(n for n, t in enumerate(txt, 1) if n > 2 and re.search(r"^\s*" + re.escape(a) + r"\s*$", t, re.M)) for i, a, _ in toc}
    b.close()
os.remove(tmp); print(len(txt) - 1, "páginas", nums)
