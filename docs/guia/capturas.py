"""Hace las capturas de la guía con el modo demo. Uso: python3 capturas.py RUTA_DE_DIPDESK (necesita playwright)"""
import json, os, re, shutil, subprocess, sys, tempfile
from playwright.sync_api import sync_playwright
aqui = os.path.dirname(os.path.abspath(__file__)); img = os.path.join(aqui, "img"); W, H = 1340, 790
tmp = tempfile.mkdtemp(); out = os.path.join(tmp, "out"); os.environ["DIPDESK_NO_BLE"] = "1"
app = subprocess.Popen([sys.argv[1], "-serve", "-data", os.path.join(tmp, "datos"), "-out", out], stdout=subprocess.PIPE, text=True)
url = re.search(r"http\S+", app.stdout.readline()).group(); datos = {}
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(viewport={"width": W, "height": H}, device_scale_factor=1.5, bypass_csp=True)
    js, wait = pg.evaluate, pg.wait_for_timeout
    until = lambda c: pg.wait_for_function(c, timeout=90000)
    def shot(n, h=H, top=0): js("()=>{document.getElementById('toast').className='';mouse=null;tipSync()}"); wait(80); pg.screenshot(path=f"{img}/{n}.png", clip={"x": 0, "y": top, "width": W, "height": h})
    def att(p): js("p=>api('attach',{part:p}).then(refresh)", p); js("restart()")
    def ver(v, ms=2500): js("v=>show(v)", v); wait(ms)
    def mide(): wait(200); pg.get_by_role("button", name="MEDIR", exact=True).click(); wait(300); until("()=>!busy&&!(wiz&&wiz.busy)"); wait(200)
    def marcas(n, sel):  # centro del borde izquierdo o derecho de cada elemento, en % de la captura
        datos[n] = js("""l=>l.map(([s,dx,dy])=>{const e=typeof s==='string'?document.querySelector(s):null,r=e.getBoundingClientRect();return [(dx==='c'?r.left+r.width/2:dx<0?r.left+dx:r.left+dx)/innerWidth*100,(r.top+r.height/2+(dy||0))/innerHeight*100]})""", sel)
    pg.goto(url); wait(2000); js("save({ports:0}).catch(()=>{})"); shot("conectar")
    js("connect('demo')"); wait(2500); datos["bandas"] = js("S.bands.map(b=>[b.name,b.group,b.lo,b.hi])")
    def calibra(sel, foto=False):
        js(f"calSel={sel};calThru=true;show('cal')"); wait(300); js("VIEWS.cal.begin()"); wait(700)
        for i, p in enumerate(["open", "short", "load", "thru"]):
            att(p); wait(200)
            if foto and i == 1: shot("calpaso", 560)
            mide()
    calibra(0, True); calibra(1); js("wiz=null;calSel=0;calThru=false;show('cal',true)"); wait(300); shot("calibrar", 560)
    att("antenna"); ver("check"); shot("antena")
    marcas("ventana", [["#side nav button:nth-child(3)", 190], ["#status .q", 30], ["#status button.acc", "c"], ["#status button.good", "c"], ["#side .dev b", 200], ["#keys .gap", 40]])
    marcas("antena", [["#screen .hero .side", -14], ["#screen .row:nth-of-type(2)", 170], ["#screen .row:nth-of-type(3)", 170], ["#screen .row:nth-of-type(4)", 170], ["#screen .row:nth-of-type(5)", 170], ["#screen .row:nth-of-type(6)", 190], ["#screen .row:nth-of-type(8)", 190], ["#screen .trim", 246]])
    pg.mouse.move(1120, 300); wait(400); pg.screenshot(path=f"{img}/raton.png"); pg.mouse.move(5, 780)
    js("VIEWS.check.report()"); wait(1500); rep = sorted(f for f in os.listdir(out) if f.endswith(".png")); shutil.copy(os.path.join(out, rep[-1]), f"{img}/informe.png")
    s1p = js("""()=>{const l=['! dipolo antes de acortar','# HZ S RI R 50'];last.s11.forEach((g,i)=>l.push(Math.round(freqOf(last,i)*.994)+' '+g[0]+' '+g[1]));return l.join('\\n')}""")
    js("VIEWS.check.save()"); wait(500); js("api('results').then(r=>console.log(r))"); ver("saved", 500)
    e = pg.locator("#screen .item input[type=text], #screen .item input:not([type])").first; e.fill("Dipolo de 20m, antes de acortar"); e.press("Enter"); wait(300); shot("guardados", 250)
    js("t=>api('file',{do:'ref',name:'dipolo-antes.s1p',text:t}).then(refresh)", s1p); ver("check"); shot("referencia"); js("clearRef()"); wait(400)
    js("save({chartLo:3e6,chartHi:31e6}).then(()=>{kind='swr';show('charts')})"); wait(2500)
    js("save({chartLo:0,chartHi:0}).then(()=>{kind='smith';show('charts')})"); wait(2500); shot("graficas"); js("kind='swr'")
    js("show('multi')"); js("VIEWS.multi.scanList()"); wait(500); until("()=>mNow<0&&!busy"); wait(300); shot("multi")
    js("VIEWS.multi.open('sweep')"); wait(600); until("()=>!busy"); wait(800); shot("unico")
    ver("tune", 6000); shot("sintonia")
    att("cable-open"); ver("cable", 400); mide(); shot("cable", 790)
    ver("coax", 400); js("cx.len='15.24';show('coax',true)"); mide(); att("cable-short"); mide(); shot("coax", 420)
    att("bandpass"); js("save({filterLo:8e6,filterHi:22e6}).then(()=>show('filter'))"); wait(3000); shot("filtro")
    ver("loss", 500); js("VIEWS.loss.wide(true)"); wait(3000); shot("perdida"); js("VIEWS.loss.wide(false)"); wait(300)
    att("choke"); ver("choke", 900); js("VIEWS.choke.run('measure')"); until("()=>!ckBusy&&ck.rows.some(r=>r.state==1)"); wait(400); shot("choque")
    ver("settings", 500); js("document.querySelectorAll('#screen small, #screen .muted').forEach(e=>{if(/\\/tmp\\//.test(e.textContent)&&!e.children.length)e.textContent=e.textContent.replace(/\\/tmp\\S*out/,'Documentos/DipDesk').replace(/\\/tmp\\S*/,'AppData/Roaming/DipDesk')})"); shot("ajustes")
    ver("dup", 800); pg.get_by_role("button", name="CALIBRAR", exact=True).click(); wait(800)
    for i, p in enumerate(["open", "short", "load", "thru"]):
        att(p); wait(200)
        if i == 3: shot("dup-cal", 520)
        mide()
    pg.get_by_role("button", name="VOLVER AL DUPLEXOR").click(); js("save({avg:4})"); att("dup-tx"); wait(6000); shot("dup-tx")
    marcas("duplexor", [["#dpl", 100], [".hero.duo > div:nth-child(2) label", 128], ["#dbr", -20], ["#dtx", -20], ["#dw-l", 112], ["#dz-l", 60], ["#keys button:nth-child(2)", "c", -26], ["#keys button:last-child", "c", -26]])
    js("VIEWS.dup.note()"); wait(300); js("VIEWS.dup.branch(1)"); att("dup-rx"); wait(6000); shot("dup-rx")
    js("VIEWS.dup.report('duplexor')"); wait(1500); rep = [f for f in os.listdir(out) if "duplexor" in f and f.endswith(".png")]; shutil.copy(os.path.join(out, sorted(rep)[-1]), f"{img}/dup-informe.png")
    js("t=>api('file',{do:'open',name:'dipolo-antes.s1p',text:t}).then(refresh)", s1p); wait(300); ver("charts"); shot("archivo")
    b.close()
app.terminate(); json.dump(datos, open(os.path.join(aqui, "datos.json"), "w"), ensure_ascii=False)
from PIL import Image
for f in os.listdir(img):
    im = Image.open(f"{img}/{f}").convert("RGB")
    if im.width > 2010: im = im.resize((2010, round(im.height * 2010 / im.width)), Image.LANCZOS)
    im.quantize(256, dither=Image.Dither.NONE).save(f"{img}/{f}")
print(sorted(os.listdir(img)))
