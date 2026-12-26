#!/usr/bin/env python3
"""Aplica la traducción al español sobre el código original de DipDesk.
Uso:  python3 traducir.py CARPETA_DEL_CODIGO [--revision 3]
Modifica esa carpeta (usa una copia recién bajada). Avisa de los textos nuevos o cambiados
que todavía no tienen traducción, para añadirlos a interfaz.json o programa.py.
Licencia: GNU GPL v3 o posterior, como DipDesk."""
import json, re, shutil, sys
from pathlib import Path
aqui = Path(__file__).resolve().parent
sys.path.insert(0, str(aqui))
from textos import textos
from programa import GO, SUELTOS, NSI

raiz = Path(sys.argv[1]); rev = sys.argv[sys.argv.index("--revision") + 1] if "--revision" in sys.argv else "3"
UI = json.loads((aqui / "interfaz.json").read_text(encoding="utf-8"))
SIN = set(json.loads((aqui / "sin-traducir.json").read_text(encoding="utf-8")))
usados, nuevos, fallos = set(), [], []

def leer(p): return p.read_bytes().decode("utf-8")
def poner(p, s): p.write_bytes(s.encode("utf-8"))

def aplicar(p, dic, js):
    s = leer(p); out, k = [], 0
    for a, b, t in textos(s, js):
        if t in dic: usados.add(t); out += [s[k:a], dic[t]]; k = b
        elif js and re.search("[A-Za-z]{2}", t) and t not in SIN: nuevos.append((p.name, t))
        elif not js and re.search(r"[A-Za-z]{2,}'?[a-z]* [a-z%]+ [a-z%]", t) and t not in SIN: nuevos.append((p.name, t))
    poner(p, "".join(out) + s[k:])

if ".es" in leer(raiz / "server.go").split("appVersion", 1)[1][:30]: sys.exit("Esta carpeta ya está traducida.")
for f in ("charts.js", "app.js", "views.js"): aplicar(raiz / "ui" / f, UI, True)
for p in sorted(raiz.glob("*.go")):
    if not p.name.endswith("_test.go"): aplicar(p, GO, False)
for f, a, b in SUELTOS:
    p = raiz / f; s = leer(p)
    if a not in s: fallos.append((f, a)); continue
    poner(p, s.replace(a, b))
shutil.copytree(aqui / "extra", raiz, dirs_exist_ok=True)   # el modo Duplexor
p = raiz / "server.go"; poner(p, re.sub(r'(appVersion = ")([\d.]+)"', rf'\g<1>\g<2>.es{rev}"', leer(p)))
p = raiz / "installer" / "dipdesk.nsi"; s = leer(p)
for a, b in NSI.items():
    if f'"{a}"' not in s: fallos.append(("dipdesk.nsi", a))
    s = s.replace(f'"{a}"', f'"{b}"')
s = s.replace('VIProductVersion "${VERSION}.0"', '!searchreplace VERNUM "${VERSION}" ".es" "."\nVIProductVersion "${VERNUM}"')
poner(p, "\ufeff" + s.lstrip("\ufeff"))   # NSIS necesita la marca para leer los acentos

for f, t in nuevos: print(f"SIN TRADUCIR  {f}: {t}")
for f, t in fallos: print(f"YA NO ESTÁ    {f}: {t}")
for t in sorted((set(UI) | set(GO)) - usados): print(f"SIN USO       {t[:90]}")
print(f"{len(usados)} textos traducidos, {len(nuevos)} sin traducir, {len(fallos)} casos sueltos por revisar.")
