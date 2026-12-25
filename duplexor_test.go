package main

import (
	"math"
	"math/cmplx"
	"testing"
)

func dB(g complex128) float64 { return 20 * math.Log10(cmplx.Abs(g)) }

// El duplexor simulado pasa y rechaza donde debe, y no da más potencia de la que recibe.
func TestDupPart(t *testing.T) {
	for _, c := range []struct {
		part       string
		pass, stop float64
	}{{"dup-tx", 145.6e6, 145e6}, {"dup-rx", 145e6, 145.6e6}} {
		s11, s21 := partS(c.part, c.pass)
		if dB(s21) < -1.5 || cmplx.Abs(s11) > 0.2 {
			t.Errorf("%s: paso %.2f dB, |S11| %.2f", c.part, dB(s21), cmplx.Abs(s11))
		}
		if _, s21 = partS(c.part, c.stop); dB(s21) > -55 {
			t.Errorf("%s: rechazo %.1f dB", c.part, dB(s21))
		}
		for f := 144e6; f < 147e6; f += 1e4 {
			a, b := partS(c.part, f)
			if p := real(a*cmplx.Conj(a) + b*cmplx.Conj(b)); p > 1.0001 {
				t.Fatalf("%s a %.3f MHz: sale más potencia de la que entra (%.4f)", c.part, f/1e6, p)
			}
		}
	}
}

func TestDupSettings(t *testing.T) {
	for _, c := range []struct{ f, off, wf, woff float64 }{
		{0, 0, dupF, dupOff}, {438.9e6, -7.6e6, 438.9e6, -7.6e6}, {145e6, 1e3, dupF, dupOff}, {1.499e9, 10e6, dupF, dupOff}, {math.NaN(), -6e5, dupF, dupOff}} {
		s := defaultSettings()
		s.DupF, s.DupOff, s.DupBranch = c.f, c.off, 7
		s.clean()
		if s.DupF != c.wf || s.DupOff != c.woff || s.DupBranch != 0 {
			t.Errorf("%v %v: %+v", c.f, c.off, s)
		}
	}
}

// De punta a punta: calibrar con los cuatro pasos y medir las dos ramas como lo hace la pantalla.
func TestDupMeasure(t *testing.T) {
	const n = 385
	lo, hi := 144.4e6, 146.2e6
	sim := newSim(false)
	scan := func(part string, pts int) (a, b []complex128) {
		a, b = make([]complex128, pts), make([]complex128, pts)
		sim.Attach(part)
		for i := range a {
			a[i], b[i] = sim.measure(freqAt(lo, hi, pts, i), false)
		}
		return
	}
	o, _ := scan("open", 401)
	s, _ := scan("short", 401)
	l, l21 := scan("load", 401)
	t11, t21 := scan("thru", 401)
	c := computeCal(o, s, l, l21, t11, t21)
	c.Lo, c.Hi = lo, hi
	for _, p := range []struct {
		part       string
		pass, stop int
	}{{"dup-tx", 256, 128}, {"dup-rx", 128, 256}} {
		if f := freqAt(lo, hi, n, 256); math.Abs(f-145.6e6) > 1 {
			t.Fatalf("TX cae en %.1f", f)
		}
		a, b := scan(p.part, n)
		c.apply(lo, hi, a, b)
		_, w := partS(p.part, freqAt(lo, hi, n, p.pass))
		if d := dB(b[p.pass]) - dB(w); math.Abs(d) > 0.05 {
			t.Errorf("%s: el paso se desvía %.3f dB", p.part, d)
		}
		if g := dB(b[p.stop]); g > -55 {
			t.Errorf("%s: rechazo %.1f dB", p.part, g)
		}
	}
}
