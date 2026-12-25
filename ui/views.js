"use strict";
// The screens. Each has mount() to build it and update() to refresh readings.

const VIEWS = {};
const put = (id, ...v) => { const e = $(id); if (e) e.replaceChildren(...v.flat().filter((x) => x !== null && x !== undefined && x !== false && x !== 0)); return e; };
const row = (label, id, cls, tip) => h("div.row", { id: id + "-r", "data-tip": tip || false }, h("span", { id: id + "-l" }, label), h("b", { id, className: cls || "" }, "–"));
const box = (label, v, tip = label) => h("div", { "data-tip": tip }, h("span.lbl", label), h("b", v));

// Plain definitions, shown when the mouse rests on a reading
const goal = () => set().ref;
const TIPS = {
  "MARCADOR": () => "La frecuencia a la que corresponden todas estas lecturas: la línea blanca de la gráfica. Haz clic en la gráfica para moverla, o usa las flechas izquierda y derecha. Doble clic para devolverla a su sitio.",
  "ROE": () => "Relación de ondas estacionarias (SWR): lo bien que se adapta la antena al coax y a la radio. 1.00 es perfecta, por debajo de 1.5 es buena y por debajo de 2 sirve para casi todas las radios.",
  "IMPEDANCIA": () => `Lo que la radio ve en la antena, en ohmios. El primer número es la resistencia y el número con j es la reactancia: + es inductiva, − es capacitiva. Lo ideal es acercarse a ${goal()} + j0.`,
  "PÉRDIDA RETORNO": () => "Cuánto más débil es la señal reflejada que la enviada. Cuanto más alta, mejor: 10 dB es una ROE de 1.9 aproximadamente, 14 dB de 1.5 y 20 dB de 1.2.",
  "|Z|": () => `El tamaño de la impedancia en un solo número, con resistencia y reactancia juntas. Que aquí ponga ${goal()} Ω no demuestra que haya buena adaptación, así que mira también la ROE.`,
  "SERIE L": () => "L es inductancia. A esta frecuencia la antena se comporta como una resistencia con una bobina de este valor en serie. Cerca de la resonancia, una antena sencilla que marca L suele estar un poco larga.",
  "SERIE C": () => "C es capacidad. A esta frecuencia la antena se comporta como una resistencia con un condensador de este valor en serie. Cerca de la resonancia, una antena sencilla que marca C suele estar un poco corta.",
  "SERIE L / C": () => "La bobina (L) o el condensador (C) que daría la misma reactancia. «Resonante» significa que casi no hay, que es lo que buscas.",
  "FASE": () => "El ángulo entre resistencia y reactancia. 0° es resistencia pura, + es inductiva y − es capacitiva. Cerca de 0° significa cerca de la resonancia.",
  "Q": () => "La reactancia dividida entre la resistencia a esta frecuencia. Cerca de 0 significa cerca de la resonancia.",
  "ROE EN OBJETIVO": () => "Lo bien que se adapta la antena en la frecuencia que te interesa. 1.00 es perfecta, por debajo de 1.5 es buena y por debajo de 2 sirve para casi todas las radios.",
  "MEJOR ROE": () => "La ROE más baja de este barrido y la frecuencia donde se da, llamada el mínimo. Al cambiar la longitud de la antena, el mínimo sube o baja de frecuencia.",
  "MÁS RESONANTE": () => "El punto de la banda donde la lectura se acerca más a una resistencia pura, y la ROE que hay ahí. En verde es puramente resistiva: la reactancia llega a cero. Se mide en el extremo del coax donde está el NanoVNA, y eso puede desplazarla respecto a la resonancia de la propia antena.",
  "Z EN OBJETIVO": () => `La impedancia en tu frecuencia objetivo: resistencia y después reactancia (el número con j). Lo ideal es acercarse a ${goal()} + j0.`,
  "ANCHO A 2:1": () => "El margen de frecuencias en el que la ROE se queda en 2 o menos. Cuanto más ancho, menos hay que reajustar. «>» significa que se sale del barrido.",
  "EXTREMOS DE BANDA": () => "La ROE al principio y al final de la banda. Si las dos están por debajo de 2, casi todas las radios pueden usar la banda entera.",
  "BANDA": () => "La banda que se está comprobando. Al cambiarla empieza un barrido nuevo y el objetivo pasa a la banda nueva.",
  "OBJETIVO": () => "La frecuencia en la que quieres que funcione la antena. Escríbela, o elige un MODO para usar el plan de bandas.",
  "MODO": () => "Para qué vas a usar la banda, por ejemplo CW o SSB. Cada modo usa una parte distinta, así que esto mueve ahí el objetivo y sombrea esa parte en la gráfica.",
  "AJUSTE": () => "Cuánto hay que cambiar, más o menos, la longitud de la antena para llevar el mínimo a tu objetivo. Cambia poco cada vez y vuelve a medir: añadir hilo es más difícil que cortarlo.",
  "PARECE UN": () => "El tipo de filtro al que se parece esta respuesta. El paso bajo deja pasar las frecuencias bajas, el paso alto las altas, el paso banda un margen, y el de rechazo de banda bloquea un margen.",
  "PÉRD. DE INSERCIÓN": () => "La señal que se pierde por el camino, en la frecuencia que mejor pasa. Cuanto menos, mejor: 0.5 dB pierde un 11 % de la potencia y 3 dB pierde la mitad.",
  "−3 dB, LADO BAJO": () => "La frecuencia inferior donde la potencia que pasa es la mitad de la máxima. Se suele tomar como el límite inferior del filtro.",
  "−3 dB, LADO ALTO": () => "La frecuencia superior donde la potencia que pasa es la mitad de la máxima. Se suele tomar como el límite superior del filtro.",
  "ANCHO": () => "La distancia entre los dos puntos de −3 dB, también llamada ancho de banda.",
  "CENTRO": () => "El punto medio entre los dos puntos de −3 dB.",
  "Q (FILTRO)": () => "La frecuencia central dividida entre el ancho: lo estrecho que es el filtro. Un número más alto es un filtro más estrecho.",
  "MÁXIMO RECHAZO": () => "Lo máximo que bloquea este filtro en todo el barrido. Un número más negativo significa más bloqueo. Por debajo de unos −75 dB es demasiado débil para medirlo con fiabilidad.",
  "PÉRDIDA": () => "Cuánto más débil es la señal en el PUERTO 2 que en el PUERTO 1, en el marcador. 0 dB es toda, 3 dB la mitad de la potencia, 10 dB la décima parte y 20 dB la centésima.",
  "MENOR PÉRDIDA": () => "La frecuencia de este barrido por la que pasa más señal, y cuánta se pierde ahí. En un filtro es su pérdida de inserción.",
  "VISTA": () => "BANDA muestra la banda como la barre Comprobar antena, con media banda a cada lado. AMPLIA va desde un tercio de la frecuencia de la banda hasta el triple, para ver los flancos de un filtro y los armónicos.",
  "BARRIDO": () => "Lo que se está barriendo. La vista AMPLIA no se sale de una calibración con el paso THRU, así que puede quedarse más corta que de un tercio al triple.",
  "dB DEL CHOQUE": () => "Cuánto bloquea el choque en esa banda, medido en el centro de la banda. Más dB hacia abajo es mejor: 30 dB o más es bueno, de 20 a 29 aceptable y menos de 20 poco eficaz.",
  "Z DEL CHOQUE": () => "La impedancia del choque en ese punto, calculada a partir de los dB. 30 dB son unos 3 kΩ, que es un buen choque. Cuanta más, mejor.",
  "GANANCIA S21": () => "Cuánta señal llega del PUERTO 1 al PUERTO 2. 0 dB es toda, −3 dB la mitad de la potencia y −20 dB la centésima parte. Por encima de 0 dB es que se ha amplificado.",
  "FASE S21": () => "Cuánto se ha desplazado la onda de la señal al llegar al PUERTO 2, en grados. Los caminos más largos la desplazan más.",
  "ROE S11": () => "Lo bien que se adapta la entrada del filtro o del cable a esta frecuencia. 1.00 es perfecta. Lo normal es que un filtro marque alto fuera de su banda de paso.",
  "IMPEDANCIA S11": () => "Lo que se ve en la entrada, en ohmios: resistencia y después reactancia (el número con j). En la banda de paso de un filtro debería estar cerca de 50 + j0.",
};
const stars = (v) => { const n = !(v < 3.005) ? 0 : v < 1.205 ? 5 : v < 1.505 ? 4 : v < 2.005 ? 3 : v < 2.505 ? 2 : 1; return n ? h("span.stars", { title: n + " de 5" }, [1, 2, 3, 4, 5].map((i) => h("i", { className: i <= n ? "on" : "" }))) : null; };
const verdict = (v) => v <= 1.5 ? ["BUENA", "good", "menos de 1.5 : 1"] : v <= 2 ? ["OK", "", "menos de 2 : 1"] : ["ALTA", "warn", "más de 2 : 1"];
const pauseKey = () => [paused ? "SEGUIR" : "PAUSA", togglePause, { title: "Espacio" }];
const ready = () => ({ disabled: !last });
const bandOptions = (id) => S.groups.map((g, gi) => h("optgroup", { label: g }, S.bands.filter((b) => b.group === gi).map((b) => h("option", { value: b.id, selected: b.id === id }, b.name))));
const slug = (t) => t.replace(/[^\w.]+/g, "-");

// ---------------------------------------------------------------- shared chart
const KINDS = [["swr", "ROE"], ["smith", "Smith"], ["rx", "R + jX"], ["rl", "Pérdida de retorno"]];
let kind = "swr", scale = 4, geo = null;
const DETAIL = [101, 201, 401, 801, 1601, 3201, 6401];

function detailTools() {
  if (S.file) return []; // a file has the points it has
  const mx = S.device?.maxPoints || 401;
  return [h("label", "Puntos ", h("select.field.plain", { title: "Más del límite del NanoVNA une varios barridos", onchange: async (e) => { await save({ points: +e.target.value }); e.target.blur(); restart(true); } },
    DETAIL.map((n) => h("option", { value: n, selected: n === set().points }, n + (n > mx ? ` (×${Math.ceil(n / mx)})` : ""))))),
  h("label", "Media ", h("select.field.plain", { onchange: async (e) => { await save({ avg: +e.target.value }); e.target.blur(); restart(true); } }, [1, 2, 4, 8, 16].map((n) => h("option", { value: n, selected: n === set().avg }, n === 1 ? "no" : "×" + n))))];
}

function chartPane(extra, tools = detailTools()) {
  const cv = h("canvas", { id: "plot", "aria-label": "Gráfica. Las flechas izquierda y derecha mueven el marcador." });
  const pickAt = (e) => {
    if (!last || !geo) return;
    const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    const i = geo.smith ? geo.at(x, y) : indexOf(last, atX(x));
    marker = freqOf(last, i); V.update();
  };
  cv.addEventListener("pointerdown", (e) => { cv.setPointerCapture(e.pointerId); pickAt(e); });
  cv.addEventListener("pointermove", (e) => { if (e.buttons) pickAt(e); });
  cv.addEventListener("dblclick", () => { marker = null; V.update(); });
  return h("div.right",
    h("div.tabs", { id: "tabs" }, V.tabs?.(), h("div.tools", extra, tools)),
    h("div.plot", cv), h("div.marks", { id: "marks" }));
}
const kindTabs = () => KINDS.map(([k, t]) => h("button", { role: "tab", "aria-selected": String(k === kind), onclick: () => { if (kind === k && k === "swr") scale = { 4: 10, 10: 2, 2: 4 }[scale]; kind = k; show(vName, true); }, title: k === "swr" ? "Haz clic otra vez para cambiar la escala" : "" }, t + (k === "swr" && kind === "swr" ? ` 1–${scale}` : "")));

function paint(o) {
  const cv = $("plot"); if (!cv) return;
  const r = devicePixelRatio || 1, w = cv.clientWidth, hh = cv.clientHeight; if (!w || !hh) return;
  cv.width = w * r; cv.height = hh * r; const c = cv.getContext("2d"); c.scale(r, r);
  const p = palette();
  if (!last) { c.fillStyle = p.muted; c.font = `18px ${FONT}`; c.textAlign = "center"; c.fillText(o.empty || sweepErr || (S.connected ? "Barriendo…" : ""), w / 2, hh / 2); geo = null; return; }
  geo = drawChart(c, w, hh, p, last, o); geo.o = o;
}
addEventListener("resize", () => V?.chart && V.update?.());
document.fonts?.addEventListener?.("loadingdone", () => V?.chart && S && V.update?.());

const chartOpts = (extra) => ({ kind, scale, z0: set().ref, mk: markIndex(), ...extra });
function markBoxes() {
  if (!last) return put("marks");
  const i = markIndex(), g = last.s11[i], z = zOf(g), f = freqOf(last, i), lc = fLC(z[1], f);
  const rg = !compare && refAt(f);
  put("marks", box(marker == null ? "MARCADOR, MEJOR ROE" : "MARCADOR", fFreq(f, 4), "MARCADOR"), box("ROE", fSwr(swrOf(g, set().ref))), rg && box("ROE REFERENCIA", fSwr(swrOf(rg, set().ref))), box("IMPEDANCIA", fZ(z)), box("PÉRDIDA RETORNO", rlOf(g, set().ref).toFixed(1) + " dB"), box("|Z|", cap(Math.hypot(...z), 1) + " Ω"), !rg && box(...lc));
}

function freqField(id, hz, apply, cls = "field") {
  const e = h("input." + cls, { id, value: (hz / 1e6).toFixed(hz >= 1e8 ? 3 : 4).replace(/0$/, ""), spellcheck: false, title: "En MHz, o escribe la unidad: 7100 kHz",
    onfocus: () => e.select(), onkeydown: (q) => { if (q.key === "Enter") e.blur(); if (q.key === "Escape") { e.value = e.defaultValue; e.blur(); } },
    onchange: () => { const f = parseFreq(e.value); if (f >= 1e4 && f <= 1.5e9) apply(f); else { toast("Escribe una frecuencia de 0.01 a 1500 MHz.", true); e.value = e.defaultValue; } } });
  return e;
}

// ---------------------------------------------------------------- Antenna Check
function bandSweep(lo, hi, points, avg) { const b = band(); return { f0: lo, f1: hi, points: points ?? set().points, avg: avg ?? set().avg, calLo: Math.max(lo, b.lo), calHi: Math.min(hi, b.hi) }; }
function checkRows(s) {                       // readings for the screen and the report
  const c = s.check, t = target(), b = band(), z0 = set().ref, i = indexOf(s, t), q = resonance(s, b.lo, b.hi, z0), at = (f) => fSwr(swrOf(s.s11[indexOf(s, f)], z0));
  return { pure: !!q?.pure && s.cal.kind !== "none", reso: !q ? "–" : q.all ? "toda la banda" : `${fSwr(q.swr)} en ${fFreq(q.f)}`,
    tSwr: swrOf(s.s11[i], z0), best: fSwr(c.swr) + (c.dipBelow ? " en el borde bajo" : c.dipAbove ? " en el borde alto" : " en " + fFreq(c.fDip)), z: fZ(zOf(s.s11[i])),
    width: c.bwValid ? (c.bwEdgeLo || c.bwEdgeHi ? ">" : "") + fFreq(c.bwHi - c.bwLo) : "ninguno", edges: at(b.lo) + "  ·  " + at(b.hi) };
}
function trimHint(s) {
  const c = s.check, t = target();
  if (s.cal.kind === "none") return ["SIN CALIBRAR", "warn", "Las lecturas son aproximadas. Calibra primero."];
  if (c.open) return ["", "", ""];
  if (c.flat) return ["SIN MÍNIMO", "", "Antena de banda ancha, carga artificial o coax con pérdidas"];
  if (c.dipBelow) return ["▼ ACORTAR", "", "el mínimo está fuera del barrido"];
  if (c.dipAbove) return ["▲ ALARGAR", "", "el mínimo está fuera del barrido"];
  const r = c.fDip / t, pct = Math.abs(1 - r) * 100;
  if (pct < 0.3) return ["✓ EN OBJETIVO", "good", ""];
  return [(r < 1 ? "▼ ACORTAR " : "▲ ALARGAR ") + pct.toFixed(1) + "%", "", `mínimo ${fFreq(Math.abs(c.fDip - t))} ${r < 1 ? "por debajo" : "por encima"} del objetivo`];
}
const modeShade = () => ({ segs: band().segs[set().mode], modeName: S.modes[set().mode] });
const refCurve = () => compare ? { ...compare } : last?.ref || null;
// The reference file's reading at frequency f, or null where it doesn't cover it
function refAt(f, which = "s11") { const r = last?.ref, v = r?.[which]; if (!v || f < r.f0 - 1 || f > r.f1 + 1) return null; return v[Math.round((f - r.f0) / (r.f1 - r.f0) * (v.length - 1))]; }
VIEWS.check = {
  title: "Comprobar antena", needs: true, chart: true,
  help: ["El número grande es la ROE en tu objetivo, valorada como BUENA, OK o ALTA y con hasta cinco cuadros. MEJOR ROE es el punto más bajo del barrido y dónde está.",
    "#OBJETIVO Y MODO", "MODO es para qué vas a usar la banda. El objetivo se mueve a esa parte del plan de bandas de tu región ITU. Escribe en la casilla del objetivo para una frecuencia exacta; pulsa MODO para volver al plan de bandas.",
    "En la gráfica, el sombreado suave es la banda entera y el más fuerte es la parte de tu modo, según el plan de bandas de la ARRL o la IARU. Es una guía de dónde se usa el modo. Puede que tu licencia permita menos.",
    "#AJUSTAR LA LONGITUD", "ACORTAR: el mínimo está por debajo de tu objetivo, así que la antena es demasiado larga. ALARGAR: es demasiado corta. El porcentaje es cuánto cambiar la longitud, más o menos: ve poco a poco.",
    "#TECLADO", "Las flechas izquierda y derecha mueven el marcador (con Mayús, pasos más grandes). Las flechas arriba y abajo cambian de banda. M cambia de modo, S guarda y Espacio hace una pausa. Doble clic en la gráfica devuelve el marcador al mínimo."],
  range: () => [band().lo, band().hi],
  job: () => bandSweep(...viewRange(band())),
  tabs: kindTabs,
  mount() {
    return [h("div.left",
      h("div.hero", { "data-tip": "ROE EN OBJETIVO" }, h("div", h("label", "ROE EN OBJETIVO"), h("div.num", { id: "swr" }, "–")), h("div.side", { id: "tag" })),
      row("MEJOR ROE", "best", "", "MEJOR ROE"), row("MÁS RESONANTE", "reso", "", "MÁS RESONANTE"), row("Z EN OBJETIVO", "zt", "", "Z EN OBJETIVO"), row("ANCHO A 2:1", "bw", "", "ANCHO A 2:1"), row("EXTREMOS DE BANDA", "edges", "", "EXTREMOS DE BANDA"),
      h("div.row", { "data-tip": "BANDA" }, h("span", "BANDA"), h("select.field", { id: "bandsel", "aria-label": "Banda", onchange: async (e) => { await setBand(+e.target.value, true); $("bandsel")?.focus(); } }, bandOptions(set().band))),
      h("div.row", { "data-tip": "OBJETIVO" }, h("span", "OBJETIVO (MHz)"), freqField("target", target(), (f) => { S.target = f; V.update(); })),
      h("div.row", { "data-tip": "MODO" }, h("span", "MODO"), h("select.field", { id: "mode", onchange: (e) => { VIEWS.check.mode(+e.target.value); e.target.blur(); } }, S.modes.map((m, i) => band().modes[i] ? h("option", { value: i, selected: i === set().mode }, m) : null))),
      h("div.trim", { id: "trim" })), chartPane()];
  },
  async mode(m) { S.target = 0; await save({ mode: m }); const t = $("target"); t.value = t.defaultValue = String(target() / 1e6); $("mode").value = m; this.update(); },
  nextMode() { let m = set().mode; do m = (m + 1) % S.modes.length; while (!band().modes[m]); this.mode(m); },
  update() {
    const s = last, c = s?.check;
    markBoxes(); paint(chartOpts({ band: band(), target: target(), ref: refCurve(), ...modeShade() })); drawKeys();
    const num = $("swr"); if (!num) return; $("reso").className = "";
    const hint = s ? trimHint(s)[0] : ""; if (/ACORTAR|ALARGAR|EN OBJETIVO/.test(hint)) $("trim").dataset.tip = "AJUSTE"; else delete $("trim").dataset.tip;
    num.className = "num" + (!s || c.open ? " word" : "");
    if (!s) { num.textContent = sweepErr ? "Sin lectura" : paused ? "En pausa" : "Barriendo…"; for (const k of ["best", "reso", "zt", "bw", "edges"]) put(k, "–"); put("tag"); put("trim", sweepErr ? h("strong.warn", sweepErr) : ""); return; }
    if (c.open) { num.textContent = "Sin carga"; num.classList.add("warn"); for (const k of ["best", "reso", "zt", "bw", "edges"]) put(k, "–"); put("tag"); put("trim", s.cal.kind === "none" ? h("strong.warn", "SIN CALIBRAR") : "Nada está tomando potencia. Revisa el coax y el conector."); return; }
    const r = checkRows(s), v = c.flat ? ["PLANA", "warn", ""] : verdict(r.tSwr);
    num.textContent = fSwr(r.tSwr);
    put("tag", h("div.tag", { className: "tag " + v[1] }, v[0]), h("div.muted", compare ? `antes ${fSwr(compare.tSwr)}` : refAt(target()) ? `referencia ${fSwr(swrOf(refAt(target()), set().ref))}` : v[2]), s.cal.kind === "ok" && !c.flat ? stars(r.tSwr) : null);
    put("best", r.best).className = c.dipBelow || c.dipAbove ? "warn" : ""; put("reso", r.reso).className = r.pure ? "good" : ""; put("zt", r.z); put("bw", r.width); put("edges", r.edges);
    const t = trimHint(s); put("trim", h("strong", { className: t[1] }, t[0]), h("span", t[2]));
  },
  keys: () => [["▼ BANDA", () => stepBand(-1), { title: "Flecha abajo" }], ["BANDA", pickBand], ["▲ BANDA", () => stepBand(1), { title: "Flecha arriba" }], ["MODO", () => VIEWS.check.nextMode(), { title: "M" }], compare && ["QUITAR COMPARACIÓN", () => { compare = null; V.update(); }], pauseKey(), null,
    ["S1P", () => exportAs("s1p", last, band().name + "-antena"), { ...ready(), title: "Guardar un archivo Touchstone" }], ["CSV", () => exportAs("csv", last, band().name + "-antena"), ready()], ["INFORME", () => VIEWS.check.report(), { ...ready(), title: "Guardar una imagen de una página" }],
    last && last.cal.kind === "none" ? ["CALIBRAR", () => show("cal"), { main: true }] : ["GUARDAR", () => VIEWS.check.save(), { main: true, disabled: !last || last.check.open, title: "S" }]].filter((x) => x !== false && x !== undefined),
  onkey(k, go) { if (k === "ArrowUp") go(() => stepBand(1)); else if (k === "ArrowDown") go(() => stepBand(-1)); else if (k === "m") go(() => this.nextMode()); else if (k === "s" && last && !last.check.open) go(() => this.save()); },
  async save() {
    const s = last, t = target();
    try { await api("results", { add: { band: set().band, target: t, tSwr: swrOf(s.s11[indexOf(s, t)], set().ref), swr: s.check.swr, fDip: s.check.fDip, f0: s.f0, f1: s.f1, cal: calNote(s.cal), s11: s.s11 } }); await loadSaved(); drawSide(); toast("Guardado. Compáralo más tarde desde Guardados.", false, ["ABRIR", () => show("saved")]); } catch (e) { toast(e.message, true); }
  },
  report() {
    const r = checkRows(last), t = trimHint(last);
    report(last, chartOpts({ band: band(), target: target(), ref: refCurve(), ...modeShade() }), band().name + "-informe", `${band().name}: prueba de antena`,
      [["Objetivo", fFreq(target()) + (set().mode && band().modes[set().mode] ? ", " + S.modes[set().mode] : "")], ["ROE en objetivo", last.check.open ? "sin carga" : `${fSwr(r.tSwr)}  ${verdict(r.tSwr)[0]}`, last.check.open ? "warn" : verdict(r.tSwr)[1]], ["Mejor ROE", last.check.open ? "–" : r.best], ["Más resonante", last.check.open ? "–" : r.reso, !last.check.open && r.pure ? "good" : ""], ["Impedancia en objetivo", r.z], ["Ancho a 2:1", r.width], ["ROE en los extremos", r.edges], ["Ajuste", t[0].replace(/^[▼▲✓] /, "") || "–"], ["Referencia", set().ref + " Ω"]]);
  },
};

// ---------------------------------------------------------------- Charts
VIEWS.charts = {
  title: "Gráficas", needs: true, chart: true,
  help: ["ROE, Smith, R + jX y pérdida de retorno, en la banda o en el margen que escribas.", "Haz clic o arrastra en la gráfica para mover el marcador; sus lecturas están debajo. Doble clic para devolverlo a la ROE más baja. En la carta de Smith el círculo verde es ROE 2:1: dentro de él está por debajo de 2.",
    "#DETALLE", "El NanoVNA mide un número limitado de puntos de una vez. Si eliges más, DipDesk une varios barridos: así se ven mínimos estrechos en un margen amplio, pero tarda más. La media reduce el ruido."],
  lo: () => S.file ? fileSpan()[0] : set().chartLo || viewRange(band())[0], hi: () => S.file ? fileSpan()[1] : set().chartHi || viewRange(band())[1],
  range() { return S.file || set().chartLo ? [this.lo(), this.hi()] : [band().lo, band().hi]; },
  job() { return S.file ? { f0: this.lo(), f1: this.hi(), points: Math.min(6401, Math.max(set().points, S.file.points)), avg: 1 } : set().chartLo ? { f0: this.lo(), f1: this.hi(), points: set().points, avg: set().avg } : bandSweep(this.lo(), this.hi()); },
  tabs: kindTabs,
  mount() {
    const ap = async (lo, hi) => { if (hi - lo < 1000) return toast("El límite alto tiene que ser mayor que el bajo.", true); marker = null; if (S.file) fileRange = [lo, hi]; else await save({ chartLo: lo, chartHi: hi }); show("charts", true); restart(); };
    return chartPane([freqField("clo", this.lo(), (f) => ap(f, this.hi()), "field.plain"), "a", freqField("chi", this.hi(), (f) => ap(this.lo(), f), "field.plain"), "MHz",
      S.file ? fileRange && h("button.key", { onclick: () => { fileRange = null; marker = null; show("charts", true); restart(); } }, "ARCHIVO ENTERO") : set().chartLo ? h("button.key", { onclick: async () => { await save({ chartLo: 0, chartHi: 0 }); show("charts", true); restart(); } }, "VOLVER A " + band().name) : null]);
  },
  update() { markBoxes(); paint(chartOpts({ band: band(), ref: refCurve() })); drawKeys(); },
  name: () => S.file ? S.file.name.replace(/\.[^.]*$/, "") : set().chartLo ? `${(set().chartLo / 1e6).toFixed(3)}-${(set().chartHi / 1e6).toFixed(3)}MHz` : band().name,
  keys() {
    return [...(S.file ? [["ABRIR ARCHIVO", openFile]] : [["▼ BANDA", () => stepBand(-1)], ["BANDA", pickBand], ["▲ BANDA", () => stepBand(1)], pauseKey()]), null, ["S1P", () => exportAs("s1p", last, this.name()), ready()], ["CSV", () => exportAs("csv", last, this.name()), ready()], ["INFORME", () => {
      const i = markIndex(), g = last.s11[i], c = last.check;
      report(last, chartOpts({ band: band(), ref: refCurve() }), this.name() + "-" + kind, KINDS.find((k) => k[0] === kind)[1] + ", gráfica", [["Margen", `${(last.f0 / 1e6).toFixed(3)} a ${(last.f1 / 1e6).toFixed(3)} MHz`], ["ROE más baja", c.open ? "sin carga" : `${fSwr(c.swr)} en ${fFreq(c.fDip)}`], ["Marcador", fFreq(freqOf(last, i), 4)], ["ROE en el marcador", fSwr(swrOf(g, set().ref))], ["Impedancia en el marcador", fZ(zOf(g))], ["Pérdida de retorno (marcador)", rlOf(g, set().ref).toFixed(1) + " dB"], ["Referencia", set().ref + " Ω"]]);
    }, { main: true, ...ready() }]];
  },
  onkey(k, go) { if (S.file) return; if (k === "ArrowUp") go(() => stepBand(1)); else if (k === "ArrowDown") go(() => stepBand(-1)); },
};

// ---------------------------------------------------------------- Multi-band Scan
let mGroup = 0, mRes = {}, mNow = -1, mStop = false, mView = "list", mWide = {}, mCtl = null;
let mZoom = null, mFine = null, mTimer, mFineCtl = null; // the part zoomed in on, and its own closer sweep
VIEWS.multi = {
  device: true, // needs the NanoVNA itself, not a file
  title: "Barrido multibanda", needs: true,
  get chart() { return mView === "sweep"; },
  help: ["Sirve para dipolos en abanico, hilos alimentados por el extremo y verticales: verás juntas todas las bandas de un grupo. Haz clic en una banda para abrirla en Comprobar antena.",
    "#LISTA DE BANDAS", "Barre las bandas una a una y muestra la mejor ROE de cada una y su frecuencia. Es la vista más exacta, porque todos los puntos caen dentro de las bandas.",
    "#BARRIDO ÚNICO", "Un solo barrido desde la banda más baja del grupo hasta la más alta, en una gráfica con todas las bandas sombreadas. También muestra qué hace la antena entre bandas. Haz clic en la gráfica para mover el marcador.",
    "#AMPLIAR", "Gira la rueda del ratón sobre la gráfica para acercar o alejar en ese punto. Con Mayús pulsada, la rueda mueve a izquierda o derecha. Cuando paras, el NanoVNA vuelve a medir la parte que estás viendo, con los puntos más juntos. MARGEN ENTERO vuelve atrás.",
    "En un grupo amplio como VHF / UHF los puntos están muy separados, así que puede escaparse un mínimo muy estrecho. Cada parte usa la calibración que la cubre; las bandas que no tienen ninguna quedan marcadas."],
  enter() { mRes = {}; mWide = {}; mZoom = mFine = null; }, leave() { mStop = true; mCtl?.abort(); this.dropFine(); },
  list: () => S.bands.filter((b) => b.group === mGroup),
  range() { const l = this.list(); return mView === "sweep" ? this.span() : [l[0].lo, l[0].hi]; },
  span() { const l = this.list(), lo = Math.min(...l.map((b) => b.lo)), hi = Math.max(...l.map((b) => b.hi)), m = (hi - lo) / 100; return [lo - m, hi + m]; },
  tabs() { return S.groups.map((g, i) => h("button", { role: "tab", "aria-selected": String(i === mGroup), disabled: mNow >= 0 || busy, onclick: () => { if (i === mGroup) return; mGroup = i; mRes = {}; mWide = {}; mZoom = null; this.dropFine(); marker = null; this.open(mView); } }, g)); },
  views() { return [["list", "LISTA DE BANDAS"], ["sweep", "BARRIDO ÚNICO"]].map(([k, t]) => h("button.key", { className: "key" + (k === mView ? " main" : ""), "aria-pressed": String(k === mView), disabled: mNow >= 0 || busy, onclick: () => { if (k !== mView) this.open(k); } }, t)); },
  open(k) { mView = k; last = null; show("multi", true); if (k === "sweep" && !mWide.s11 && S.connected) this.sweepAll(); },
  mount() {
    if (mView === "sweep") {
      const pane = chartPane([h("button.key", { title: "Cambiar la escala de ROE", onclick: () => { scale = { 4: 10, 10: 2, 2: 4 }[scale]; show("multi", true); } }, `ROE 1–${scale}`), h("button.key", { id: "mfull", hidden: !mZoom, title: "Volver a ver todas las bandas", onclick: () => this.zoomTo(null) }, "MARGEN ENTERO"), this.views()], []);
      pane.querySelector("#plot").addEventListener("wheel", (e) => this.wheel(e), { passive: false });
      pane.append(h("div.chips", { id: "chips" })); return pane;
    }
    return h("div.wide", h("div.tabs", this.tabs(), h("div.tools", this.views())),
      h("div.list", this.list().map((b) => {
        const r = mRes[b.id], cv = r?.s11 ? h("canvas") : null; if (cv) { sparkline(cv, r.s11, set().ref); cv.spark = { s11: r.s11, f0: b.lo, f1: b.hi }; }
        const v = mNow === b.id ? h("span.acc", "barriendo…") : !r ? h("span.muted", "–") : r.swr >= 5 ? h("span.warn", "ALTA") : h("span", { className: r.swr <= 1.5 ? "good" : r.swr > 2 ? "warn" : "" }, `${fSwr(r.swr)}  ·  ${fFreq(r.f)}`);
        return h("button.item", { onclick: () => { if (mNow < 0) setBand(b.id); } }, h("strong", b.name), h("span.muted", `${(b.lo / 1e6).toFixed(3)} a ${(b.hi / 1e6).toFixed(3)} MHz`), h("span.end", cv, h("span", { style: "width:96px" }, r && r.swr < 5 && r.cal.kind === "ok" ? stars(r.swr) : null), r && r.cal.kind !== "ok" ? h("span.warn", r.cal.kind === "h4" ? "cal NanoVNA" : "sin cal") : null, h("span", { style: "min-width:170px;text-align:right" }, v)));
      })), h("p.note", mNow >= 0 ? "Barriendo, una banda cada vez…" : "Mejor ROE y su frecuencia en cada banda. Pulsa BARRER para medir."));
  },
  // Best reading of each band inside the single sweep
  best() {
    const s = mWide; if (!s.s11) return [];
    return this.list().sort((p, q) => p.lo - q.lo).map((b) => {
      const i0 = indexOf(s, b.lo), i1 = indexOf(s, b.hi); let i = i0;
      for (let k = i0; k <= i1; k++) if (swrOf(s.s11[k], set().ref) < swrOf(s.s11[i], set().ref)) i = k;
      const kinds = s.segs.filter((g) => g.to >= i0 && g.from <= i1).map((g) => g.cal);
      return { b, i, swr: swrOf(s.s11[i], set().ref), f: freqOf(s, i), cal: kinds.find((c) => c.kind === "none") || kinds.find((c) => c.kind === "h4") || kinds[0] };
    });
  },
  opts() { const [a, b] = mZoom || this.span(); return { kind: "swr", scale, z0: set().ref, mk: markIndex(), view: mZoom, bands: this.list().filter((q) => q.hi > a && q.lo < b) }; },
  follow(s) { // the marker starts at the best SWR on screen
    const [a, b] = mZoom || [s.f0, s.f1], i1 = indexOf(s, b); let i = indexOf(s, a);
    for (let k = i; k <= i1; k++) if (swrOf(s.s11[k], set().ref) < swrOf(s.s11[i], set().ref)) i = k;
    return freqOf(s, i);
  },
  wheel(e) {
    if (e.ctrlKey || !mWide.s11 || !geo) return; // Ctrl and the wheel resizes the whole window
    e.preventDefault();
    const [lo, hi] = this.span(), [a, b] = mZoom || [lo, hi], x = e.clientX - e.currentTarget.getBoundingClientRect().left;
    const px = (v) => Math.max(-240, Math.min(240, v * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 240 : 1)));
    const side = e.shiftKey ? px(e.deltaY || e.deltaX) : Math.abs(e.deltaX) > Math.abs(e.deltaY) ? px(e.deltaX) : 0;
    let w = b - a, p = a;
    if (side) p += side / 800 * w;
    else {
      const r = Math.max(0, Math.min(1, (x - geo.L) / geo.pw)), f = a + r * w;
      w = Math.max(1e5, Math.min(hi - lo, w * Math.exp(px(e.deltaY) * .0022))); p = f - r * w;
    }
    p = Math.max(lo, Math.min(hi - w, p)); this.zoomTo(w > (hi - lo) * .995 ? null : [p, p + w]);
  },
  zoomTo(z) {
    if (String(z) === String(mZoom)) return;
    mZoom = z; mFineCtl?.abort(); clearTimeout(mTimer); $("mfull").hidden = !z;
    if (marker != null && z && (marker < z[0] || marker > z[1])) marker = null;
    this.update(); if (z) mTimer = setTimeout(() => this.refine(), 350); else mFine = null;
  },
  dropFine() { mFineCtl?.abort(); mFineCtl = mFine = null; clearTimeout(mTimer); },
  async refine() {
    if (!mZoom || !mWide.s11 || busy || !S.connected) return;
    const me = mFineCtl = new AbortController(), [f0, f1] = mZoom, [lo, hi] = this.span();
    try {
      const r = await api("wide", { f0, f1, points: f1 - f0 > .45 * (hi - lo) ? 1601 : 801 }, me.signal); if (mFineCtl !== me || me.signal.aborted) return;
      const c = r.segs.map((g) => g.cal); r.cal = c.find((q) => q.kind === "none") || c.find((q) => q.kind === "h4") || c[0]; mFine = r;
      if (vName === "multi") this.update();
    } catch (e) { if (e.name !== "AbortError" && !me.signal.aborted) { toast(e.message, true); await refresh().catch(() => {}); if (!S.connected) lost(); } }
  },
  update() {
    if (mView !== "sweep") return;
    last = !mWide.s11 ? null : mZoom && mFine && mFine.f0 <= mZoom[0] && mFine.f1 >= mZoom[1] ? mFine : mWide;
    markBoxes();
    put("chips", this.best().map(({ b, i, swr, f, cal }) => h("button", { title: "Abrir en Comprobar antena", onclick: () => { if (!busy) setBand(b.id); } }, h("strong", b.name),
      h("span", { className: swr >= 5 ? "warn" : swr <= 1.5 ? "good" : swr > 2 ? "warn" : "" }, swr >= 5 ? "ALTA" : fSwr(swr)), h("small", swr >= 5 ? "–" : fFreq(f)), cal.kind !== "ok" && h("small.warn", cal.kind === "h4" ? "cal NanoVNA" : "sin cal"))));
    paint(last ? this.opts() : { empty: mCtl ? "Barriendo todo el margen…" : "Pulsa BARRER para barrer todo el margen." }); // last: the rows above set its size
    tipSync(); // the value by the mouse belongs to the graph just drawn
  },
  async sweepAll() {
    const me = mCtl = new AbortController(), [f0, f1] = this.span(); this.dropFine(); mWide = {}; last = null; marker = null; busy = true; show("multi", true);
    const r = await once("wide", { f0, f1, points: 1601 }, me.signal);
    if (mCtl !== me) return;
    mCtl = null; if (me.signal.aborted) return;
    if (r) {
      mWide = r; const c = this.best().map((q) => q.cal), bad_ = c.find((q) => q.kind === "none") || c.find((q) => q.kind === "h4");
      r.cal = bad_ || { kind: "ok", name: [...new Set(c.map((q) => q.name))].join(" + ") };
    }
    if (vName === "multi") { show("multi", true); this.refine(); }
  },
  async scanList() { mRes = {}; mStop = false; for (const b of this.list()) { mNow = b.id; show("multi", true); const r = await once("multi", { band: b.id }); if (mStop || !r) break; mRes[b.id] = r; } mNow = -1; if (vName === "multi") show("multi", true); },
  keys() {
    if (mView !== "sweep") return [["BARRER", () => this.scanList(), { main: true, disabled: mNow >= 0 }]];
    const n = slug(S.groups[mGroup]) + "-barrido", no = { disabled: !mWide.s11 }, part = () => n + (last === mFine ? "-zoom" : "");
    return [["BARRER", () => this.sweepAll(), { main: true }], null, ["S1P", () => exportAs("s1p", last, part()), no], ["CSV", () => exportAs("csv", last, part()), no],
      ["INFORME", () => report(last, this.opts(), part(), S.groups[mGroup] + " en un solo barrido", this.best().map((q) => [q.b.name, q.swr >= 5 ? "ALTA" : `${fSwr(q.swr)} en ${fFreq(q.f)}`, q.swr <= 1.5 ? "good" : q.swr > 2 ? "warn" : ""])), no]];
  },
};

// ---------------------------------------------------------------- Tune Mode
const STEPS = [100, 1e3, 1e4, 1e5, 1e6]; let tStep = 2, tBest = 0, tHist = [], tWhen = [];
VIEWS.tune = {
  device: true, // needs the NanoVNA itself, not a file
  title: "Modo sintonía", needs: true,
  help: ["Una frecuencia, medida en vivo: para ajustar un acoplador, una red de adaptación o un látigo mientras miras.", "Escribe la frecuencia, o muévela a saltos con − y + (o con las flechas arriba y abajo). La línea blanca del medidor es la mejor ROE desde que llegaste a esta frecuencia."],
  enter() { tBest = 0; tHist = []; tWhen = []; },
  range: () => [set().tuneF, set().tuneF],
  job: () => ({ f0: set().tuneF, f1: set().tuneF, points: 21, avg: 1 }),
  async go(f) { f = Math.round(Math.max(5e4, Math.min(1.5e9, f))); tBest = 0; tHist = []; tWhen = []; await save({ tuneF: f }); drawSide(); show("tune", true); restart(); },
  sweep(s) { const n = s.s11.length, g = s.s11.reduce((a, q) => [a[0] + q[0] / n, a[1] + q[1] / n], [0, 0]); s.g = g; s.v = swrOf(g, set().ref); if (s.v < 50 && (!tBest || s.v < tBest)) tBest = s.v; tHist.push(s.v); tWhen.push(Date.now()); if (tHist.length > 240) { tHist.shift(); tWhen.shift(); } },
  mount() {
    return [h("div.left", h("div.hero", h("div", h("label", "ROE"), h("div.num", { id: "swr" })), h("div.side", { id: "tag" })),
      h("div.row", h("span", "FRECUENCIA (MHz)"), freqField("tf", set().tuneF, (f) => this.go(f))),
      h("div.row", h("span", "PASO"), h("select.field.plain", { onchange: (e) => { tStep = +e.target.value; e.target.blur(); } }, STEPS.map((s, i) => h("option", { value: i, selected: i === tStep }, fFreq(s, 0))))),
      row("IMPEDANCIA", "tz", "", "IMPEDANCIA"), row("SERIE L / C", "lc", "", "SERIE L / C"), row("PÉRDIDA RETORNO", "trl", "", "PÉRDIDA RETORNO"), row("|Z|", "tm", "", "|Z|"), row("FASE", "tp", "", "FASE"), row("Q", "tq", "", "Q")),
    h("div.right", h("div.meter", h("span.lbl", "MEDIDOR DE ROE"), h("div.bar", { id: "bar" })), h("span.lbl", { style: "padding:0 24px 4px" }, "ROE EN EL TIEMPO"), h("div.plot", h("canvas", { id: "hist", style: "cursor:default" })))];
  },
  update() {
    const s = last, num = $("swr"); if (!num) return; drawKeys();
    const X = (v) => Math.min(1, (v - 1) / (v + 1) * 2) * 100, ok = s && s.v < 50;
    num.className = "num" + (ok ? "" : " word"); num.textContent = !s ? (sweepErr || (paused ? "En pausa" : "Midiendo…")) : ok ? fSwr(s.v) : "Sin carga";
    const v = ok && verdict(s.v); put("tag", ok && [h("div.tag", { className: "tag " + v[1] }, v[0]), tBest && h("div.muted", "mejor " + fSwr(tBest)), s.cal.kind === "ok" ? stars(s.v) : h("span.warn", s.cal.kind === "h4" ? "cal NanoVNA" : "sin cal")]);
    const z = ok && zOf(s.g), m = z && Math.hypot(...z), lc = z && fLC(z[1], set().tuneF);
    put("tz", z ? fZ(z) : "–"); put("lc", lc ? lc[1] : "–"); put("lc-l", lc ? lc[0] : "SERIE L / C"); $("lc-r").dataset.tip = lc ? lc[0] : "SERIE L / C"; put("trl", z ? rlOf(s.g, set().ref).toFixed(1) + " dB" : "–"); put("tm", z ? cap(m, 1) + " Ω" : "–"); put("tp", z ? cap(Math.atan2(z[1], z[0]) * 180 / Math.PI, 1) + "°" : "–"); put("tq", z ? Math.min(999, Math.abs(z[1]) / Math.max(z[0], .01)).toFixed(2) : "–");
    put("bar", ok && h("i", { style: `width:${X(s.v)}%;background:var(--${s.v <= 1.5 ? "good" : s.v <= 2 ? "accent" : "warn"})` }), tBest && h("u", { style: `left:${X(tBest)}%` }), [1, 1.5, 2, 3].map((t) => h("span", { style: `left:${X(t)}%` }, t === 3 ? "3+" : String(t))));
    const cv = $("hist"), r = devicePixelRatio || 1, w = cv.clientWidth, hh = cv.clientHeight, c = cv.getContext("2d"), p = palette(); cv.width = w * r; cv.height = hh * r; c.scale(r, r);
    const y = (q) => hh - 20 - (Math.min(4, q) - 1) / 3 * (hh - 40); c.font = `14px ${FONT}`;
    for (const t of [1, 1.5, 2, 3, 4]) { c.fillStyle = t === 2 ? p.limit : p.rule; c.fillRect(58, y(t), w - 82, 1); c.fillStyle = p.muted; c.textAlign = "right"; c.fillText(t === 4 ? "4+" : t, 48, y(t) + 5); }
    c.strokeStyle = p.trace; c.lineWidth = 2.5; c.beginPath(); tHist.forEach((q, i) => { const x = 58 + i / 239 * (w - 82); i ? c.lineTo(x, y(q)) : c.moveTo(x, y(q)); }); c.stroke();
  },
  keys() { return [["−", () => this.go(set().tuneF - STEPS[tStep]), { title: "Flecha abajo" }], ["+", () => this.go(set().tuneF + STEPS[tStep]), { title: "Flecha arriba" }], ["IR AL OBJETIVO DE " + band().name + "", () => this.go(target())], null, pauseKey()]; },
  onkey(k, go) { if (k === "ArrowUp" || k === "+") go(() => this.go(set().tuneF + STEPS[tStep])); else if (k === "ArrowDown" || k === "-") go(() => this.go(set().tuneF - STEPS[tStep])); },
};

// ---------------------------------------------------------------- Cable Check
let cab = null, cabBusy = false;
const vfNow = () => set().customVf || S.coax[set().coax].vf;
const len = (m, other) => (set().metres !== !!other) ? [m.toFixed(m < 10 ? 2 : 1), "m"] : [(m * 3.28084).toFixed(m * 3.28084 < 10 ? 2 : 1), "ft"];
const coaxPicker = (then) => [h("select.field", { onchange: async (e) => { const v = +e.target.value; await save(v < 0 ? { customVf: vfNow() } : { coax: v, customVf: 0 }); drawSide(); then(); } }, S.coax.map((c, i) => h("option", { value: i, selected: !set().customVf && i === set().coax }, `${c.name}  (VF ${c.vf.toFixed(2)})`)), h("option", { value: -1, selected: !!set().customVf }, "VF a medida"))];
VIEWS.cable = {
  device: true, // needs the NanoVNA itself, not a file
  title: "Comprobar cable", needs: true,
  help: ["Conecta el coax al PUERTO 1 y deja el otro extremo abierto, sin nada. Elige el coax y pulsa MEDIR.", "La longitud sale del factor de velocidad del coax, así que importa elegir el tipo correcto. Si no lo sabes, mídelo con Prueba de coax.",
    "La pérdida es en un solo sentido, por todo el tramo. Si el otro extremo se lee como un corto, la longitud indicada es la distancia hasta él: busca ahí un cortocircuito o un punto aplastado.", "Necesita la calibración de HF. La de VHF / UHF mide mejor los cables cortos y añade la pérdida en esas bandas; LoRa / 33cm añade 868 y 915 MHz. Para 23cm, calíbrala con «Solo una banda»."],
  range: () => [1.5e6, 31e6],
  mount() {
    const c = cab?.cable, m = c ? 299792458 * vfNow() * c.delay / 2 : 0, good = c?.valid && !c.loaded && !c.alias, again = () => show("cable", true);
    const l = good && len(m), o = good && len(m, true), noCal = cab?.cal === "none";
    const note = noCal ? "Calibra primero: elige Calibrar y después HF todas las bandas." : c?.loaded ? "Casi toda la señal se absorbe en el otro extremo: sigue conectada una antena o una carga. Quítala y mide otra vez." : c?.alias ? "El cable es demasiado largo para seguirlo con este barrido." : c?.short ? "El otro extremo se lee como un CORTO. La longitud es la distancia hasta él." : c ? "" : "Conecta el cable al PUERTO 1 y deja el otro extremo abierto. Elige el coax y pulsa MEDIR.";
    return [h("div.left", h("div.hero", h("div", h("label", c?.short ? "DISTANCIA AL CORTO" : "LONGITUD DEL CABLE"), cabBusy ? h("div.num.word", "Midiendo…") : good ? h("div.num", l[0], h("small", l[1])) : h("div.num.word", { className: "num word warn" }, noCal ? "Sin calibración" : c?.loaded ? "Extremo con carga" : c?.alias ? "Demasiado largo" : "–")), h("div.side", good && h("div.muted", o.join(" ")))),
      h("div.row", h("span", "COAX"), coaxPicker(again)),
      set().customVf ? h("div.row", h("span", "FACTOR DE VELOCIDAD"), h("input.field", { value: set().customVf.toFixed(2), onchange: async (e) => { const v = parseFloat(e.target.value.replace(",", ".")); if (v >= .3 && v <= 1) { await save({ customVf: v }); drawSide(); } else toast("El factor de velocidad está entre 0.30 y 1.00.", true); again(); } })) : null,
      h("div.row", h("span", "OTRO EXTREMO"), h("b", { className: c?.short ? "warn" : "" }, good ? (c.short ? "CORTO" : "ABIERTO") : "–")),
      h("div.row", h("span", "RETARDO (UN SENTIDO)"), h("b", good ? (c.delay / 2 * 1e9).toFixed(1) + " ns" : "–")),
      note && h("p.note", { className: "note" + (c || noCal ? " warn" : "") }, note), cab && cab.cal !== "none" && cab.rough && h("p.note.warn", ((r) => r.length > 8 ? "Estas lecturas usan la calibración guardada en el NanoVNA. Calibra aquí para mayor precisión." : `Aproximado, porque usa la calibración del propio NanoVNA: ${r.join(", ")}. Calibra aquí para mayor precisión.`)(cab.table.filter((t) => t.rough).map((t) => t.name)))),
    h("div.wide.losses", h("table", h("thead", h("tr", h("th", "Banda"), h("th", "MHz"), h("th", "Pérdida"), h("th", set().metres ? "por 100 m" : "por 100 ft"))), h("tbody", (cab?.table || []).map((t) => h("tr", h("td", t.name), h("td", (t.f / 1e6).toFixed(t.f < 1e8 ? 3 : 1)), h("td", { className: t.loss > 3 ? "warn" : "" }, t.loss < 0 ? "–" : t.loss.toFixed(2) + " dB"), h("td", t.loss < 0 || !good || m < .5 ? "–" : (t.loss * 100 / (set().metres ? m : m * 3.28084)).toFixed(2) + " dB"))))), !cab && h("p.note.muted", "La pérdida en cada banda aparece aquí después de MEDIR."))];
  },
  keys: () => [[set().metres ? "VER EN PIES" : "VER EN METROS", async () => { await save({ metres: !set().metres }); show("cable", true); }], null, ["CSV", async () => {
    const m = 299792458 * vfNow() * cab.cable.delay / 2; const p = (v) => v < 0 ? "" : v.toFixed(3);
    const lines = [["Longitud (m)", m.toFixed(3)], ["Factor de velocidad", vfNow()], ["Otro extremo", cab.cable.short ? "corto" : "abierto"], [], ["Banda", "Frecuencia (Hz)", "Pérdida (dB)"], ...cab.table.map((t) => [t.name, t.f, p(t.loss)])];
    try { savedTo(await api("savecsv", { name: (S.demo ? "DEMO-" : "") + "perdida-cable", text: lines.map((l) => l.join(",")).join("\r\n") + "\r\n" })); } catch (e) { toast(e.message, true); }
  }, { disabled: !cab || cab.cal === "none" }], ["MEDIR", async () => { cabBusy = true; show("cable", true); const r = await once("cable", {}); cabBusy = false; if (r) cab = r; if (vName === "cable") show("cable", true); }, { main: true }]],
};

// ---------------------------------------------------------------- Coax Test
let cx = { step: 0, len: "" };
VIEWS.coax = {
  device: true, // needs the NanoVNA itself, not a file
  title: "Prueba de coax", needs: true,
  help: ["Mide la impedancia (Z0) de un cable y, si sabes su longitud real, su factor de velocidad (VF). Útil para coax sin marcar y líneas caseras.", "Mide con el otro extremo abierto y después en corto: Z0 es la raíz cuadrada de Z abierto por Z en corto, así que no necesita longitud ni VF. Necesita la calibración de HF, y la de VHF / UHF para cables cortos.", "USAR VF guarda el factor de velocidad medido para Comprobar cable."],
  range: () => [1.5e6, 31e6], enter() { cx = { step: 0, len: cx.len }; },
  metres: () => { const v = parseFloat(cx.len); return v > 0 ? (set().metres ? v : v / 3.28084) : 0; },
  mount() {
    const u = set().metres ? "m" : "ft";
    if (cx.step < 2) return h("div.wiz", h("div.body", h("span.lbl", `PASO ${cx.step + 1} DE 2`), h("h2", cx.busy ? "Midiendo…" : cx.step ? "Ahora pon un CORTO en el otro extremo" : "Deja el otro extremo ABIERTO"),
      h("p", cx.step ? "Usa un conector en corto, o une el vivo con la malla. Después pulsa MEDIR." : "Conecta el cable al PUERTO 1 y deja el otro extremo abierto, sin nada. Después pulsa MEDIR."),
      cx.step === 0 && h("div.row", { style: "padding-left:0" }, h("span", `LONGITUD DEL CABLE (${u}), SI LA SABES`), h("input.field", { value: cx.len, placeholder: "opcional", oninput: (e) => { cx.len = e.target.value.replace(",", "."); } })), cx.err && h("div.box", cx.err)));
    const lm = this.metres(), vf = lm && cx.delay ? 2 * lm / (299792458 * cx.delay) : 0, odd = vf && (vf < .3 || vf > 1); cx.vf = odd ? 0 : vf;
    return h("div.left", h("div.hero", h("div", h("label", "IMPEDANCIA (Z0)"), cx.z0 ? h("div.num", cx.z0.toFixed(cx.z0 < 100 ? 1 : 0), h("small", "Ω")) : h("div.num.word.warn", "No se ha podido saber"))),
      h("div.row", h("span", "FACTOR DE VELOCIDAD"), h("b", { className: odd ? "warn" : "acc" }, vf ? vf.toFixed(2) : "pon la longitud")), h("div.row", h("span", `LONGITUD (LA TUYA, ${u})`), h("input.field", { value: cx.len, onchange: (e) => { cx.len = e.target.value.replace(",", "."); show("coax", true); } })), h("div.row", h("span", "RETARDO (UN SENTIDO)"), h("b", (cx.delay / 2 * 1e9).toFixed(1) + " ns")),
      h("p.note", { className: "note" + (odd || !cx.z0 ? " warn" : "") }, !cx.z0 ? "Prueba con un cable más largo, o revisa los dos extremos." : odd ? "Ese factor de velocidad es poco probable (el coax real está entre 0.60 y 0.95): revisa la longitud que has puesto." : "Casi todo el coax es de 50 o 75 Ω; las líneas paralelas y de escalerilla tienen más."), cx.cal === "h4" && h("p.note.warn", "Medido con la calibración guardada en el NanoVNA. Calibra HF aquí para mayor precisión."));
  },
  async measure() { cx.busy = true; cx.err = ""; show("coax", true); busy = true; drawKeys(); try { const r = await api("coax", { step: cx.step ? "short" : "open" }); if (cx.step) { cx.z0 = r.z0; cx.step = 2; } else { cx.delay = r.cable.delay; cx.cal = r.cal; cx.step = 1; } } catch (e) { cx.err = e.message; } busy = false; cx.busy = false; if (vName === "coax") show("coax", true); },
  keys() { return cx.step < 2 ? [cx.step === 1 && ["ATRÁS", () => { cx.step = 0; cx.err = ""; show("coax", true); }], null, ["MEDIR", () => this.measure(), { main: true }]].filter((x) => x !== false) : [["MEDIR OTRA VEZ", () => { cx = { step: 0, len: cx.len }; show("coax", true); }], null, cx.vf ? ["USAR VF " + cx.vf.toFixed(2), async () => { await save({ customVf: +cx.vf.toFixed(2) }); show("cable"); }, { main: true }] : null].filter((x, i) => x || i === 1); },
};

// ---------------------------------------------------------------- Filter / S21
let fS11 = true;
VIEWS.filter = {
  title: "Filtro / S21", needs: true, chart: true,
  help: ["Mide lo que pasa del PUERTO 1 al PUERTO 2: filtros, duplexores, atenuadores, pérdida de cables, choques.", "Conecta la entrada al PUERTO 1 y la salida al PUERTO 2. La pantalla averigua el tipo de filtro, sus puntos de −3 dB y la pérdida.",
    "#CALIBRACIÓN", "Para una ganancia exacta, calibra el margen con «Incluir PUERTO 2» marcado. Eso añade un paso THRU: un cable que une los dos puertos.", "#AMPLIFICADORES", "No metas nunca la salida de un amplificador en el PUERTO 2 sin un atenuador: puede dañar el NanoVNA."],
  range: () => S.file ? fileSpan() : [set().filterLo, set().filterHi], follow: (s) => s.filter.kind === "band-stop" ? s.filter.minF : s.filter.peakF,
  job() { const [f0, f1] = this.range(); return { f0, f1, points: S.file ? Math.min(6401, Math.max(set().points, S.file.points)) : set().points, avg: S.file ? 1 : set().avg, s21: true }; },
  tabs: () => h("button", { role: "tab", "aria-selected": "true" }, "Ganancia S21"),
  mount() {
    const ap = async (lo, hi) => { if (hi - lo < 1000) return toast("El límite alto tiene que ser mayor que el bajo.", true); marker = null; if (S.file) fileRange = [lo, hi]; else await save({ filterLo: lo, filterHi: hi }); show("filter", true); restart(); };
    const [lo, hi] = this.range();
    return [h("div.left", h("div.hero", { "data-tip": "PARECE UN" }, h("div", h("label", "PARECE UN"), h("div.num.word", { id: "fk" }, "–"), h("div.muted", { id: "fs" }))), row("PÉRD. DE INSERCIÓN", "fl", "", "PÉRD. DE INSERCIÓN"), row("−3 dB, LADO BAJO", "f1", "", "−3 dB, LADO BAJO"), row("−3 dB, LADO ALTO", "f2", "", "−3 dB, LADO ALTO"), row("ANCHO", "fw", "", "ANCHO"), row("CENTRO", "fc", "", "CENTRO"), row("Q", "fq", "", "Q (FILTRO)"), row("MÁXIMO RECHAZO", "fd", "", "MÁXIMO RECHAZO"), h("p.note.warn", { id: "fn" })),
      chartPane([h("label", h("input", { type: "checkbox", checked: fS11, onchange: (e) => { fS11 = e.target.checked; V.update(); } }), " S11"), freqField("flo", lo, (f) => ap(f, this.range()[1]), "field.plain"), "a", freqField("fhi", hi, (f) => ap(this.range()[0], f), "field.plain"), "MHz", S.file && fileRange && h("button.key", { onclick: () => { fileRange = null; marker = null; show("filter", true); restart(); } }, "ARCHIVO ENTERO")])];
  },
  rows(f) { const has = !["none", "flat"].includes(f.kind), q = (v) => has && v ? fFreq(v) : "–"; return { fl: f.kind === "none" ? "–" : (-f.peakDb).toFixed(2) + " dB en " + fFreq(f.peakF), f1: q(f.loF), f2: q(f.hiF), fw: q(f.width), fc: q(f.centerF), fq: has && f.q ? f.q.toFixed(2) : "–", fd: f.minDb < -75 ? "menos de −75 dB" : `${cap(f.minDb, 1)} dB en ${fFreq(f.minF)}` }; },
  names: { none: "Sin señal", flat: "Pasa todo", "low-pass": "Paso bajo", "high-pass": "Paso alto", "band-pass": "Paso banda", "band-stop": "Rechazo de banda" },
  update() {
    const f = last?.filter; paint({ kind: "s21", mk: markIndex(), showS11: fS11, ref: last?.ref }); drawKeys(); if (!$("fk")) return;
    put("fk", f ? this.names[f.kind] : sweepErr || (paused ? "En pausa" : "Barriendo…")); if (!f) { put("marks"); return; }
    put("fs", f.kind === "none" ? "No llega nada al PUERTO 2. Revisa las dos conexiones." : "en este margen");
    for (const [k, v] of Object.entries(this.rows(f))) put(k, v);
    put("fn", S.file || last.cal.kind === "ok" && last.cal.thru ? "" : last.cal.kind === "h4" ? "Usa la calibración guardada en el NanoVNA, que quizá no cubra este margen o el PUERTO 2." : "No hay calibración del PUERTO 2 para este margen: la ganancia es solo aproximada. En Calibrar, elige un margen que lo cubra y marca «Incluir PUERTO 2».");
    const i = markIndex(), g = last.s21[i];
    put("marks", box("MARCADOR", fFreq(freqOf(last, i), 4)), box("GANANCIA S21", cap(dbOf(g), 2) + " dB"), box("FASE S21", cap(Math.atan2(g[1], g[0]) * 180 / Math.PI, 1) + "°"), refAt(freqOf(last, i), "s21") && box("REFERENCIA S21", cap(dbOf(refAt(freqOf(last, i), "s21")), 2) + " dB"), box("ROE S11", fSwr(swrOf(last.s11[i], set().ref))), box("IMPEDANCIA S11", fZ(zOf(last.s11[i]))));
  },
  keys() { const [a, b] = this.range(), n = S.file ? S.file.name.replace(/\.[^.]*$/, "") + "-S21" : `S21-${(a / 1e6).toFixed(2)}-${(b / 1e6).toFixed(2)}MHz`; return [S.file ? ["ABRIR ARCHIVO", openFile] : pauseKey(), null, ["S2P", () => exportAs("s2p", last, n), { ...ready(), title: "Touchstone con S11 y S21. El NanoVNA no puede medir S12 y S22, así que van a cero." }], ["CSV", () => exportAs("csv", last, n), ready()], ["INFORME", () => { const r = this.rows(last.filter); report(last, { kind: "s21", mk: markIndex(), showS11: fS11, ref: last.ref }, n, "Filtro: " + this.names[last.filter.kind].toLowerCase(), [["Pérdida de inserción", r.fl], ["−3 dB, lado bajo", r.f1], ["−3 dB, lado alto", r.f2], ["Ancho", r.fw], ["Centro", r.fc], ["Q", r.fq], ["Máximo rechazo", r.fd]]); }, { main: true, ...ready() }]]; },
};

// ---------------------------------------------------------------- Loss / Gain (DipStick DT-2.0)
let lWide = false;
const fDb = (v) => { if (v > 0 && v <= 0.5) v = 0; const a = Math.abs(v); return a.toFixed(a < 9.95 ? 1 : 0) + " dB"; }; // a bare cable can read +0.1 dB: that is no loss, not gain
const thruFor = (lo, hi) => S.cals.filter((k) => k.hasThru && k.lo <= lo && k.hi >= hi);
VIEWS.loss = {
  title: "Pérdida / Ganancia", needs: true, chart: true,
  help: ["Lo que llega del PUERTO 1 al PUERTO 2, en dB: 0 es todo, 20 dB menos es la centésima parte de la potencia, y por encima de 0 es ganancia. Para filtros, atenuadores, pérdida de cables y choques.",
    "Haz clic en la gráfica o usa las flechas para mover el marcador. AMPLIA va desde un tercio de la frecuencia de la banda hasta el triple, y SOLO BANDA muestra la banda. FILTRO te interpreta la curva en Filtro / S21.",
    "#THRU", "Hay que calibrar una vez los dos puertos juntos: en Calibrar, marca «Incluir PUERTO 2» y une el PUERTO 1 con el PUERTO 2 usando los cables que vayas a usar, sin nada entre ellos.",
    "El NanoVNA no distingue de la nada lo que está más de unos 60 dB por debajo, así que una pérdida mayor aparece como «al menos 60 dB»."],
  // The band as Antenna Check sweeps it, or wide: a third of its middle to a little past three times it,
  // kept inside a calibration with the THRU step (the one that shows most of it), as DipStick does.
  range() {
    const b = band(), [vl, vh] = viewRange(b), m = (b.lo + b.hi) / 2;
    let lo = lWide ? m / 3 : vl, hi = lWide ? m * 3 + m / 8 : vh;
    lo = Math.max(1e4, lo); hi = Math.min(1.5e9, hi);
    const cs = thruFor(b.lo, b.hi), seen = (k) => Math.min(k.hi, hi) - Math.max(k.lo, lo);
    if (!S.file && cs.length && !cs.some((k) => k.lo <= lo && k.hi >= hi)) { const k = cs.sort((p, q) => seen(q) - seen(p) || (p.hi - p.lo) - (q.hi - q.lo))[0]; lo = Math.max(lo, k.lo); hi = Math.min(hi, k.hi); }
    return [lo, hi];
  },
  follow: () => { const b = band(); return (b.lo + b.hi) / 2; }, // until moved, the marker sits on the middle of the band
  job() { const [f0, f1] = this.range(), b = band(); return { f0, f1, points: set().points, avg: set().avg, s21: true, calLo: b.lo, calHi: b.hi }; },
  tabs: () => h("button", { role: "tab", "aria-selected": "true" }, "Pérdida / Ganancia"),
  mount() {
    return [h("div.left", h("div.hero", { "data-tip": "PÉRDIDA" }, h("div", h("label", { id: "lk" }, "PÉRDIDA"), h("div.num", { id: "lv" }, "–"), h("div.muted", { id: "ls" }))),
      row("MENOR PÉRDIDA", "lp", "", "MENOR PÉRDIDA"), row("MARCADOR", "lm", "", "MARCADOR"),
      h("div.row", { "data-tip": "BANDA" }, h("span", "BANDA"), h("select.field", { onchange: (e) => setBand(+e.target.value, true) }, bandOptions(set().band))),
      h("div.row", { "data-tip": "VISTA" }, h("span", "VISTA"), h("select.field", { onchange: (e) => this.wide(e.target.value === "1") }, h("option", { value: "0", selected: !lWide }, "Banda"), h("option", { value: "1", selected: lWide }, "Amplia"))),
      row("BARRIDO", "lr", "", "BARRIDO"), h("p.note.warn", { id: "ln" })),
    chartPane([])];
  },
  wide(on) { lWide = on; marker = null; last = null; show("loss", true); restart(); },
  update() {
    const [f0, f1] = this.range(), b = band(), cal = !!S.file || thruFor(b.lo, b.hi).length > 0;
    put("lr", `${(f0 / 1e6).toFixed(f0 < 1e8 ? 3 : 1)} a ${(f1 / 1e6).toFixed(f1 < 1e8 ? 3 : 1)} MHz`);
    put("ln", cal ? "" : last?.cal.kind === "h4" ? "Aquí no hay ninguna calibración con el paso THRU, así que se usa la guardada en el NanoVNA: tómala como aproximada. En Calibrar, elige un margen que cubra esta banda y marca «Incluir PUERTO 2»." : "Ninguna calibración con el paso THRU cubre esta banda, así que las lecturas son aproximadas. En Calibrar, elige un margen que la cubra y marca «Incluir PUERTO 2».");
    paint(last ? { kind: "loss", mk: markIndex(), band: b, ref: last.ref } : { empty: sweepErr || "Barriendo…" }); drawKeys();
    if (!last) { put("lv", "–"); put("ls", sweepErr || (paused ? "En pausa" : "Barriendo…")); put("marks"); return; }
    const g = last.s21.map(dbOf), i = markIndex(), v = g[i]; let k = 0;
    g.forEach((q, j) => { if (q > g[k]) k = j; });
    const gain = v > 0.5, deep = v < -60, e = $("lv");
    put("lk", gain ? "GANANCIA" : deep ? "PÉRDIDA, AL MENOS" : "PÉRDIDA"); put("lv", fDb(deep ? -60 : v)); e.className = "num " + (!cal ? "muted" : gain || v >= -3 ? "good" : "");
    put("ls", "en " + fFreq(freqOf(last, i), 4));
    put("lp-l", g[k] > 0.5 ? "MAYOR GANANCIA" : "MENOR PÉRDIDA"); put("lp", `${g[k] < -60 ? "más de 60 dB" : fDb(g[k])} en ${fFreq(freqOf(last, k))}`); put("lm", fFreq(freqOf(last, i), 4));
    const q = last.s21[i];
    const rq = refAt(freqOf(last, i), "s21");
    put("marks", box("MARCADOR", fFreq(freqOf(last, i), 4)), box("GANANCIA S21", cap(v, 2) + " dB"), rq && box("REFERENCIA S21", cap(dbOf(rq), 2) + " dB"), box("FASE S21", cap(Math.atan2(q[1], q[0]) * 180 / Math.PI, 1) + "°"), box("ROE S11", fSwr(swrOf(last.s11[i], set().ref))), box("IMPEDANCIA S11", fZ(zOf(last.s11[i]))));
  },
  keys() {
    const n = `${band().name}-perdida${lWide ? "-amplia" : ""}`;
    return [["▼ BANDA", () => stepBand(-1), { title: "Flecha abajo" }], ["BANDA", pickBand], ["▲ BANDA", () => stepBand(1), { title: "Flecha arriba" }], [lWide ? "SOLO BANDA" : "AMPLIA", () => this.wide(!lWide), { title: "W" }], pauseKey(), null,
      ["FILTRO", () => { const [lo, hi] = this.range(); if (S.file) { fileRange = [lo, hi]; show("filter"); } else save({ filterLo: lo, filterHi: hi }).then(() => show("filter")); }, { title: "Interpretar esta curva como un filtro en Filtro / S21" }],
      ["S2P", () => exportAs("s2p", last, n), { ...ready(), title: "Touchstone con S11 y S21" }], ["CSV", () => exportAs("csv", last, n), ready()],
      ["INFORME", () => { const g = last.s21.map(dbOf), i = markIndex(); let k = 0; g.forEach((q, j) => { if (q > g[k]) k = j; });
        report(last, { kind: "loss", mk: i, band: band(), ref: last.ref }, n, `Pérdida / Ganancia, ${band().name}${lWide ? ", amplia" : ""}`, [[g[i] > 0.5 ? "Ganancia en el marcador" : "Pérdida en el marcador", (g[i] < -60 ? "al menos 60 dB" : fDb(g[i])) + " en " + fFreq(freqOf(last, i), 4)], [g[k] > 0.5 ? "Mayor ganancia" : "Menor pérdida", (g[k] < -60 ? "más de 60 dB" : fDb(g[k])) + " en " + fFreq(freqOf(last, k))], ["Margen", `${(last.f0 / 1e6).toFixed(3)} a ${(last.f1 / 1e6).toFixed(3)} MHz`]]); }, { main: true, ...ready() }]];
  },
  onkey(k, go) { if (k === "ArrowUp") go(() => stepBand(1)); else if (k === "ArrowDown") go(() => stepBand(-1)); else if (k === "w") go(() => this.wide(!lWide)); },
};

// ---------------------------------------------------------------- Choke Check (DipStick DT-2.01)
let ck = null, ckBusy = false;
const ckStars = (db) => { const v = -Math.round(-db), n = v <= -33 ? 5 : v <= -30 ? 4 : v <= -25 ? 3 : v <= -20 ? 2 : v <= -10 ? 1 : 0; return n ? h("span.stars.ck", { title: n + " de 5" }, [1, 2, 3, 4, 5].map((i) => h("i", { className: i <= n ? "on" : "" }))) : null; };
const fOhm = (z) => z >= 1000 ? (z / 1000).toFixed(z >= 10000 ? 0 : 1) + " kΩ" : Math.round(z) + " Ω";
const fCk = (db) => db < -60 ? "< −60 dB" : (Math.round(Math.abs(db)) === 0 ? "" : db < 0 ? "−" : "+") + Math.round(Math.abs(db)) + " dB";
VIEWS.choke = {
  device: true, // needs the NanoVNA itself, not a file
  title: "Comprobar choque", needs: true,
  help: ["Cuánto bloquea un choque de modo común en cada banda: de 160m a 10m con la calibración HF todas las bandas, y 6m y 2m con la de VHF / UHF. Más dB hacia abajo es mejor: 30 dB son unos 3 kΩ, un buen choque.",
    "#CÓMO CONECTARLO", "La señal tiene que ir por la MALLA, no por dentro del coax. Une la malla de un extremo del choque con el vivo del PUERTO 1, y la malla del otro extremo con el vivo del PUERTO 2.",
    "Bastan dos cables cortos con pinzas. Si el choque está bobinado con dos hilos, une los dos hilos en cada extremo.",
    "#6M Y 2M", "En 6m y 2m los cables de prueba forman parte de lo que se mide. LEER CABLES los mide primero, unidos entre sí y después separados, y los descuenta del resultado.",
    "#CALIBRACIÓN", "Los dos márgenes necesitan el paso THRU: en Calibrar, marca «Incluir PUERTO 2». Haz clic en una banda para ver su curva en Pérdida / Ganancia."],
  async enter() { ck = null; try { ck = await api("choke", { do: "open" }); } catch (e) { toast(e.message, true); } if (vName === "choke") show("choke", true); },
  mount() {
    return [h("div.left.ckleft", h("div.list.chokes", { id: "cklist" }), h("div.ckbox", { id: "cknote" })),
      h("div.right", h("div.tabs", h("button", { role: "tab", "aria-selected": "true" }, "Bloqueo por banda")), h("div.plot", h("canvas", { id: "plot", "aria-label": "Gráfico de barras con los dB que bloquea el choque en cada banda" })))];
  },
  note() {
    if (!ck) return [h("p", "…")];
    const g = ck.groups, out = [], measured = ck.rows.some((r) => r.state === 1);
    if (ckBusy) return [h("p", "Midiendo…")];
    if (ck.step) return [h("p.step", ck.err === 1 ? "Los cables no se leen como unidos. Une las pinzas, o acorta los cables, y pulsa MEDIR."
      : ck.err === 2 ? "Los cables todavía se leen como unidos. Sepáralos y pulsa MEDIR."
      : ck.step === 1 ? "6m y 2m, paso 1 de 2: une las pinzas de los dos cables, sin el choque, y pulsa MEDIR." : "Paso 2 de 2: separa los cables tanto como los extremos del choque y pulsa MEDIR.")];
    for (const [k, t] of [[0, "De 160m a 10m"], [1, "6m y 2m"]]) if (!g[k].cal) out.push(h("p.warn", `${t} necesitan la calibración ${g[k].need} con «Incluir PUERTO 2» marcado.`));
    if (ck.done && !measured) out.push(h("p", "Cables leídos. Ahora pon el choque entre ellos y pulsa MEDIR."));
    else out.push(h("p", "Conecta el choque entre el PUERTO 1 y el PUERTO 2 y pulsa MEDIR. 30 dB o más es un buen choque."));
    if (ck.rows.some((r) => r.state === 1 && r.leads)) out.push(h("p.muted", "6m y 2m todavía incluyen los cables de prueba. Pulsa LEER CABLES para descontarlos."));
    if (ck.rows.some((r) => r.state === 1 && r.bad)) out.push(h("p.ck-mark", "En una banda marcada «¿cables?» los cables han alterado la lectura. Acórtalos, o vuelve a leerlos."));
    return out;
  },
  update() {
    if (!$("cklist")) return;
    put("cklist", (ck?.rows || []).map((r) => {
      const m = r.state === 1, rate = m && !r.bad ? ckRate(r.db) : "";
      return h("button.item", { title: "Ver esta banda en Pérdida / Ganancia", onclick: () => { if (ckBusy || ck.step) return; lWide = true; save({ band: r.band }).then(() => show("loss")); } },
        h("strong", r.name), h("span.muted.tag", m && r.leads ? "cables" : ""),
        h("span.end", m && !r.bad ? ckStars(r.db) : null, h("span.db", { className: "db " + (r.bad ? "ck-mark" : rate ? "ck-" + rate : "muted"), "data-tip": "dB DEL CHOQUE" }, !m ? "–" : r.bad ? "¿cables?" : fCk(r.db)),
          h("span.zz.muted", { "data-tip": "Z DEL CHOQUE" }, m && !r.bad ? "unos " + fOhm(r.z) : "")));
    }));
    put("cknote", this.note());
    const cv = $("plot"); if (cv && ck) { const r = devicePixelRatio || 1, w = cv.clientWidth, hh = cv.clientHeight; if (w && hh) { cv.width = w * r; cv.height = hh * r; const c = cv.getContext("2d"); c.scale(r, r); drawChoke(c, w, hh, palette(), ck.rows); } }
    drawKeys();
  },
  async run(what) { ckBusy = true; this.update(); const r = await once("choke", { do: what }); ckBusy = false; if (r) ck = r; if (vName === "choke") this.update(); },
  keys() {
    if (!ck) return [];
    const can = ck.groups.some((g) => g.cal);
    if (ck.step) return [["CANCELAR", () => this.run("cancel")], null, ["MEDIR", () => this.run("measure"), { main: true, disabled: !ck.groups[1].cal }]];
    const m = ck.rows.some((r) => r.state === 1), name = "choque";
    return [["LEER CABLES", () => this.run("leads"), { disabled: !ck.groups[1].cal, title: "Para 6m y 2m: mide los cables de prueba para poder descontarlos" }], null,
      ["CSV", () => { const l = [["Banda", "Frecuencia (MHz)", "Bloquea (dB)", "R (ohm)", "X (ohm)", "|Z| (ohm)", "Nota"], ...ck.rows.filter((r) => r.state === 1).map((r) => [r.name, (r.f / 1e6).toFixed(4), r.db.toFixed(2), r.r.toFixed(0), r.x.toFixed(0), r.z.toFixed(0), r.bad ? "alterado por los cables" : r.leads ? "cables sin descontar" : ckRate(r.db) === "good" ? "bueno" : ckRate(r.db) === "ok" ? "aceptable" : "poco eficaz"])];
        api("savecsv", { name: (S.demo ? "DEMO-" : "") + name, text: l.map((x) => x.join(",")).join("\r\n") + "\r\n" }).then(savedTo, (e) => toast(e.message, true)); }, { disabled: !m }],
      ["INFORME", () => report({ at: ck.at || new Date().toLocaleString("sv").slice(0, 19), s11: [], points: "12 bandas", cal: { kind: "ok", name: ck.groups.filter((g) => g.cal).map((g) => g.cal).join(" + ") } }, { kind: "choke", rows: ck.rows }, name, "Comprobar choque",
        ck.rows.map((r) => [r.name, r.state !== 1 ? "–" : r.bad ? "¿cables?" : `${fCk(r.db)}, unos ${fOhm(r.z)}`, r.state === 1 && !r.bad ? (ckRate(r.db) === "good" ? "good" : ckRate(r.db) === "bad" ? "warn" : "") : ""])), { disabled: !m }],
      can ? ["MEDIR", () => this.run("measure"), { main: true }] : ["CALIBRAR", () => show("cal"), { main: true }]];
  },
};

// ---------------------------------------------------------------- Saved Results
VIEWS.saved = {
  title: "Guardados", help: ["Los resultados que has guardado en Comprobar antena. COMPARAR pone la curva guardada debajo de un barrido en vivo de la misma banda: antes y después de un ajuste, un temporal o una bajada nueva.", "Escribe una nota junto a un resultado para recordar qué era."],
  mount() {
    const l = [...(S.savedList || [])].reverse();
    return h("div.wide.list.saved", h("div.item.filebar", h("button.key", { onclick: openFile, title: "Ver un archivo .s1p o .s2p en Comprobar antena, Gráficas, Filtro / S21 y Pérdida / Ganancia" }, "ABRIR ARCHIVO TOUCHSTONE"), refBox()), l.map((r) => h("div.item", h("strong", S.bands[r.band].name), h("span.muted", r.created), h("input.field.plain", { value: r.note, placeholder: "Añadir una nota", onchange: async (e) => { r.note = e.target.value; await api("results", { id: r.id, note: r.note }).catch((q) => toast(q.message, true)); } }),
      h("span.end", stars(r.tSwr), h("span", { className: r.tSwr <= 1.5 ? "good" : r.tSwr > 2 ? "warn" : "" }, `${fSwr(r.tSwr)} en ${fFreq(r.target)}`), h("span.muted.best", `mejor ${fSwr(r.swr)} · ${fFreq(r.fDip)}`),
        h("button.key", { onclick: async () => { await save({ band: r.band }); S.target = r.target; compare = r; V?.leave?.(); V = null; last = null; marker = null; const c = compare; vName = "check"; show("check", true); compare = c; V.update(); } }, "COMPARAR"),
        h("button.key", { onclick: () => exportAs("s1p", { ...r, at: r.created, cal: { kind: "ok", name: r.cal.replace(/^calibra(tion|ción): /, "") } }, `${S.bands[r.band].name}-guardado-${r.id}`) }, "S1P"),
        h("button.key", { title: "Borrar", onclick: () => ask("¿Borrar este resultado?", `${S.bands[r.band].name}, ${r.created}. No se puede deshacer.`, "BORRAR", async () => { await api("results", { delete: r.id }); await loadSaved(); show("saved", true); }) }, "BORRAR")))),
    !l.length && h("p.note", "Todavía no hay nada guardado. En Comprobar antena, pulsa GUARDAR para conservar un resultado y compararlo más tarde."));
  },
};

// ---------------------------------------------------------------- Calibrate
let wiz = null, calSel = 0, calBand = 0, calThru = false, calCustom = [1e6, 60e6];
const PARTS = ["ABIERTO", "CORTO", "CARGA", "THRU"];
const WARN = { 1: "Eso se lee como un ABIERTO.", 2: "Eso se lee como un CORTO.", 3: "Eso se lee como una CARGA.", 4: "La pieza del paso ABIERTO seguramente no era el ABIERTO.", 5: "ABIERTO y CORTO se leen igual, así que no sale una calibración. Empieza otra vez desde el ABIERTO.", 6: "Casi no ha llegado señal al PUERTO 2. Comprueba que el cable une el PUERTO 1 con el PUERTO 2." };
const svg = (html) => { const d = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 330" font-family="Hyper" role="img" aria-label="NanoVNA con los puertos arriba; el PUERTO 1 está a la derecha">${html}</svg>`, "image/svg+xml"); return document.importNode(d.documentElement, true); };
function portPicture(thru) {
  const port = (x, on) => `<rect x="${x - 11}" y="104" width="22" height="30" fill="${on ? "var(--accent)" : "var(--edge)"}"/><rect x="${x - 17}" y="118" width="34" height="9" fill="${on ? "var(--accent)" : "var(--edge)"}"/>`;
  return svg(`<rect x="36" y="134" width="178" height="186" fill="var(--panel)" stroke="var(--edge)" stroke-width="2"/><rect x="54" y="168" width="142" height="134" fill="var(--bg)" stroke="var(--edge)"/><path d="M62 190C95 194 108 270 125 270S155 194 188 190" fill="none" stroke="var(--trace)" stroke-width="3"/>
    ${port(82, thru)}${port(168, true)}<text x="82" y="156" text-anchor="middle" font-size="14" fill="var(--muted)">PUERTO 2</text><text x="168" y="156" text-anchor="middle" font-size="14" font-weight="700" fill="var(--accent-text)">PUERTO 1</text>` +
    (thru ? `<path d="M82 100C82 20 168 20 168 100" fill="none" stroke="var(--accent)" stroke-width="9"/>` : `<path d="M158 8h20v52h16L168 94L142 60h16z" fill="var(--accent)"/>`));
}
VIEWS.cal = {
  device: true, // needs the NanoVNA itself, not a file
  title: "Calibrar", needs: true,
  help: ["Necesitas el ABIERTO, el CORTO y la CARGA que venían con el NanoVNA (OPEN, SHORT y LOAD). Se tarda un minuto más o menos, y después puedes medir en todas las bandas del margen. Si pones la pieza equivocada, DipDesk te lo dice.",
    "Las calibraciones se guardan en este PC. No se escribe nada en el NanoVNA, y su propia calibración se queda como está.", "#CUÁNDO REPETIRLA", "Calibra otra vez si añades un cable o un adaptador entre el NanoVNA y lo que mides, o si las lecturas de la CARGA se van alejando de 1.00.",
    "#PUERTO 2", "Marca «Incluir PUERTO 2» para filtros y otras medidas de S21. Añade un paso con un cable que une los dos puertos."],
  enter() { wiz = null; calBand = set().band; }, leave() { if (wiz && !wiz.done) api("cal/cancel", {}).catch(() => {}); wiz = null; },
  options() { const b = S.bands[calBand], v = viewRange(b); return [...S.calRanges, { name: b.name, label: "Solo una banda", band: true, lo: Math.max(5e4, Math.round(v[0])), hi: Math.min(1.5e9, Math.round(v[1])) }, { name: "", label: "Margen a medida", lo: calCustom[0], hi: calCustom[1], custom: true }]; },
  mount() {
    if (wiz) return this.wizard();
    const opts = this.options(), mhz = (v) => +(v / 1e6).toFixed(3), re = () => show("cal", true);
    return h("div.split.wide", h("div.wide.list", h("h3", "QUÉ CALIBRAR"), opts.map((o, i) => o.band ? h("div.item", { className: "item pick" + (i === calSel ? " sel" : ""), onclick: () => { if (calSel !== i) { calSel = i; re(); } } }, h("strong", o.label),
        h("select.field", { id: "calband", "aria-label": "Banda que calibrar", onclick: (e) => e.stopPropagation(), onchange: (e) => { calBand = +e.target.value; calSel = i; re(); $("calband").focus(); } }, bandOptions(calBand)),
        h("span.end.muted", `${mhz(o.lo)} a ${mhz(o.hi)} MHz`)) : h("button.item", { className: "item" + (i === calSel ? " sel" : ""), onclick: () => { calSel = i; re(); } }, h("strong", o.label), h("span.end.muted", `${mhz(o.lo)} a ${mhz(o.hi)} MHz`))),
      opts[calSel].custom && h("div.row", h("span", "MARGEN (MHz)"), h("span", freqField("k0", calCustom[0], (f) => { calCustom[0] = f; re(); }), " a ", freqField("k1", calCustom[1], (f) => { calCustom[1] = f; re(); }))),
      h("label.row", { style: "cursor:pointer" }, h("input", { type: "checkbox", checked: calThru, onchange: (e) => { calThru = e.target.checked; }, style: "width:20px;height:20px" }), h("b", { style: "margin-left:0;text-align:left" }, "Incluir PUERTO 2, para filtros y S21 (necesita un cable que una los puertos)")),
      h("p.note", "Necesitas el ABIERTO, el CORTO y la CARGA del kit. Se tarda un minuto más o menos, y después puedes medir en todas las bandas del margen.")),
    h("div.left", { style: "border-right:0;border-left:1px solid var(--edge);width:440px" }, h("h3", "GUARDADAS EN ESTE PC"), S.cals.map((c) => h("div.item", h("div", h("strong", c.name), h("div.muted", `${mhz(c.lo)} a ${mhz(c.hi)} MHz · ${c.created.slice(0, 10)}`), h("div.muted", c.hasThru ? "PUERTO 1 y PUERTO 2" : "PUERTO 1")), h("span.end", h("button.key", { onclick: () => ask("¿Borrar esta calibración?", `${c.name}, ${mhz(c.lo)} a ${mhz(c.hi)} MHz. Tendrías que volver a calibrar ese margen.`, "BORRAR", async () => { try { await api("cal/delete", { id: c.id }); } catch (e) { toast(e.message, true); } await refresh(); re(); }) }, "BORRAR")))),
      !S.cals.length && h("p.note", S.device?.ownCal ? "Todavía ninguna. Mientras tanto DipDesk usa la calibración guardada en el NanoVNA. No puede ver qué margen cubre, así que toma esas lecturas como aproximadas." : "Todavía ninguna, y el NanoVNA tampoco está usando una propia. No te fíes de las lecturas hasta que calibres.")));
  },
  wizard() {
    const steps = wiz.thru ? 4 : 3, p = PARTS[wiz.step];
    if (wiz.done) { const in_ = S.bands.filter((b) => b.lo >= wiz.r.lo && b.hi <= wiz.r.hi); return h("div.wiz", h("div.body", h("span.lbl", wiz.r.name), h("h2.good", "Calibración guardada"), h("p", in_.length ? "Listo para medir: " + in_.map((b) => b.name).join(", ") + "." : "Listo para medir en este margen."), h("p", wiz.back ? "Ahora conecta la rama del duplexor. No muevas ni dobles mucho los cables, y calibra otra vez si cambias de repetidor o de offset." : "Para comprobarla, deja la CARGA en el PUERTO 1 y abre Comprobar antena: debería marcar cerca de 1.00."))); }
    return h("div.wiz", portPicture(wiz.step === 3), h("div.body", h("span.lbl", `${wiz.r.name}  ·  PASO ${wiz.step + 1} DE ${steps}`), h("h2", wiz.busy ? "Midiendo…" : wiz.step === 3 ? "Une el PUERTO 1 con el PUERTO 2" : "Conecta la pieza: " + p),
      h("p", wiz.back ? (wiz.step === 3 ? "Une el extremo del cable 1 con el del cable 2 con un empalme. Después pulsa MEDIR." : `Pon la pieza de ${p} en el extremo del cable 1, el que sale del PUERTO 1. Deja suelto el cable 2.`) : wiz.step === 3 ? "Conecta un cable del PUERTO 1 al PUERTO 2. Después pulsa MEDIR." : `Enrosca la pieza de ${p} en el PUERTO 1 (puede poner CH0 o S11). Basta con apretar a mano.${wiz.step === 2 && wiz.thru ? " Deja libre el PUERTO 2." : ""}`),
      PARTS.slice(0, steps).map((q, i) => h("div.item", { className: "item" + (i === wiz.step ? " sel" : "") }, h("span.muted", i + 1), h("strong", q), h("span.end", { className: "end " + (i < wiz.step ? "good" : "muted") }, i < wiz.step ? "hecho" : i === wiz.step ? "ahora" : ""))),
      wiz.warn && h("div.box", WARN[wiz.warn] + (wiz.warn < 4 || wiz.warn === 6 ? ` Conecta la pieza de ${p} y mide otra vez.` : "")), S.demo && h("p", "En la demo, elige la pieza en la barra de arriba."), !wiz.warn && wiz.step < 3 && h("p.muted", "Las piezas suelen llevar grabado O (abierto), S (corto) y L (carga). Si te equivocas de pieza, se detecta en el paso siguiente.")));
  },
  async begin() { const o = this.options()[calSel], r = await once("cal/begin", { name: o.custom ? `${+(o.lo / 1e6).toFixed(2)}-${+(o.hi / 1e6).toFixed(2)} MHz` : o.name, lo: o.lo, hi: o.hi, thru: calThru }); if (r) { wiz = { r: r.range, step: 0, thru: calThru, band: o.band ? calBand : null }; show("cal", true); } },
  async measure(accept) {
    wiz.busy = true; wiz.warn = 0; show("cal", true); const w = wiz, r = await once("cal/measure", { accept: !!accept }); w.busy = false;
    if (wiz !== w || vName !== "cal") return;
    if (r?.done) { wiz.done = true; await refresh(); } else if (r) { wiz.step = r.step; wiz.warn = r.warn; }
    show("cal", true);
  },
  async redo() { await once("cal/redo", {}); wiz.step = 0; wiz.warn = 0; show("cal", true); },
  keys() {
    if (!wiz) return [null, ["EMPEZAR", () => this.begin(), { main: true }]];
    if (wiz.done) return [["CALIBRAR OTRO MARGEN", () => { wiz = null; show("cal", true); }], null, wiz.back ? ["VOLVER AL DUPLEXOR", () => show(wiz.back), { main: true }] : ["COMPROBAR ANTENA", () => wiz.band === null ? show("check") : setBand(wiz.band), { main: true }]];
    const out = [["CANCELAR", () => { this.leave(); show("cal", true); }], null];
    if (wiz.warn === 4 || wiz.warn === 5) out.push(wiz.warn === 4 && ["IGNORAR", () => this.measure(true)], ["REPETIR ABIERTO", () => this.redo(), { main: true }]);
    else out.push(wiz.warn && ["IGNORAR", () => this.measure(true)], [wiz.busy ? "MIDIENDO" : wiz.warn ? "MEDIR OTRA VEZ" : "MEDIR", () => this.measure(), { main: true, disabled: wiz.busy }]);
    return out.filter((x) => x === null || x);
  },
};

// ---------------------------------------------------------------- Settings
const THEMES = ["DT (negro y amarillo)", "Rojo nocturno", "Luz de día", "Verde fósforo", "Apto para daltónicos"];
VIEWS.settings = {
  title: "Ajustes", mount() {
    const re = async (p) => { await save(p); await refresh(); show("settings", true); }, sel = (o, v, f) => h("select.field", { onchange: (e) => f(+e.target.value) }, o.map(([k, t]) => h("option", { value: k, selected: k === v }, t)));
    const r = (t, c, n) => h("div.row", { style: "min-height:56px" }, h("div", h("b", t), n && h("div.muted", { style: "font-size:14px" }, n)), c);
    return h("div.wide", { style: "max-width:860px" }, r("Tema", sel(THEMES.map((t, i) => [i, t]), set().theme, (v) => re({ theme: v }))),
      r("Impedancia de referencia", sel([[50, "50 Ω"], [75, "75 Ω"]], set().ref, (v) => re({ ref: v })), "75 Ω es para coax de TV y antenas de 75 Ω. Calibra igualmente con la CARGA normal de 50 Ω."),
      r("Región ITU", sel([[1, "1: Europa, África"], [2, "2: América"], [3, "3: Asia-Pacífico"]], set().region, (v) => { S.target = 0; re({ region: v }); }), "Fija los límites de banda y los objetivos por MODO de Comprobar antena."),
      r("Longitudes", sel([[0, "Pies"], [1, "Metros"]], +set().metres, (v) => re({ metres: !!v }))),
      r("Ayudas emergentes", h("input", { id: "tipsbox", type: "checkbox", "aria-label": "Ayudas emergentes", checked: set().tips, style: "width:20px;height:20px", onchange: (e) => re({ tips: e.target.checked }) }), "Explicaciones cortas que aparecen al dejar el ratón sobre una lectura o un botón."),
      r("Lectura en las gráficas", h("input", { id: "readbox", type: "checkbox", "aria-label": "Lectura en las gráficas", checked: set().readout, style: "width:20px;height:20px", onchange: (e) => re({ readout: e.target.checked }) }), "Frecuencia y valor bajo el ratón en cualquier gráfica."),
      r("Conectar automáticamente al enchufar el NanoVNA", h("input", { type: "checkbox", checked: set().autoConnect, style: "width:20px;height:20px", onchange: (e) => re({ autoConnect: e.target.checked }) })),
      r("Archivos exportados", h("button.key", { onclick: () => api("reveal", { what: "files" }) }, "ABRIR CARPETA"), S.outDir), r("Calibraciones y resultados guardados", h("button.key", { onclick: () => api("reveal", { what: "data" }) }, "ABRIR CARPETA"), "Copia esta carpeta para tener una copia de seguridad. " + S.dataDir),
      h("p.note", h("b", `${S.app} ${S.version}`), h("br"), "Versión en español no oficial, por EA7BW. DipDesk es de myqrplife, basado en DipStick de Dude Tested and Friends y en NanoVNA-D de DiSlord. Proyecto independiente, no hecho ni avalado por ellos. Software libre con licencia GNU GPL v3, sin garantía."));
  },
};

// ---------------------------------------------------------------- start
(async () => {
  try { await refresh(); } catch { document.body.textContent = "Abre DipDesk desde su propia ventana."; return; }
  await loadSaved(); show("check"); loop(); watch(); progressLoop();
})();
