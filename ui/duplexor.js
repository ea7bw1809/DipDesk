"use strict";
// Modo Duplexor (EA7BW), como el de DipStick EA: S21 del PUERTO 1 al PUERTO 2 alrededor
// de la salida (TX) y la entrada (RX) de un repetidor. El barrido va de un offset por debajo
// a un offset por encima de las dos, con 385 puntos, así que TX y RX caen en puntos exactos.
// Rama TX: paso en TX y rechazo en RX. Rama RX: al revés.

const DUP_OFFS = [6e5, 16e5, 46e5, 5e6, 76e5, 94e5, 10e6], DUP_PTS = 385, DUP_FLOOR = -75;
let dupNote = [null, null]; // lecturas anotadas de la rama TX y de la rama RX
const dupAuto = (f) => f < 3e8 ? -6e5 : -76e5;
const dupTx = () => set().dupF, dupRx = () => set().dupF + set().dupOff, dupBr = () => set().dupBranch;
const dupPass = (br = dupBr()) => br ? dupRx() : dupTx(), dupStop = (br = dupBr()) => br ? dupTx() : dupRx();
const dupName = (br) => br ? "RX" : "TX";
function dupRange(tx = dupTx(), off = set().dupOff) { const o = Math.abs(off), a = Math.min(tx, tx + off); return [a - o, a + 2 * o]; }
const dupF4 = (f) => (f / 1e6).toFixed(5).replace(/0{1,2}$/, ""); // 145.600, 145.7875, 446.00625
const dupMHz = (f) => dupF4(f) + " MHz";
function dupField(id, f, go) { const e = freqField(id, f, go); e.value = e.defaultValue = dupF4(f); return e; } // sin redondear los canales de 12.5 kHz
const fOff = (o) => (o < 0 ? "−" : "+") + (Math.abs(o) < 1e6 ? +(Math.abs(o) / 1e3).toFixed(2) + " kHz" : +(Math.abs(o) / 1e6).toFixed(4) + " MHz");
const dupDb = (v, d = 1) => v < DUP_FLOOR ? "< −75 dB" : cap(Math.abs(v) < .05 ? 0 : v, d) + " dB";
const passTone = (v) => v >= -1.5 ? "good" : v >= -3 ? "" : "warn", stopTone = (v) => v <= -60 ? "good" : v <= -40 ? "" : "warn";

// Lo que dice un barrido de una rama
function dupRead(s, br) {
  const g = s.s21.map(dbOf), i = indexOf(s, dupPass(br)), j = indexOf(s, dupStop(br)), half = Math.abs(set().dupOff) / 2;
  let k = j, top = -Infinity; g.forEach((v, q) => { if (Math.abs(freqOf(s, q) - dupStop(br)) < half) { if (v < g[k]) k = q; top = Math.max(top, v); } });
  const d = freqOf(s, k) - dupStop(br), step = (s.f1 - s.f0) / (g.length - 1);
  const pit = g[i] < DUP_FLOOR + 15 ? "no llega señal: revisa los cables" : top - g[k] < 10 ? "sin pozo cerca" // un pozo de verdad destaca de lo que lo rodea
    : g[k] < DUP_FLOOR && g[j] < DUP_FLOOR ? "en su sitio" : Math.abs(d) < step * 1.01 ? "en su sitio" : `${fFreq(Math.abs(d))} por ${d < 0 ? "debajo" : "encima"}`;
  return { pass: g[i], stop: g[j], swr: swrOf(s.s11[i], 50), pit, pitOk: pit === "en su sitio" };
}

Object.assign(TIPS, {
  "PASO": () => "Lo que pierde la rama en la frecuencia que tiene que dejar pasar. Cuanto más cerca de 0, mejor. Verde: hasta −1.5 dB. Naranja: más de −3 dB.",
  "RECHAZO": () => "Cuánto bloquea la rama la otra frecuencia. Cuanto más negativo, mejor. Verde: −60 dB o más hondo. Naranja: menos de 40 dB. Por debajo de −75 dB el NanoVNA ya no distingue.",
  "REPETIDOR TX": () => "La frecuencia de salida del repetidor. Al pasar de VHF a UHF, o al revés, el offset se pone solo: −600 kHz en 2m y −7.6 MHz en 70cm.",
  "OFFSET": () => "La distancia de la salida a la entrada del repetidor. Para otra distinta, escribe la frecuencia de entrada en la casilla RX.",
  "ENTRADA RX": () => "La frecuencia en la que escucha el repetidor. Si la escribes, el offset se ajusta solo.",
  "RAMA": () => "El lado del duplexor que estás midiendo. Al cambiar de rama, cambia también los cables.",
  "ROE EN PASO": () => "La ROE del conector medido en la frecuencia que pasa, con el PUERTO 2 haciendo de carga. Lo normal en un duplexor bien ajustado es estar por debajo de 1.5.",
  "POZO": () => "Dónde está el punto más hondo de la curva respecto a la frecuencia que hay que rechazar. Mueve el ajuste del notch hasta que ponga «en su sitio».",
});

VIEWS.dup = {
  device: true, title: "Duplexor", needs: true, chart: true,
  help: ["Para ajustar el duplexor de un repetidor, una rama cada vez. La rama TX deja pasar la frecuencia de salida y rechaza la de entrada; la rama RX, al revés.",
    "#ATENCIÓN", "Desconecta la emisora y el receptor del duplexor antes de empezar, y no transmitas nunca con el NanoVNA conectado: unos pocos milivatios ya pueden romperlo.",
    "#1. FRECUENCIAS", "Escribe la salida del repetidor. La entrada se calcula sola; si tu offset es otro, elígelo en la lista o escribe la frecuencia de entrada.",
    "#2. CALIBRAR", "Pulsa CALIBRAR con los dos cables puestos. ABIERTO, CORTO y CARGA van en el extremo del cable 1 (el del PUERTO 1), y en el paso THRU se unen los dos cables con un empalme. Vale para ese repetidor y ese offset, y queda guardada.",
    "#3. RAMA TX", "PUERTO 1 al conector TX, PUERTO 2 al conector ANT y una carga de 50 Ω en RX. Mueve la sintonía hasta que PASO se acerque a 0 dB, y el notch hasta que el pozo caiga en la línea roja. Da dos o tres vueltas a todas las cavidades.",
    "#4. RAMA RX", "Pulsa ANOTAR para guardar la rama TX, cambia de rama y pasa los cables: PUERTO 1 a RX, PUERTO 2 a ANT y la carga en TX. La curva anotada se queda debajo, en gris.",
    "Al terminar, aprieta las contratuercas y repasa las dos ramas: los ajustes se influyen entre sí.",
    "#LÍMITE", "Por debajo de unos −75 dB el NanoVNA ya no distingue la señal del ruido, y en 70cm puede ser antes. Un duplexor muy bueno puede rechazar más de lo que se lee aquí. Subir la Media ayuda."],
  range: () => dupRange(), follow: () => dupPass(),
  job() { const [f0, f1] = dupRange(); return { f0, f1, points: DUP_PTS, avg: set().avg, s21: true, calLo: f0, calHi: f1 }; },
  tabs: () => h("button", { role: "tab", "aria-selected": "true" }, "S21"),
  async freqs(tx, off) {
    const [lo, hi] = dupRange(tx, off);
    if (Math.abs(off) < 5e4) { toast("Entre TX y RX tiene que haber al menos 50 kHz.", true); return show("dup", true); }
    if (lo < 1e6 || hi > 1.5e9) { toast("Con esas frecuencias el barrido se sale de lo que mide el NanoVNA.", true); return show("dup", true); }
    dupNote = [null, null]; marker = null; await save({ dupF: tx, dupOff: off }); show("dup", true); restart();
  },
  async branch(br) { marker = null; await save({ dupBranch: br }); show("dup", true); restart(); },
  mount() {
    const off = set().dupOff, all = [...DUP_OFFS.map((o) => -o), ...DUP_OFFS], tx = dupTx();
    const list = all.includes(off) ? all : [off, ...all];
    const avg = h("label", "Media ", h("select.field.plain", { onchange: async (e) => { await save({ avg: +e.target.value }); e.target.blur(); restart(true); } }, [1, 2, 4, 8, 16].map((n) => h("option", { value: n, selected: n === set().avg }, n === 1 ? "no" : "×" + n))));
    return [h("div.left",
      h("div.hero.duo", h("div", { "data-tip": "PASO" }, h("label", { id: "dpl" }, "PASO EN " + dupName(dupBr())), h("div.num", { id: "dp" }, "–")), h("div", { "data-tip": "RECHAZO" }, h("label", "RECHAZO EN " + dupName(1 - dupBr())), h("div.num", { id: "ds" }, "–"))),
      h("div.row", { "data-tip": "RAMA" }, h("span", "RAMA"), h("select.field", { id: "dbr", onchange: (e) => this.branch(+e.target.value) }, [0, 1].map((b) => h("option", { value: b, selected: b === dupBr() }, "Rama " + dupName(b))))),
      h("div.row", { "data-tip": "REPETIDOR TX" }, h("span", "REPETIDOR TX (MHz)"), dupField("dtx", tx, (f) => this.freqs(f, (f < 3e8) === (tx < 3e8) ? off : dupAuto(f)))),
      h("div.row", { "data-tip": "OFFSET" }, h("span", "OFFSET"), h("select.field", { id: "dof", onchange: (e) => this.freqs(tx, +e.target.value) }, list.map((o) => h("option", { value: o, selected: o === off }, fOff(o))))),
      h("div.row", { "data-tip": "ENTRADA RX" }, h("span", "ENTRADA RX (MHz)"), dupField("drx", dupRx(), (f) => this.freqs(tx, f - tx))),
      row("ROE EN PASO", "dw", "", "ROE EN PASO"), row("POZO", "dz", "", "POZO"),
      h("p.note", { id: "dc" }, `Rama ${dupName(dupBr())}: PUERTO 1 al conector ${dupName(dupBr())}, PUERTO 2 a ANT y una carga de 50 Ω en ${dupName(1 - dupBr())}.`),
      h("p.note.warn", { id: "dn" })),
    chartPane([], avg)];
  },
  opts() { const o = dupNote[1 - dupBr()]; return { kind: "dup", mk: markIndex(), pass: dupPass(), stop: dupStop(), passName: dupName(dupBr()), stopName: dupName(1 - dupBr()), other: o?.s, otherName: "Rama " + dupName(1 - dupBr()) + " anotada" }; },
  update() {
    const c = last?.cal || calFor(...dupRange()), own = c.kind === "ok" && c.thru;
    paint(this.opts()); drawKeys(); if (!$("dp")) return;
    put("dn", own ? (S.demo && !/^dup/.test(S.demo.attached) ? "En la demo, elige un duplexor en la barra de arriba. Está ajustado para 145.600 / 145.000." : "")
      : c.kind === "h4" ? "Usa la calibración guardada en el NanoVNA: tómalo como aproximado. Pulsa CALIBRAR para este repetidor." : "Sin calibrar para este margen con el PUERTO 2: los dB salen desviados. Pulsa CALIBRAR.");
    if (!last?.s21) { for (const k of ["dp", "ds", "dw", "dz"]) put(k, "–"); put("marks"); return; }
    const r = dupRead(last, dupBr()), i = markIndex(), tone = (id, cls, base = "") => { $(id).className = (base + " " + cls).trim(); };
    put("dp", dupDb(r.pass)); tone("dp", passTone(r.pass), "num"); put("ds", dupDb(r.stop, 0)); tone("ds", stopTone(r.stop), "num");
    put("dw", fSwr(r.swr)); tone("dw", r.swr <= 1.5 ? "good" : r.swr > 2 ? "warn" : ""); put("dz", r.pit); tone("dz", r.pitOk ? "good" : "");
    const q = last.s21[i];
    put("marks", box("MARCADOR", fFreq(freqOf(last, i), 4)), box("GANANCIA S21", dupDb(dbOf(q), 2)), box("FASE S21", cap(Math.atan2(q[1], q[0]) * 180 / Math.PI, 1) + "°"), box("ROE S11", fSwr(swrOf(last.s11[i], 50))), box("IMPEDANCIA S11", fZ(zOf(last.s11[i]))));
  },
  note() { dupNote[dupBr()] = { s: last, r: dupRead(last, dupBr()) }; toast(`Rama ${dupName(dupBr())} anotada. Ahora cambia de rama y pasa los cables.`); this.update(); },
  async calibrate() {
    const [lo, hi] = dupRange(), name = "Duplexor " + dupF4(dupTx());
    show("cal"); const r = await once("cal/begin", { name, lo, hi, thru: true });
    if (r && vName === "cal") { wiz = { r: r.range, step: 0, thru: true, band: null, back: "dup" }; show("cal", true); }
  },
  // Las dos ramas para el informe: la anotada, y la de ahora si no hay otra más nueva
  both() { const now = last && dupRead(last, dupBr()); return [0, 1].map((b) => b === dupBr() ? now : dupNote[b]?.r); },
  report(n) {
    const rows = [["Repetidor TX", dupMHz(dupTx()), ""], ["Entrada RX", dupMHz(dupRx()), ""]];
    this.both().forEach((r, b) => rows.push([`Rama ${dupName(b)}: paso`, r ? dupDb(r.pass) : "sin medir", r ? passTone(r.pass) : ""], [`Rama ${dupName(b)}: rechazo`, r ? dupDb(r.stop, 0) : "sin medir", r ? stopTone(r.stop) : ""], [`Rama ${dupName(b)}: ROE en paso`, r ? fSwr(r.swr) : "sin medir", ""]));
    return report(last, this.opts(), n, "Duplexor " + dupF4(dupTx()), rows);
  },
  keys() {
    const n = `duplexor-${dupF4(dupTx())}-rama${dupName(dupBr())}`;
    return [["PASAR A RAMA " + dupName(1 - dupBr()), () => this.branch(1 - dupBr()), { title: "R" }], ["ANOTAR", () => this.note(), { disabled: !last?.s21, title: "Guarda la lectura de esta rama para verla debajo de la otra y ponerla en el informe" }], pauseKey(), null,
      ["S2P", () => exportAs("s2p", last, n), { ...ready(), title: "Touchstone con S11 y S21" }], ["CSV", () => exportAs("csv", last, n), ready()], ["INFORME", () => this.report(n), { ...ready(), title: "Guardar una imagen con las dos ramas" }],
      ["CALIBRAR", () => this.calibrate(), { main: true, title: "Calibrar este repetidor, con los dos cables puestos" }]];
  },
  onkey(k, go) { if (k === "r") go(() => this.branch(1 - dupBr())); },
};

// Gráfica: 0 a −100 dB, línea verde donde tiene que pasar y roja donde tiene que rechazar
function drawDup(c, w, h, p, s, o) {
  const g = s.s21.map(dbOf), lo = -100, hi = Math.max(...g) > 1 ? 10 : 0, ticks = []; for (let t = lo; t <= hi; t += 10) ticks.push(t);
  const a = frame(c, w, h, p, { f0: s.f0, f1: s.f1, legend: true, lo, hi, ticks, fmt: (t) => cap(t, 0) });
  c.save(); c.fillStyle = p.muted; c.globalAlpha = .1; c.fillRect(a.L, a.y(DUP_FLOOR), a.pw, a.T + a.ph - a.y(DUP_FLOOR)); c.restore();
  c.fillStyle = p.muted; c.font = `13px ${FONT}`; c.textAlign = "right"; c.textBaseline = "bottom"; c.fillText("demasiado débil para medirlo", a.L + a.pw - 6, a.T + a.ph - 5);
  c.font = `14px ${FONT}`; legend(c, a, [["S21 (dB)", p.trace], o.other && [o.otherName, p.muted]]);
  if (o.other) trace(c, a, o.other.s21.length, (i) => a.x(freqOf(o.other, i)), (i) => a.y(dbOf(o.other.s21[i])), p.muted, 2, [5, 4]);
  for (const [f, t, col] of [[o.pass, "PASO " + o.passName, p.good], [o.stop, "RECHAZO " + o.stopName, p["ck-bad"]]]) {
    vline(c, a, a.x(f), col, [7, 4], 2); c.fillStyle = col; c.font = `700 14px ${FONT}`; c.textBaseline = "bottom";
    const left = f === Math.min(o.pass, o.stop); c.textAlign = left ? "right" : "left"; c.fillText(t, a.x(f) + (left ? -7 : 7), a.T + a.ph - 26);
  }
  trace(c, a, g.length, (i) => a.x(freqOf(s, i)), (i) => a.y(g[i]), p.trace);
  if (o.mk != null) dot(c, a.x(freqOf(s, o.mk)), a.y(g[o.mk]), p);
  a.pts = (i) => [[a.x(freqOf(s, i)), a.y(g[i])]];
  return a;
}
