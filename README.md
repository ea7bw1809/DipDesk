# DipDesk en español (no oficial)

> **English:** unofficial Spanish version of [DipDesk](https://github.com/myqrplife/DipDesk) by myqrplife. For the original program in English, go there.

Traducción al español de [DipDesk](https://github.com/myqrplife/DipDesk), de myqrplife: el analizador de antenas para PC con NanoVNA. Hecha por EA7BW a partir del código de la versión 0.6.0, modificada el 25 y 26-12-2026. Licencia GNU GPL v3 o posterior, sin garantía, igual que el original.

![Comprobar antena, con datos de la demo](docs/captura-es.png)

Probado en Windows con un NanoVNA real. Si una lectura te importa, compárala con la del propio NanoVNA, y si ves algún fallo, abre una incidencia.

## Modo Duplexor (nuevo en es2)

![Duplexor, con datos de la demo](docs/duplexor-es.png)

Para ajustar el duplexor de un repetidor, como en [DipStick EA](https://github.com/ea7bw1809/DipStick-EA): pérdida de paso, rechazo y ROE de cada rama en directo, con los offsets habituales o el que escribas, y su propia calibración de cuatro pasos. Se puede anotar una rama para verla debajo de la otra y sacar un informe con las dos.

Desconecta la emisora y el receptor antes de empezar, y no transmitas nunca con el NanoVNA conectado.

El modo Duplexor se ha comprobado con el duplexor simulado de la demo: compara las primeras medidas con otro aparato.

## Qué cambia respecto al original

- Toda la interfaz, las ayudas, los avisos, los informes, los CSV y el instalador de Windows, en español.
- En una instalación nueva arranca en Región 1 y en metros. Si ya tenías DipDesk, respeta tus ajustes.
- El factor de velocidad admite coma decimal (0,66). El menú lateral es algo más ancho.
- Las medidas y los cálculos del original no se han tocado. El modo Duplexor va en archivos aparte (`es/extra`).

**[Guía de uso en español (PDF)](docs/Guia-DipDesk-ES.pdf)**. La [guía original](docs/DipDesk-User-Guide.pdf) y el [README original](README-original.md) están en inglés.

## Pasar la traducción a una versión nueva

    git clone https://github.com/myqrplife/DipDesk
    python3 es/traducir.py DipDesk
    cd DipDesk && go test .

El script avisa de los textos nuevos o cambiados. Se añaden a `es/interfaz.json` (pantallas) o `es/programa.py` (mensajes, instalador y casos sueltos).
