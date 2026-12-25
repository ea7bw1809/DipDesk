package main

// Modo Duplexor (EA7BW): los ajustes que guarda, y un duplexor simulado para la demo.

import (
	"math"
	"math/cmplx"
)

const dupF, dupOff = 145.6e6, -600e3

func (s *Settings) cleanDup() {
	o := math.Abs(s.DupOff)
	lo := math.Min(s.DupF, s.DupF+s.DupOff) - o
	if !(o >= 50e3 && lo >= 1e6 && lo+3*o <= maxFreq) {
		s.DupF, s.DupOff = dupF, dupOff
	}
	if s.DupBranch != 1 {
		s.DupBranch = 0
	}
}

// dupPart es una rama de un duplexor de 2 m (145.600 / 145.000): dos cavidades de paso y
// notch unidas por un cuarto de onda. Cada una es una rama en paralelo, con resonancia
// serie en la frecuencia que rechaza y resonancia paralelo en la que deja pasar.
func dupPart(part string, f float64) (complex128, complex128) {
	pass, stop := dupF, dupF+dupOff
	if part == "dup-rx" {
		pass, stop = stop, pass
	}
	x := func(f float64) complex128 { return complex(0.8, 2400*(f/stop-stop/f)) }
	b := -imag(1/x(pass)) * f / pass
	y := 1/x(f) + complex(0, b)
	th := math.Pi / 2 * f / (dupF + dupOff/2)
	cs, sn := complex(math.Cos(th), 0), complex(0, math.Sin(th))
	// cavidad, línea de 50 ohm, cavidad
	a, bb, cc, d := cs+50*sn*y, 50*sn, y*cs+sn/50+y*(50*sn*y+cs), y*50*sn+cs
	den := a + bb/50 + cc*50 + d
	s11, s21 := (a+bb/50-cc*50-d)/den, 2/den
	if cmplx.IsNaN(s21) {
		return -1, 0
	}
	return s11, s21
}
